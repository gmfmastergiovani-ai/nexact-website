export type StorageProvider = "s3" | "supabase-storage" | "cloudflare-r2";

export type StorageObjectRef = {
  bucket: string;
  checksum?: string | null;
  contentType: string;
  key: string;
  provider: StorageProvider;
  publicUrl?: string | null;
};

export interface StorageService {
  createSignedReadUrl(ref: StorageObjectRef): Promise<string>;
  createSignedWriteUrl(ref: StorageObjectRef): Promise<string>;
}

export const storageArchitecture = {
  defaultProvider: "supabase-storage",
  supportedProviders: ["s3", "supabase-storage", "cloudflare-r2"],
  publicAssetPath: "/assets/",
} as const;
