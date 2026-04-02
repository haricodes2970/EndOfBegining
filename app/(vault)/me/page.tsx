"use client";

import { useEffect, useState } from "react";
import { LogOut, Edit3, Volume2, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { AudioPlayer } from "@/components/voice/AudioPlayer";
import { VoiceRecorder } from "@/components/voice/VoiceRecorder";
import { MemoryCard } from "@/components/feed/MemoryCard";
import { CommentsSheet } from "@/components/feed/CommentsSheet";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import { getStudentById, updateStudentBio, updateVoiceBio } from "@/lib/queries/students";
import { getMemoriesByStudent, uploadMemoryFile } from "@/lib/queries/memories";
import type { Memory, Student } from "@/lib/types";

export default function MePage() {
  const router = useRouter();
  const { identity, clearStudent } = useCurrentStudent();
  const [student, setStudent] = useState<Student | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const [savingBio, setSavingBio] = useState(false);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [uploadingVoice, setUploadingVoice] = useState(false);
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);

  useEffect(() => {
    if (!identity) return;
    Promise.all([
      getStudentById(identity.id),
      getMemoriesByStudent(identity.id, identity.id),
    ]).then(([s, m]) => {
      setStudent(s);
      setBioText(s?.bio ?? "");
      setMemories(m);
      setLoading(false);
    });
  }, [identity]);

  const handleSaveBio = async () => {
    if (!student || savingBio) return;
    setSavingBio(true);
    try {
      await updateStudentBio(student.id, bioText);
      setStudent((s) => s ? { ...s, bio: bioText } : s);
      setEditingBio(false);
    } finally {
      setSavingBio(false);
    }
  };

  const handleVoiceRecorded = async (blob: Blob) => {
    if (!student || uploadingVoice) return;
    setUploadingVoice(true);
    try {
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const file = new File([blob], `voice_bio.${ext}`, { type: blob.type });
      const { uploadAvatar } = await import("@/lib/supabase/client");
      const url = await uploadAvatar(file, student.id);
      await updateVoiceBio(student.id, url);
      setStudent((s) => s ? { ...s, voice_bio_url: url } : s);
      setRecordingVoice(false);
    } finally {
      setUploadingVoice(false);
    }
  };

  const updateLike = (memoryId: string, liked: boolean, count: number) => {
    setMemories((prev) =>
      prev.map((m) =>
        m.id === memoryId ? { ...m, liked_by_me: liked, likes_count: count } : m
      )
    );
  };

  const handleLogout = () => {
    clearStudent();
    router.replace("/");
  };

  if (!identity) return null;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size={36} />
      </div>
    );
  }

  return (
    <>
      <div className="max-w-lg mx-auto px-4 pt-6">
        {/* Profile Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={student?.avatar_url ?? null}
              name={identity.name}
              size={72}
            />
            <div>
              <h1 className="text-xl font-bold text-stone-900">{identity.name}</h1>
              <p className="text-sm text-stone-400 mt-0.5">
                {memories.length} {memories.length === 1 ? "memory" : "memories"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-stone-400 text-xs py-2 px-3 rounded-xl border border-stone-200 active:scale-95 transition-transform"
          >
            <LogOut size={13} />
            Switch
          </button>
        </div>

        {/* Bio */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 mb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
              My Story
            </p>
            <button
              onClick={() => setEditingBio(true)}
              className="text-amber-500 active:scale-95 transition-transform"
              aria-label="Edit bio"
            >
              <Edit3 size={15} />
            </button>
          </div>

          {editingBio ? (
            <div className="flex flex-col gap-2">
              <textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                rows={4}
                placeholder="Write something about yourself…"
                className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 resize-none outline-none focus:ring-2 focus:ring-amber-400 placeholder:text-stone-400 leading-relaxed"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveBio}
                  disabled={savingBio}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-semibold disabled:opacity-50 active:scale-95 transition-transform flex items-center justify-center gap-1"
                >
                  {savingBio ? <Spinner size={16} /> : <CheckCircle size={15} />}
                  Save
                </button>
                <button
                  onClick={() => {
                    setBioText(student?.bio ?? "");
                    setEditingBio(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-500 text-sm active:scale-95 transition-transform"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-stone-600 leading-relaxed">
              {student?.bio || (
                <span className="text-stone-400 italic">
                  Tap the pencil to add your story…
                </span>
              )}
            </p>
          )}
        </div>

        {/* Voice Bio */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Volume2 size={14} className="text-amber-500" />
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Voice Bio
              </p>
            </div>
            <button
              onClick={() => setRecordingVoice((v) => !v)}
              className="text-xs text-amber-600 font-medium active:scale-95 transition-transform"
            >
              {recordingVoice ? "Cancel" : student?.voice_bio_url ? "Re-record" : "Record"}
            </button>
          </div>

          {uploadingVoice ? (
            <div className="flex justify-center py-4">
              <Spinner />
            </div>
          ) : recordingVoice ? (
            <VoiceRecorder
              onRecorded={(blob) => handleVoiceRecorded(blob)}
              onReset={() => {}}
            />
          ) : student?.voice_bio_url ? (
            <AudioPlayer src={student.voice_bio_url} />
          ) : (
            <p className="text-sm text-stone-400 italic text-center py-2">
              Record a short voice note to introduce yourself.
            </p>
          )}
        </div>

        {/* My Memories */}
        <h2 className="font-bold text-stone-800 text-base mb-3">My Memories</h2>
        {memories.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-3xl mb-2">📭</p>
            <p className="text-stone-400 text-sm">
              You haven&apos;t shared anything yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {memories.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                currentStudentId={identity.id}
                onLikeChange={updateLike}
                onCommentClick={setActiveMemory}
              />
            ))}
          </div>
        )}
      </div>

      <CommentsSheet
        memory={activeMemory}
        identity={identity}
        onClose={() => setActiveMemory(null)}
      />
    </>
  );
}
