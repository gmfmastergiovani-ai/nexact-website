import type {
  StorageObjectRef,
  StorageService,
} from "@/server/storage/storage-provider";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export class SupabaseStorageService implements StorageService {
  async createSignedReadUrl(ref: StorageObjectRef): Promise<string> {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase Storage não configurado.");

    const { data, error } = await supabase.storage
      .from(ref.bucket)
      .createSignedUrl(ref.key, 60 * 15);

    if (error) throw error;
    return data.signedUrl;
  }

  async createSignedWriteUrl(ref: StorageObjectRef): Promise<string> {
    const supabase = createSupabaseAdminClient();
    if (!supabase) throw new Error("Supabase Storage não configurado.");

    const { data, error } = await supabase.storage
      .from(ref.bucket)
      .createSignedUploadUrl(ref.key);

    if (error) throw error;
    return data.signedUrl;
  }
}

export const supabaseStorageService = new SupabaseStorageService();
