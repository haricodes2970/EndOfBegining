"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import { getAllStudents } from "@/lib/queries/students";
import type { Student } from "@/lib/types";

export default function ProfilesPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllStudents()
      .then(setStudents)
      .finally(() => setLoading(false));
  }, []);

  const filtered = query.trim()
    ? students.filter((s) =>
        s.full_name.toLowerCase().includes(query.toLowerCase())
      )
    : students;

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shadow">
          <Users size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-stone-800 text-lg leading-none">Everyone</h1>
          <p className="text-xs text-stone-400 mt-0.5">{students.length} members</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          className="w-full bg-white rounded-2xl pl-10 pr-4 py-3 text-sm border border-stone-100 shadow-sm outline-none focus:ring-2 focus:ring-amber-400 placeholder:text-stone-400"
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size={32} />
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((student) => (
            <Link
              key={student.id}
              href={`/profiles/${student.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-stone-100 active:bg-amber-50 transition-colors"
            >
              <Avatar
                src={student.avatar_url}
                name={student.full_name}
                size={48}
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-stone-800 truncate">
                  {student.full_name}
                </p>
                {student.bio && (
                  <p className="text-sm text-stone-400 truncate mt-0.5">
                    {student.bio}
                  </p>
                )}
              </div>
              <span className="text-stone-300 text-lg">›</span>
            </Link>
          ))}

          {filtered.length === 0 && !loading && (
            <p className="text-center text-stone-400 py-12 text-sm">
              No one found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
