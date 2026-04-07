import { createBrowserClient } from "@supabase/ssr";

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing environment variable: ${key}\n` +
        `Copy .env.local.example to .env.local and fill in your Supabase credentials.`
    );
  }
  return value;
}

export function createClient() {
  return createBrowserClient(
    getEnv("NEXT_PUBLIC_SUPABASE_URL"),
    getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  );
}

/**
 * Upload a file to the `memories` bucket and return its public CDN URL.
 */
export async function uploadMemoryFile(
  file: File,
  studentId: string
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.includes(".") ? file.name.split(".").pop() ?? "bin" : "bin";
  const path = `${studentId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from("memories")
    .upload(path, file, { cacheControl: "3600", upsert: false });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from("memories").getPublicUrl(path);
  if (!data.publicUrl) throw new Error("Could not get public URL for uploaded file.");
  return data.publicUrl;
}

/**
 * Upload a file to the `avatars` bucket and return its public CDN URL.
 */
export async function uploadAvatar(
  file: File,
  studentId: string
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.includes(".") ? file.name.split(".").pop() ?? "bin" : "bin";
  const path = `${studentId}/avatar_${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, file, { cacheControl: "3600", upsert: true });

  if (error) throw new Error(`Avatar upload failed: ${error.message}`);

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  if (!data.publicUrl) throw new Error("Could not get public URL for avatar.");
  return data.publicUrl;
}
