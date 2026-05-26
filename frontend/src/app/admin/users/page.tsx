"use client";
import { useEffect, useState } from "react";
import RoleGuard from "@/components/RoleGuard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    api.get("/admin/users").then((r) => setUsers(r.data)).catch(() => {});
  }, []);

  const toggleUser = async (userId: number) => {
    try {
      const res = await api.put(`/admin/users/${userId}/deactivate`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: res.data.is_active } : u))
      );
    } catch {
      alert("Failed to update user");
    }
  };

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">User Management</h1>

        <div className="space-y-3">
          {users.map((user) => (
            <Card key={user.id} className="p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{user.full_name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={user.role === "admin" ? "default" : "secondary"} className="rounded-full">
                  {user.role}
                </Badge>
                <Badge variant={user.is_active ? "default" : "destructive"} className="rounded-full">
                  {user.is_active ? "Active" : "Inactive"}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleUser(user.id)}
                  className="rounded-xl"
                >
                  {user.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </RoleGuard>
  );
}
