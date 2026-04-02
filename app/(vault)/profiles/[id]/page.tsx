"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { AudioPlayer } from "@/components/voice/AudioPlayer";
import { MemoryCard } from "@/components/feed/MemoryCard";
import { CommentsSheet } from "@/components/feed/CommentsSheet";
import { Spinner } from "@/components/ui/Spinner";
import { getStudentById } from "@/lib/queries/students";
import { getMemoriesByStudent } from "@/lib/queries/memories";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import type { Memory, Student } from "@/lib/types";

export default function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { identity } = useCurrentStudent();
  const [student, setStudent] = useState<Student | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);

  useEffect(() => {
    if (!identity) return;
    Promise.all([
      getStudentById(id),
      getMemoriesByStudent(id, identity.id),
    ]).then(([s, m]) => {
      setStudent(s);
      setMemories(m);
      setLoading(false);
    });
  }, [id, identity]);

  const updateLike = (memoryId: string, liked: boolean, count: number) => {
    setMemories((prev) =>
      prev.map((m) =>
        m.id === memoryId ? { ...m, liked_by_me: liked, likes_count: count } : m
      )
    );
  };

  if (!identity) return null;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size={36} />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3">
        <p className="text-stone-500">Student not found.</p>
        <button onClick={() => router.back()} className="text-amber-600 font-medium text-sm">
          Go back
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-lg mx-auto">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-stone-500 px-4 pt-5 pb-2"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Back</span>
        </button>

        {/* Profile header */}
        <div className="px-4 pb-6 pt-2 border-b border-stone-100">
          <div className="flex items-center gap-4 mb-4">
            <Avatar
              src={student.avatar_url}
              name={student.full_name}
              size={72}
            />
            <div>
              <h1 className="text-xl font-bold text-stone-900">
                {student.full_name}
              </h1>
              <p className="text-sm text-stone-400 mt-0.5">
                {memories.length} {memories.length === 1 ? "memory" : "memories"}
              </p>
            </div>
          </div>

          {student.bio && (
            <p className="text-sm text-stone-600 leading-relaxed mb-3">
              {student.bio}
            </p>
          )}

          {student.voice_bio_url && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Volume2 size={13} className="text-amber-500" />
                <span className="text-xs font-medium text-stone-500">Voice bio</span>
              </div>
              <AudioPlayer src={student.voice_bio_url} />
            </div>
          )}
        </div>

        {/* Memories */}
        <div className="px-4 pt-5 space-y-4">
          {memories.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-stone-400 text-sm">No memories yet.</p>
            </div>
          ) : (
            memories.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                currentStudentId={identity.id}
                onLikeChange={updateLike}
                onCommentClick={setActiveMemory}
              />
            ))
          )}
        </div>
      </div>

      <CommentsSheet
        memory={activeMemory}
        identity={identity}
        onClose={() => setActiveMemory(null)}
      />
    </>
  );
}
