"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { nexactIdRegisterSchema } from "@/server/nexact-id/schemas";
import { nexactIdService } from "@/server/nexact-id/service";

const registrationFormSchema = nexactIdRegisterSchema
  .extend({
    companyName: z.string().min(2).max(140),
    passwordConfirmation: z.string().min(1),
  })
  .refine((input) => input.password === input.passwordConfirmation, {
    message: "As senhas precisam ser iguais.",
    path: ["passwordConfirmation"],
  });

type RegistrationField =
  "companyName" | "email" | "fullName" | "password" | "passwordConfirmation";

export type RegistrationState = {
  fieldErrors?: Partial<Record<RegistrationField, string[]>>;
  message?: string;
  status: "error" | "idle" | "success";
  verificationEmailSent?: boolean;
};

const validationMessages: Record<RegistrationField, string> = {
  companyName: "Informe o nome da empresa ou organização.",
  email: "Informe um endereço de e-mail válido.",
  fullName: "Informe seu nome completo.",
  password:
    "Use ao menos 8 caracteres, com letras maiúsculas, minúsculas e números.",
  passwordConfirmation: "Confirme a senha usando o mesmo valor.",
};

export async function registerNexactId(
  _previousState: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  const parsed = registrationFormSchema.safeParse({
    companyName: formData.get("companyName"),
    email: formData.get("email"),
    fullName: formData.get("fullName"),
    password: formData.get("password"),
    passwordConfirmation: formData.get("passwordConfirmation"),
  });

  if (!parsed.success) {
    const invalidFields = new Set(
      parsed.error.issues
        .map((issue) => issue.path[0])
        .filter(
          (field): field is RegistrationField =>
            typeof field === "string" && field in validationMessages,
        ),
    );

    return {
      fieldErrors: Object.fromEntries(
        [...invalidFields].map((field) => [field, [validationMessages[field]]]),
      ),
      message: "Revise os campos destacados.",
      status: "error",
    };
  }

  const requestHeaders = await headers();

  try {
    const result = await nexactIdService.register(
      {
        companyName: parsed.data.companyName,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        password: parsed.data.password,
      },
      {
        ipAddress:
          requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          requestHeaders.get("x-real-ip"),
        userAgent: requestHeaders.get("user-agent"),
      },
    );

    if (!result.ok) {
      return {
        message: result.error.message,
        status: "error",
      };
    }

    return {
      message: "Sua conta NEXACT ID foi criada com segurança.",
      status: "success",
      verificationEmailSent: result.data.emailDelivery.sent,
    };
  } catch (error) {
    console.error("[NEXACT ID registration page]", {
      error: error instanceof Error ? error.name : "UnknownError",
    });

    return {
      message: "Não foi possível concluir o cadastro. Tente novamente.",
      status: "error",
    };
  }
}
