"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookHeart } from "lucide-react";
import { MemoryCard } from "@/components/feed/MemoryCard";
import { CommentsSheet } from "@/components/feed/CommentsSheet";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import { useMemoryFeed } from "@/hooks/useMemoryFeed";
import type { Memory } from "@/lib/types";

export default function FeedPage() {
  const { identity } = useCurrentStudent();
  const { memories, loading, hasMore, error, loadMore, updateLike } =
    useMemoryFeed(identity?.id ?? "");
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Initial load
  useEffect(() => {
    if (identity?.id) loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity?.id]);

  // Infinite scroll via IntersectionObserver
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        loadMore();
      }
    },
    [hasMore, loading, loadMore]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [handleObserver]);

  if (!identity) return null;

  return (
    <>
      <div className="max-w-lg mx-auto px-4 pt-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5 pt-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shadow">
            <BookHeart size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-stone-800 text-lg leading-none">
              Memories
            </h1>
            <p className="text-xs text-stone-400 mt-0.5">
              Hi {identity.name.split(" ")[0]} 👋
            </p>
          </div>
        </div>

        {/* Feed */}
        {memories.length === 0 && !loading && (
          <div className="flex flex-col items-center py-24 text-center">
            <p className="text-4xl mb-3">📸</p>
            <p className="text-stone-500 font-medium">No memories yet</p>
            <p className="text-stone-400 text-sm mt-1">
              Be the first to share one!
            </p>
          </div>
        )}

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

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} className="py-6 flex justify-center">
          {loading && <Spinner size={28} />}
          {!loading && !hasMore && memories.length > 0 && (
            <p className="text-stone-400 text-xs">You&apos;ve seen it all ✨</p>
          )}
        </div>

        {error && (
          <p className="text-center text-rose-500 text-sm pb-4">{error}</p>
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
