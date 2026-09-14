export type TransactionalEmailTemplate =
  | "founders-interest-confirmation"
  | "founders-pilot-invitation"
  | "nexact-id-email-verification"
  | "nexact-id-password-reset";

export type TransactionalEmailInput = {
  html: string;
  idempotencyKey: string;
  subject: string;
  tags?: Record<string, string>;
  text: string;
  to: string;
};

export type EmailDeliveryResult = {
  error?: string;
  id: null | string;
  provider: "disabled" | "resend";
  status: "disabled" | "failed" | "sent";
};

export type EmailDeliveryStatus = {
  error?: string;
  id: null | string;
  provider: "disabled" | "resend";
  sent: boolean;
};
