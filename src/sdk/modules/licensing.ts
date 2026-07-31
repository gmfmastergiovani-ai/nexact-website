import type { NexactHttpClient } from "../http-client";

export type LicenseValidation = {
  allowed: boolean;
  checkedAt: string;
  license: null | {
    features: string[];
    id: string;
    status: string;
    type: string;
  };
  reason: string;
  signature: string;
};

export class LicensingModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly product: string,
  ) {}
  list() {
    return this.http.get<unknown[]>(
      `/api/v1/licensing/licenses?appSlug=${encodeURIComponent(this.product)}`,
    );
  }
  validate(input: { deviceFingerprint?: string; licenseId?: string } = {}) {
    return this.http.post<LicenseValidation>("/api/v1/licensing/validate", {
      appSlug: this.product,
      ...input,
    });
  }
  async getReleasedFeatures(
    input: { deviceFingerprint?: string; licenseId?: string } = {},
  ) {
    const decision = await this.validate(input);
    return decision.allowed ? (decision.license?.features ?? []) : [];
  }
}
