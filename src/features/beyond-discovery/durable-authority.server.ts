import "server-only";
import type { TransactionalProgressRepository } from "./persistent-port";
import {
  ProgressAuthority,
  type Policies,
  type Audit,
} from "./authority.server";
import type { Expedition } from "./model";
import type { Mutation } from "./authority-model";
export class DurableProgressAuthority {
  constructor(
    private repository: TransactionalProgressRepository,
    private secret: string,
    private policies: Policies,
    private now = Date.now,
    private audit: Audit = () => {},
  ) {
    if (secret.length < 32) throw new Error("Signing unavailable");
  }
  private async run(
    key: string,
    e: Expedition,
    input?: Mutation,
    cache?: string,
  ) {
    const events: Parameters<Audit>[] = [];
    try {
      const result = await this.repository.transact(
        key,
        e.id,
        input?.key,
        (unit) => {
          const authority = new ProgressAuthority(
            unit,
            this.secret,
            this.policies,
            this.now,
            (...args) => events.push(args),
          );
          return input
            ? authority.execute(key, e, input)
            : authority.recover(key, e, cache);
        },
      );
      for (const args of events) this.audit(...args);
      return result;
    } catch (error) {
      // Invalid chains are observable even though the transaction rolls back; accepted events are not logged on rollback.
      for (const args of events)
        if (args[0] === "receipt_invalid") this.audit(...args);
      throw error;
    }
  }
  recover(key: string, e: Expedition, cache?: string) {
    return this.run(key, e, undefined, cache);
  }
  execute(key: string, e: Expedition, input: Mutation) {
    return this.run(key, e, input);
  }
}
