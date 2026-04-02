"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getMemoriesFeed } from "@/lib/queries/memories";
import type { Memory } from "@/lib/types";

export function useMemoryFeed(currentStudentId: string) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const page = useRef(0);
  const fetching = useRef(false);

  const loadMore = useCallback(async () => {
    if (fetching.current || !hasMore) return;
    fetching.current = true;
    setLoading(true);
    setError(null);

    try {
      const batch = await getMemoriesFeed(page.current, currentStudentId);
      if (batch.length === 0) {
        setHasMore(false);
      } else {
        setMemories((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const fresh = batch.filter((m) => !existingIds.has(m.id));
          return [...prev, ...fresh];
        });
        page.current += 1;
        if (batch.length < 12) setHasMore(false);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      fetching.current = false;
    }
  }, [currentStudentId, hasMore]);

  const updateLike = useCallback(
    (memoryId: string, liked: boolean, newCount: number) => {
      setMemories((prev) =>
        prev.map((m) =>
          m.id === memoryId
            ? { ...m, liked_by_me: liked, likes_count: newCount }
            : m
        )
      );
    },
    []
  );

  const prependMemory = useCallback((memory: Memory) => {
    setMemories((prev) => [memory, ...prev]);
  }, []);

  useEffect(() => {
    page.current = 0;
    fetching.current = false;
    setMemories([]);
    setHasMore(true);
  }, [currentStudentId]);

  return { memories, loading, hasMore, error, loadMore, updateLike, prependMemory };
}
