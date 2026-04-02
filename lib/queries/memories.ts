import { createClient, uploadMemoryFile, uploadAvatar } from "@/lib/supabase/client";

export { uploadMemoryFile, uploadAvatar };
import type { Comment, Memory } from "@/lib/types";

const PAGE_SIZE = 12;

export async function getMemoriesFeed(
  page: number,
  currentStudentId: string
): Promise<Memory[]> {
  const supabase = createClient();
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data: memories, error } = await supabase
    .from("memories")
    .select("*, student:students(*)")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;
  if (!memories || memories.length === 0) return [];

  // Check which memories the current student has liked
  const memoryIds = memories.map((m) => m.id);
  const { data: likes } = await supabase
    .from("likes")
    .select("memory_id")
    .eq("student_id", currentStudentId)
    .in("memory_id", memoryIds);

  const likedSet = new Set((likes ?? []).map((l) => l.memory_id));

  return memories.map((m) => ({
    ...m,
    liked_by_me: likedSet.has(m.id),
  }));
}

export async function getMemoriesByStudent(
  studentId: string,
  currentStudentId: string
): Promise<Memory[]> {
  const supabase = createClient();
  const { data: memories, error } = await supabase
    .from("memories")
    .select("*, student:students(*)")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!memories || memories.length === 0) return [];

  const memoryIds = memories.map((m) => m.id);
  const { data: likes } = await supabase
    .from("likes")
    .select("memory_id")
    .eq("student_id", currentStudentId)
    .in("memory_id", memoryIds);

  const likedSet = new Set((likes ?? []).map((l) => l.memory_id));

  return memories.map((m) => ({
    ...m,
    liked_by_me: likedSet.has(m.id),
  }));
}

export async function createMemory(payload: {
  student_id: string;
  caption: string | null;
  media_type: Memory["media_type"];
  media_url: string | null;
  voice_url: string | null;
}): Promise<Memory> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("memories")
    .insert(payload)
    .select("*, student:students(*)")
    .single();

  if (error) throw error;
  return { ...data, liked_by_me: false };
}

export async function toggleLike(
  memoryId: string,
  studentId: string,
  liked: boolean
): Promise<void> {
  const supabase = createClient();

  if (liked) {
    // Unlike
    await supabase
      .from("likes")
      .delete()
      .eq("memory_id", memoryId)
      .eq("student_id", studentId);
    await supabase.rpc("decrement_likes", { memory_id: memoryId });
  } else {
    // Like
    await supabase
      .from("likes")
      .insert({ memory_id: memoryId, student_id: studentId });
    await supabase.rpc("increment_likes", { memory_id: memoryId });
  }
}

export async function getComments(memoryId: string): Promise<Comment[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("comments")
    .select("*, student:students(*)")
    .eq("memory_id", memoryId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function addComment(
  memoryId: string,
  studentId: string,
  content: string
): Promise<Comment> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("comments")
    .insert({ memory_id: memoryId, student_id: studentId, content })
    .select("*, student:students(*)")
    .single();

  if (error) throw error;
  return data;
}

