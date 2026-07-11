import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseBrowserlessClient } from "@/server/supabase/client";
import {
  serviceError,
  serviceOk,
  type ServiceResult,
} from "@/server/services/service-result";

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  fullName: string;
};

export class SupabaseAuthService {
  async login(input: LoginInput): Promise<ServiceResult<unknown>> {
    const supabase = createSupabaseBrowserlessClient();
    if (!supabase) {
      return serviceError("INTERNAL_ERROR", "Supabase Auth não configurado.");
    }

    const { data, error } = await supabase.auth.signInWithPassword(input);
    if (error) return serviceError("UNAUTHORIZED", error.message);
    return serviceOk(data);
  }

  async logout(
    accessToken: string,
  ): Promise<ServiceResult<{ revoked: boolean }>> {
    const supabase = createSupabaseAdminClient();
    if (!supabase) {
      return serviceError("INTERNAL_ERROR", "Supabase Admin não configurado.");
    }

    const { error } = await supabase.auth.admin.signOut(accessToken);
    if (error) return serviceError("INTERNAL_ERROR", error.message);
    return serviceOk({ revoked: true });
  }

  async register(input: RegisterInput): Promise<ServiceResult<unknown>> {
    const supabase = createSupabaseBrowserlessClient();
    if (!supabase) {
      return serviceError("INTERNAL_ERROR", "Supabase Auth não configurado.");
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      options: { data: { full_name: input.fullName } },
      password: input.password,
    });

    if (error) return serviceError("VALIDATION_ERROR", error.message);
    return serviceOk(data);
  }

  async resetPassword(
    email: string,
  ): Promise<ServiceResult<{ sent: boolean }>> {
    const supabase = createSupabaseBrowserlessClient();
    if (!supabase) {
      return serviceError("INTERNAL_ERROR", "Supabase Auth não configurado.");
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return serviceError("VALIDATION_ERROR", error.message);
    return serviceOk({ sent: true });
  }
}

export const supabaseAuthService = new SupabaseAuthService();
