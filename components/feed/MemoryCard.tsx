"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle, Volume2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { AudioPlayer } from "@/components/voice/AudioPlayer";
import { toggleLike } from "@/lib/queries/memories";
import type { Memory } from "@/lib/types";
import { formatRelative } from "@/lib/utils/time";

interface MemoryCardProps {
  memory: Memory;
  currentStudentId: string;
  onLikeChange: (memoryId: string, liked: boolean, count: number) => void;
  onCommentClick: (memory: Memory) => void;
}

export function MemoryCard({
  memory,
  currentStudentId,
  onLikeChange,
  onCommentClick,
}: MemoryCardProps) {
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState(false);

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    setLikeError(false);
    const nowLiked = !memory.liked_by_me;
    const newCount = memory.likes_count + (nowLiked ? 1 : -1);
    onLikeChange(memory.id, nowLiked, newCount);
    try {
      await toggleLike(memory.id, currentStudentId, memory.liked_by_me!);
    } catch {
      // revert optimistic
      onLikeChange(memory.id, memory.liked_by_me!, memory.likes_count);
      setLikeError(true);
      setTimeout(() => setLikeError(false), 3000);
    } finally {
      setLiking(false);
    }
  };

  const student = memory.student;

  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden border border-stone-100">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Link href={`/profiles/${student?.id}`}>
          <Avatar
            src={student?.avatar_url ?? null}
            name={student?.full_name ?? "?"}
            size={40}
          />
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/profiles/${student?.id}`}>
            <p className="font-semibold text-stone-800 truncate text-sm leading-tight">
              {student?.full_name}
            </p>
          </Link>
          <p className="text-xs text-stone-400">
            {formatRelative(memory.created_at)}
          </p>
        </div>
      </div>

      {/* Media */}
      {memory.media_type === "photo" && memory.media_url && (
        <div className="relative w-full aspect-[4/3] bg-stone-100">
          <Image
            src={memory.media_url}
            alt={memory.caption ?? "memory"}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 640px"
          />
        </div>
      )}

      {memory.media_type === "video" && memory.media_url && (
        <video
          src={memory.media_url}
          controls
          playsInline
          className="w-full aspect-[4/3] bg-black"
        />
      )}

      {(memory.media_type === "voice" || memory.voice_url) && memory.voice_url && (
        <div className="px-4 py-2">
          <div className="flex items-center gap-2 mb-2">
            <Volume2 size={14} className="text-amber-500" />
            <span className="text-xs text-stone-500 font-medium">Voice memory</span>
          </div>
          <AudioPlayer src={memory.voice_url} />
        </div>
      )}

      {/* Caption */}
      {memory.caption && (
        <p className="px-4 pt-2 pb-1 text-sm text-stone-700 leading-relaxed">
          <span className="font-semibold text-stone-800">{student?.full_name} </span>
          {memory.caption}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-5 px-4 py-3 border-t border-stone-50 mt-1">
        <div className="relative">
          <button
            onClick={handleLike}
            disabled={liking}
            className="flex items-center gap-1.5 text-stone-500 active:scale-95 transition-transform"
            aria-label="Like"
          >
            <Heart
              size={20}
              strokeWidth={1.8}
              className={`transition-colors ${
                memory.liked_by_me ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            <span className="text-sm font-medium">{memory.likes_count}</span>
          </button>
          {likeError && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-rose-500 text-white text-xs rounded whitespace-nowrap">
              Failed to update
            </div>
          )}
        </div>

        <button
          onClick={() => onCommentClick(memory)}
          className="flex items-center gap-1.5 text-stone-500 active:scale-95 transition-transform"
          aria-label="Comment"
        >
          <MessageCircle size={20} strokeWidth={1.8} />
          <span className="text-sm font-medium">Comment</span>
        </button>
      </div>
    </article>
  );
}
