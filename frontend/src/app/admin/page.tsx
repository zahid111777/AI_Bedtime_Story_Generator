"use client";
import { useEffect, useState } from "react";
import RoleGuard from "@/components/RoleGuard";
import { Card } from "@/components/ui/card";
import api from "@/lib/api";

interface Stats {
  total_users: number;
  active_users: number;
  total_stories: number;
  total_children: number;
  stories_per_theme: Record<string, number>;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Users", value: stats.total_users, emoji: "👥" },
              { label: "Active Users", value: stats.active_users, emoji: "✅" },
              { label: "Total Stories", value: stats.total_stories, emoji: "📖" },
              { label: "Total Children", value: stats.total_children, emoji: "👶" },
            ].map((stat) => (
              <Card key={stat.label} className="p-4 rounded-2xl text-center">
                <span className="text-2xl">{stat.emoji}</span>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </Card>
            ))}
          </div>
        )}

        {stats?.stories_per_theme && Object.keys(stats.stories_per_theme).length > 0 && (
          <Card className="p-6 rounded-2xl">
            <h2 className="font-semibold text-gray-800 mb-4">Stories by Theme</h2>
            <div className="space-y-2">
              {Object.entries(stats.stories_per_theme).map(([theme, count]) => (
                <div key={theme} className="flex items-center justify-between">
                  <span className="capitalize text-gray-600">{theme}</span>
                  <span className="font-medium text-gray-800">{count}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </RoleGuard>
  );
}
