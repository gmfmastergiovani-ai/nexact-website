import { NexactSdkError } from "../errors";
import type { NexactHttpClient } from "../http-client";

export class TelemetryModule {
  private consent = false;
  constructor(
    private readonly http: NexactHttpClient,
    private readonly product: string,
  ) {}
  async setConsent(input: {
    status: "accepted" | "declined" | "revoked";
    subjectId: string;
  }) {
    const result = await this.http.post<unknown>(
      "/api/v1/telemetry/consent",
      { appId: this.product, ...input },
      false,
    );
    this.consent = input.status === "accepted";
    return result;
  }
  async send(event: Record<string, unknown>) {
    if (!this.consent)
      throw new NexactSdkError(
        "MISUSE",
        "Telemetria exige consentimento explícito antes do envio.",
      );
    return this.http.post(
      "/api/v1/telemetry/events",
      { appId: this.product, ...event },
      false,
    );
  }
}
