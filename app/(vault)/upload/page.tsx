"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, VideoIcon, Mic, Type, X, CheckCircle } from "lucide-react";
import { VoiceRecorder } from "@/components/voice/VoiceRecorder";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import { createMemory, uploadMemoryFile } from "@/lib/queries/memories";
import Image from "next/image";

type MediaType = "photo" | "video" | "voice" | "text";

export default function UploadPage() {
  const router = useRouter();
  const { identity } = useCurrentStudent();
  const fileRef = useRef<HTMLInputElement>(null);

  const [mediaType, setMediaType] = useState<MediaType>("text");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!identity) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    setFilePreview(url);
  };

  const clearFile = () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFile(null);
    setFilePreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (mediaType === "text" && !caption.trim()) return;
    if ((mediaType === "photo" || mediaType === "video") && !file) return;
    if (mediaType === "voice" && !voiceBlob) return;

    setSubmitting(true);
    setError(null);
    try {
      let mediaUrl: string | null = null;
      let voiceUrl: string | null = null;

      if ((mediaType === "photo" || mediaType === "video") && file) {
        mediaUrl = await uploadMemoryFile(file, identity.id);
      }

      if (mediaType === "voice" && voiceBlob) {
        const ext = voiceBlob.type.includes("mp4") ? "mp4" : "webm";
        const voiceFile = new File([voiceBlob], `voice.${ext}`, {
          type: voiceBlob.type,
        });
        voiceUrl = await uploadMemoryFile(voiceFile, identity.id);
      }

      await createMemory({
        student_id: identity.id,
        caption: caption.trim() || null,
        media_type: mediaType,
        media_url: mediaUrl,
        voice_url: voiceUrl,
      });

      setDone(true);
      setTimeout(() => router.push("/feed"), 1500);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-amber-50">
        <CheckCircle size={56} className="text-amber-500" strokeWidth={1.5} />
        <p className="text-xl font-semibold text-stone-800">Memory shared!</p>
        <p className="text-stone-400 text-sm">Heading to the feed…</p>
      </div>
    );
  }

  const tabs: { type: MediaType; icon: React.ReactNode; label: string }[] = [
    { type: "photo", icon: <ImageIcon size={20} />, label: "Photo" },
    { type: "video", icon: <VideoIcon size={20} />, label: "Video" },
    { type: "voice", icon: <Mic size={20} />, label: "Voice" },
    { type: "text", icon: <Type size={20} />, label: "Text" },
  ];

  const acceptAttr =
    mediaType === "photo" ? "image/*" : "video/*";

  const canSubmit =
    (mediaType === "text" && caption.trim().length > 0) ||
    (mediaType === "photo" && !!file) ||
    (mediaType === "video" && !!file) ||
    (mediaType === "voice" && !!voiceBlob);

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Share a memory</h1>

      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
          <span className="text-rose-600 text-sm flex-1">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-rose-400 hover:text-rose-600 transition-colors"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Type tabs */}
      <div className="flex gap-2 mb-6 bg-stone-100 p-1 rounded-2xl">
        {tabs.map(({ type, icon, label }) => (
          <button
            key={type}
            onClick={() => {
              setMediaType(type);
              clearFile();
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl text-xs font-medium transition-all ${
              mediaType === type
                ? "bg-white text-amber-600 shadow-sm"
                : "text-stone-500"
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Media input */}
      {(mediaType === "photo" || mediaType === "video") && (
        <div className="mb-5">
          {filePreview ? (
            <div className="relative rounded-2xl overflow-hidden bg-stone-100 aspect-[4/3]">
              {mediaType === "photo" ? (
                <Image
                  src={filePreview}
                  alt="preview"
                  fill
                  className="object-cover"
                />
              ) : (
                <video src={filePreview} controls className="w-full h-full" />
              )}
              <button
                onClick={clearFile}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-stone-200 flex flex-col items-center justify-center gap-2 text-stone-400 bg-stone-50 active:bg-stone-100 transition-colors"
            >
              {mediaType === "photo" ? (
                <ImageIcon size={36} strokeWidth={1.2} />
              ) : (
                <VideoIcon size={36} strokeWidth={1.2} />
              )}
              <span className="text-sm">
                Tap to pick a {mediaType}
              </span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept={acceptAttr}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {mediaType === "voice" && (
        <div className="mb-5 flex flex-col items-center py-6">
          <VoiceRecorder
            onRecorded={(blob) => setVoiceBlob(blob)}
            onReset={() => setVoiceBlob(null)}
          />
        </div>
      )}

      {/* Caption */}
      <div className="mb-6">
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={
            mediaType === "text"
              ? "What's on your mind? A memory, a message, a thank you…"
              : "Add a caption (optional)"
          }
          rows={4}
          className="w-full bg-white rounded-2xl px-4 py-3.5 text-sm border border-stone-100 shadow-sm resize-none outline-none focus:ring-2 focus:ring-amber-400 placeholder:text-stone-400 leading-relaxed"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit || submitting}
        className="w-full py-4 rounded-2xl bg-amber-500 text-white font-semibold text-base shadow-md disabled:opacity-50 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <Spinner size={20} />
            Uploading…
          </>
        ) : (
          "Share memory"
        )}
      </button>
    </div>
  );
}
