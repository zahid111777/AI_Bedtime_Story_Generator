"use client";
import { useAuth } from "@/hooks/useAuth";
import { ReactNode } from "react";

export default function RoleGuard({ children, allowedRoles }: { children: ReactNode; allowedRoles: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Access denied</p>
      </div>
    );
  }

  return <>{children}</>;
}
