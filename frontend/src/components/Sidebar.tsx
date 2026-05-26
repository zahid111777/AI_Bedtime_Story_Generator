"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, PlusCircle, Settings, Home, Shield } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/generate", label: "Generate Story", icon: PlusCircle },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-white border-r border-violet-100 p-4">
      <div className="flex items-center gap-2 mb-8 px-2">
        <span className="text-3xl">🌙</span>
        <span className="font-bold text-violet-700 text-lg">Bedtime Stories</span>
      </div>

      <nav className="flex-1 space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname === link.href
                ? "bg-violet-100 text-violet-700"
                : "text-gray-600 hover:bg-violet-50 hover:text-violet-600"
            )}
          >
            <link.icon size={20} />
            {link.label}
          </Link>
        ))}
        {user?.role === "admin" && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname?.startsWith("/admin")
                ? "bg-violet-100 text-violet-700"
                : "text-gray-600 hover:bg-violet-50 hover:text-violet-600"
            )}
          >
            <Shield size={20} />
            Admin
          </Link>
        )}
      </nav>

      <div className="border-t border-violet-100 pt-4 mt-4">
        <div className="flex items-center gap-3 px-3">
          <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center text-violet-600 font-bold text-sm">
            {user?.full_name?.charAt(0) || "?"}
          </div>
          <div className="text-sm">
            <p className="font-medium text-gray-700">{user?.full_name}</p>
            <p className="text-gray-400 text-xs">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
