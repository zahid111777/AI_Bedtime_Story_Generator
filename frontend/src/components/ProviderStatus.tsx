"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";

interface Provider {
  provider: string;
  configured: boolean;
  status: string;
}

export default function ProviderStatus() {
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    api.get("/settings/providers")
      .then((res) => setProviders(res.data.providers))
      .catch(() => {});
  }, []);

  const configured = providers.filter((p) => p.configured);

  if (configured.length === 0) {
    return (
      <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl p-3">
        ⚠️ No AI provider configured. Go to Settings to add an API key.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500">AI:</span>
      {configured.map((p) => (
        <Badge key={p.provider} variant="secondary" className="rounded-full text-xs capitalize">
          {p.provider} ✓
        </Badge>
      ))}
    </div>
  );
}
