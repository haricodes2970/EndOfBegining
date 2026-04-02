"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BookHeart } from "lucide-react";
import { getAllStudents } from "@/lib/queries/students";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import type { Student } from "@/lib/types";

export default function PickerPage() {
  const router = useRouter();
  const { identity, loading: identityLoading, setStudent } = useCurrentStudent();
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [loadingStudents, setLoadingStudents] = useState(true);

  useEffect(() => {
    if (!identityLoading && identity) {
      router.replace("/feed");
    }
  }, [identity, identityLoading, router]);

  useEffect(() => {
    getAllStudents()
      .then(setStudents)
      .finally(() => setLoadingStudents(false));
  }, []);

  const filtered = query.trim()
    ? students.filter((s) =>
        s.full_name.toLowerCase().includes(query.toLowerCase())
      )
    : students;

  const handlePick = (student: Student) => {
    setStudent({
      id: student.id,
      name: student.full_name,
      avatar_url: student.avatar_url,
    });
    router.push("/feed");
  };

  if (identityLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <Spinner size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-rose-50 flex flex-col">
      {/* Hero */}
      <div className="px-6 pt-16 pb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500 shadow-lg mb-5">
          <BookHeart size={32} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-stone-900 leading-tight">
          End of the Beginning
        </h1>
        <p className="text-stone-500 mt-2 text-base leading-relaxed">
          Our private memory vault. <br />
          Who are you?
        </p>
      </div>

      {/* Search */}
      <div className="px-5 mb-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your name…"
            className="w-full bg-white rounded-2xl pl-11 pr-4 py-3.5 text-base shadow-sm border border-stone-100 outline-none focus:ring-2 focus:ring-amber-400 placeholder:text-stone-400"
          />
        </div>
      </div>

      {/* Student grid */}
      <div className="flex-1 overflow-y-auto px-5 pb-10">
        {loadingStudents ? (
          <div className="flex justify-center py-20">
            <Spinner size={36} />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-stone-400 py-16 text-sm">
            No one found with that name.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((student) => (
              <button
                key={student.id}
                onClick={() => handlePick(student)}
                className="bg-white rounded-2xl p-4 flex flex-col items-center gap-3 shadow-sm border border-stone-100 active:scale-95 transition-all active:bg-amber-50 text-left"
              >
                <Avatar
                  src={student.avatar_url}
                  name={student.full_name}
                  size={64}
                />
                <p className="text-sm font-semibold text-stone-800 text-center leading-snug line-clamp-2">
                  {student.full_name}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-stone-400 pb-6 px-4">
        Your identity is stored only on this device.
      </p>
    </div>
  );
}
