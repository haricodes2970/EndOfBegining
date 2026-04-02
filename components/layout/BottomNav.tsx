"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Upload, Users, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/feed", icon: Home, label: "Feed" },
  { href: "/upload", icon: Upload, label: "Upload" },
  { href: "/profiles", icon: Users, label: "Everyone" },
  { href: "/me", icon: User, label: "Me" },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-white/90 backdrop-blur border-t border-amber-100 pb-safe">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 min-w-[56px] py-2 transition-colors ${
                active ? "text-amber-600" : "text-stone-400"
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                className={active ? "drop-shadow-sm" : ""}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
