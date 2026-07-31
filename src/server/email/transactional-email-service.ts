import type { EmailDeliveryResult, TransactionalEmailInput } from "./types";

const RESEND_API_URL = "https://api.resend.com/emails";

const getEmailFrom = () =>
  process.env.TRANSACTIONAL_EMAIL_FROM ?? "NEXACT <noreply@nexact.com.br>";

const getEmailReplyTo = () =>
  process.env.TRANSACTIONAL_EMAIL_REPLY_TO ?? "contato@nexact.com.br";

const normalizeTagValue = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 256);

export const transactionalEmailService = {
  isConfigured() {
    return Boolean(process.env.RESEND_API_KEY);
  },

  async send(input: TransactionalEmailInput): Promise<EmailDeliveryResult> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.info(
        `[email:disabled] ${input.subject} -> ${input.to}. Configure RESEND_API_KEY para envio real.`,
      );

      return {
        id: null,
        provider: "disabled",
        status: "disabled",
      };
    }

    const response = await fetch(RESEND_API_URL, {
      body: JSON.stringify({
        from: getEmailFrom(),
        html: input.html,
        reply_to: getEmailReplyTo(),
        subject: input.subject,
        tags: Object.entries(input.tags ?? {}).map(([name, value]) => ({
          name: normalizeTagValue(name),
          value: normalizeTagValue(value),
        })),
        text: input.text,
        to: [input.to],
      }),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": input.idempotencyKey,
        "User-Agent": "NEXACT-Platform/1.0",
      },
      method: "POST",
    });

    const payload = (await response.json().catch(() => null)) as {
      id?: string;
      message?: string;
      name?: string;
    } | null;

    if (!response.ok) {
      throw new Error(
        `Falha no envio transacional (${response.status}): ${
          payload?.message ?? payload?.name ?? "erro desconhecido"
        }`,
      );
    }

    return {
      id: payload?.id ?? null,
      provider: "resend",
      status: "sent",
    };
  },

  async sendSafely(
    input: TransactionalEmailInput,
  ): Promise<EmailDeliveryResult> {
    try {
      return await this.send(input);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Falha desconhecida no envio.";
      console.error("[email:failed]", message);

      return {
        error: message,
        id: null,
        provider: "resend",
        status: "failed",
      };
    }
  },
};
