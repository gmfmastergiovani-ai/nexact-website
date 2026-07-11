import type { DomainEvent } from "./domain-events";

export type EventHandler<TEvent extends DomainEvent = DomainEvent> = (
  event: TEvent,
) => Promise<void> | void;

export class InMemoryEventBus {
  private readonly handlers = new Map<string, EventHandler[]>();

  on(eventName: DomainEvent["name"], handler: EventHandler) {
    const handlers = this.handlers.get(eventName) ?? [];
    this.handlers.set(eventName, [...handlers, handler]);
  }

  async publish(event: DomainEvent) {
    const handlers = this.handlers.get(event.name) ?? [];
    await Promise.all(handlers.map((handler) => handler(event)));
  }
}

export const eventBus = new InMemoryEventBus();
