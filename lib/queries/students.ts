import { createClient } from "@/lib/supabase/client";
import type { Student } from "@/lib/types";

export async function getAllStudents(): Promise<Student[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getStudentById(id: string): Promise<Student | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function updateStudentBio(id: string, bio: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("students")
    .update({ bio })
    .eq("id", id);
  if (error) throw error;
}

export async function updateVoiceBio(
  id: string,
  voice_bio_url: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("students")
    .update({ voice_bio_url })
    .eq("id", id);
  if (error) throw error;
}
