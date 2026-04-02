"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentStudent } from "@/hooks/useCurrentStudent";
import { Spinner } from "@/components/ui/Spinner";

export function VaultGuard({ children }: { children: React.ReactNode }) {
  const { identity, loading } = useCurrentStudent();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !identity) {
      router.replace("/");
    }
  }, [loading, identity, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <Spinner size={36} />
      </div>
    );
  }

  if (!identity) return null;

  return <>{children}</>;
}
