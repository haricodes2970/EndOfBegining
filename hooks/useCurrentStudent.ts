"use client";

import { useCallback, useEffect, useState } from "react";
import type { StoredIdentity } from "@/lib/types";

const STORAGE_KEY = "eotb_identity";

export function useCurrentStudent() {
  const [identity, setIdentity] = useState<StoredIdentity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIdentity(JSON.parse(raw));
    } catch {
      // corrupt storage — ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const setStudent = useCallback((student: StoredIdentity) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(student));
    setIdentity(student);
  }, []);

  const clearStudent = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setIdentity(null);
  }, []);

  return { identity, loading, setStudent, clearStudent };
}
