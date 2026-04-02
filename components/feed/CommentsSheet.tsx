"use client";

import { useEffect, useRef, useState } from "react";
import { X, Send } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import { addComment, getComments } from "@/lib/queries/memories";
import type { Comment, Memory, StoredIdentity } from "@/lib/types";
import { formatRelative } from "@/lib/utils/time";

interface CommentsSheetProps {
  memory: Memory | null;
  identity: StoredIdentity;
  onClose: () => void;
}

export function CommentsSheet({ memory, identity, onClose }: CommentsSheetProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!memory) return;
    setLoading(true);
    setComments([]);
    getComments(memory.id)
      .then(setComments)
      .finally(() => setLoading(false));
    setTimeout(() => inputRef.current?.focus(), 300);
  }, [memory?.id]);

  useEffect(() => {
    if (listRef.current)
      listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [comments]);

  if (!memory) return null;

  const handleSend = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setText("");
    try {
      const comment = await addComment(memory.id, identity.id, content);
      setComments((prev) => [...prev, comment]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg mx-auto bg-white rounded-t-3xl flex flex-col max-h-[80vh] shadow-2xl">
        {/* Handle */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-stone-100">
          <h2 className="font-semibold text-stone-800">Comments</h2>
          <button onClick={onClose} className="text-stone-400 active:scale-95 transition-transform">
            <X size={20} />
          </button>
        </div>

        {/* Comments list */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-center text-stone-400 text-sm py-8">
              No comments yet. Be the first!
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <Avatar
                  src={c.student?.avatar_url ?? null}
                  name={c.student?.full_name ?? "?"}
                  size={32}
                  className="shrink-0 mt-0.5"
                />
                <div className="flex-1">
                  <div className="bg-stone-50 rounded-2xl px-3 py-2">
                    <p className="text-xs font-semibold text-stone-700 mb-0.5">
                      {c.student?.full_name}
                    </p>
                    <p className="text-sm text-stone-700 leading-relaxed">{c.content}</p>
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1 pl-2">
                    {formatRelative(c.created_at)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="border-t border-stone-100 px-4 py-3 pb-safe flex items-center gap-3">
          <Avatar
            src={identity.avatar_url}
            name={identity.name}
            size={32}
            className="shrink-0"
          />
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Add a comment..."
            className="flex-1 bg-stone-100 rounded-full px-4 py-2 text-sm outline-none placeholder:text-stone-400"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
          >
            {sending ? <Spinner size={16} /> : <Send size={15} className="translate-x-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
