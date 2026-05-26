"use client";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth";
import { BookOpen, LogOut, Settings, Shield, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Navbar() {
  const { user, isAuthenticated } = useAuthStore();
  const logout = useAuthStore((s) => s.logout);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-violet-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2">
            <span className="text-2xl">🌙</span>
            <span className="font-bold text-violet-700 text-lg hidden sm:inline">Bedtime Stories</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="text-gray-600 hover:text-violet-600 flex items-center gap-1">
                  <BookOpen size={18} /> Stories
                </Link>
                <Link href="/dashboard/generate" className="text-gray-600 hover:text-violet-600">
                  Generate
                </Link>
                <Link href="/dashboard/settings" className="text-gray-600 hover:text-violet-600 flex items-center gap-1">
                  <Settings size={18} /> Settings
                </Link>
                {user?.role === "admin" && (
                  <Link href="/admin" className="text-gray-600 hover:text-violet-600 flex items-center gap-1">
                    <Shield size={18} /> Admin
                  </Link>
                )}
                <span className="text-sm text-gray-500">{user?.full_name}</span>
                <Button variant="ghost" size="sm" onClick={logout}>
                  <LogOut size={18} />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-violet-600 hover:bg-violet-700 text-white">Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link href="/dashboard/generate" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Generate Story</Link>
                <Link href="/dashboard/settings" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Settings</Link>
                <button onClick={logout} className="block py-2 text-red-500">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link href="/register" className="block py-2" onClick={() => setMobileOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
