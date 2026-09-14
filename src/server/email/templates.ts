import { appConfig } from "@/server/config/env";

const baseStyles = `
  font-family: Inter, Arial, sans-serif;
  color: #0f172a;
  line-height: 1.6;
`;

const buttonStyle = `
  display: inline-block;
  padding: 12px 18px;
  border-radius: 12px;
  background: #0f5fff;
  color: #ffffff;
  text-decoration: none;
  font-weight: 700;
`;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const shell = (content: string, label = "NEXACT ID") => `
  <div style="${baseStyles} background:#f8fafc; padding:32px;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;padding:32px;">
      <p style="margin:0 0 24px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#0f5fff;font-weight:800;">${label}</p>
      ${content}
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0;" />
      <p style="font-size:13px;color:#64748b;margin:0;">
        Se você não solicitou esta mensagem, ignore este e-mail com segurança.
      </p>
    </div>
  </div>
`;

const safeUrl = (path: string, token: string) => {
  const url = new URL(path, appConfig.appUrl);
  url.searchParams.set("token", token);
  return url.toString();
};

export function createEmailVerificationTemplate(input: {
  fullName: string;
  token: string;
}) {
  const verificationUrl = safeUrl(
    "/api/v1/nexact-id/email/verify",
    input.token,
  );

  return {
    html: shell(`
      <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px;">Confirme seu e-mail na NEXACT</h1>
      <p>Olá, ${input.fullName}.</p>
      <p>Use o botão abaixo para confirmar seu e-mail e ativar sua identidade digital NEXACT ID.</p>
      <p style="margin:28px 0;"><a href="${verificationUrl}" style="${buttonStyle}">Confirmar e-mail</a></p>
      <p style="font-size:14px;color:#475569;">Link seguro: <br /><a href="${verificationUrl}">${verificationUrl}</a></p>
    `),
    subject: "Confirme seu e-mail na NEXACT",
    text: [
      `Olá, ${input.fullName}.`,
      "Confirme seu e-mail para ativar sua identidade digital NEXACT ID.",
      verificationUrl,
    ].join("\n\n"),
  };
}

export function createFoundersInterestConfirmationTemplate(input: {
  area: string;
  fullName: string;
}) {
  const foundersUrl = new URL("/founders", appConfig.appUrl).toString();
  const area = escapeHtml(input.area);
  const fullName = escapeHtml(input.fullName);

  return {
    html: shell(
      `
      <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px;">Interesse registrado no NEXACT Founders</h1>
      <p>Olá, ${fullName}.</p>
      <p>Recebemos seu interesse em acompanhar o Founding 100 na área de <strong>${area}</strong>.</p>
      <p>Este registro não é candidatura, reserva de vaga, admissão, Founder Membership ou Founder Number. As candidaturas públicas ainda não estão abertas.</p>
      <p>Avisaremos quando houver novidades relacionadas à abertura do NEXACT Founders.</p>
      <p style="margin:28px 0;"><a href="${foundersUrl}" style="${buttonStyle}">Conhecer o Founding 100</a></p>
      <p style="font-size:14px;color:#475569;">Contato oficial: feedback@nexact.com.br</p>
    `,
      "NEXACT FOUNDERS",
    ),
    subject: "Interesse registrado no NEXACT Founders",
    text: [
      `Olá, ${input.fullName}.`,
      `Recebemos seu interesse em acompanhar o Founding 100 na área de ${input.area}.`,
      "Este registro não é candidatura, reserva de vaga, admissão, Founder Membership ou Founder Number.",
      "As candidaturas públicas ainda não estão abertas.",
      "Avisaremos quando houver novidades relacionadas à abertura do NEXACT Founders.",
      foundersUrl,
      "Contato oficial: feedback@nexact.com.br",
    ].join("\n\n"),
  };
}

export function createFoundersPilotInvitationTemplate(input: {
  area: string;
  fullName: string;
}) {
  const foundersUrl = new URL("/founders", appConfig.appUrl).toString();
  const area = escapeHtml(input.area);
  const fullName = escapeHtml(input.fullName);

  return {
    html: shell(
      `
      <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px;">Você foi convidado para participar da próxima etapa do NEXACT Founders</h1>
      <p>Olá, ${fullName}.</p>
      <p>Seu registro de interesse na área de <strong>${area}</strong> foi selecionado para a próxima conversa do Controlled Pilot.</p>
      <p>Este convite não representa candidatura aprovada, admissão, reserva de vaga, Founder Membership ou Founder Number. A análise ainda será realizada manualmente pela equipe NEXACT.</p>
      <p>Se fizer sentido para você avançar, acompanhe as próximas orientações pelo contato oficial da NEXACT.</p>
      <p style="margin:28px 0;"><a href="${foundersUrl}" style="${buttonStyle}">Conhecer o Founding 100</a></p>
      <p style="font-size:14px;color:#475569;">Contato oficial: feedback@nexact.com.br</p>
    `,
      "NEXACT FOUNDERS",
    ),
    subject: "Próxima etapa do NEXACT Founders",
    text: [
      `Olá, ${input.fullName}.`,
      "Você foi convidado para participar da próxima etapa do NEXACT Founders.",
      `Seu registro de interesse na área de ${input.area} foi selecionado para a próxima conversa do Controlled Pilot.`,
      "Este convite não representa candidatura aprovada, admissão, reserva de vaga, Founder Membership ou Founder Number.",
      "A análise ainda será realizada manualmente pela equipe NEXACT.",
      foundersUrl,
      "Contato oficial: feedback@nexact.com.br",
    ].join("\n\n"),
  };
}

export function createPasswordResetTemplate(input: {
  fullName: string;
  token: string;
}) {
  const resetUrl = safeUrl("/login", input.token);

  return {
    html: shell(`
      <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px;">Redefinição de senha</h1>
      <p>Olá, ${input.fullName}.</p>
      <p>Recebemos uma solicitação para redefinir a senha do seu NEXACT ID.</p>
      <p style="margin:28px 0;"><a href="${resetUrl}" style="${buttonStyle}">Redefinir senha</a></p>
      <p style="font-size:14px;color:#475569;">Token de recuperação: <strong>${input.token}</strong></p>
      <p style="font-size:14px;color:#475569;">Link seguro: <br /><a href="${resetUrl}">${resetUrl}</a></p>
    `),
    subject: "Redefina sua senha NEXACT ID",
    text: [
      `Olá, ${input.fullName}.`,
      "Recebemos uma solicitação para redefinir a senha do seu NEXACT ID.",
      `Token de recuperação: ${input.token}`,
      resetUrl,
    ].join("\n\n"),
  };
}
