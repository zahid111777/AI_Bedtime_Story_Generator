"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

interface Provider {
  provider: string;
  configured: boolean;
  model: string;
  status: string;
}

export default function ProviderSettings() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [preferred, setPreferred] = useState("auto");
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, { success: boolean; message: string }>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const res = await api.get("/settings/providers");
      setProviders(res.data.providers);
      setPreferred(res.data.preferred_provider);
    } catch (err) {
      console.error("Failed to fetch providers:", err);
    }
  };

  const saveKeys = async () => {
    setSaving(true);
    try {
      await api.put("/settings/providers", {
        groq_api_key: keys.groq || undefined,
        openrouter_api_key: keys.openrouter || undefined,
        openai_api_key: keys.openai || undefined,
        gemini_api_key: keys.gemini || undefined,
        preferred_provider: preferred,
      });
      await fetchProviders();
      setKeys({});
    } catch (err) {
      console.error("Failed to save:", err);
    } finally {
      setSaving(false);
    }
  };

  const testProvider = async (provider: string) => {
    setTesting(provider);
    try {
      const res = await api.post("/settings/providers/test", { provider });
      setTestResult((prev) => ({ ...prev, [provider]: res.data }));
    } catch {
      setTestResult((prev) => ({ ...prev, [provider]: { success: false, message: "Test failed" } }));
    } finally {
      setTesting(null);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">AI Provider Settings</h2>

      {providers.map((p) => (
        <Card key={p.provider} className="p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="font-medium capitalize text-gray-700">{p.provider}</h3>
              <Badge variant={p.configured ? "default" : "secondary"} className="rounded-full">
                {p.configured ? "Configured" : "Not Set"}
              </Badge>
            </div>
            {p.configured && (
              <span className="text-xs text-gray-400">{p.model}</span>
            )}
          </div>

          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs text-gray-500">API Key</Label>
              <Input
                type="password"
                placeholder={p.configured ? "••••••••" : "Enter API key"}
                value={keys[p.provider] || ""}
                onChange={(e) => setKeys((prev) => ({ ...prev, [p.provider]: e.target.value }))}
                className="rounded-xl"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => testProvider(p.provider)}
              disabled={testing === p.provider}
              className="rounded-xl"
            >
              {testing === p.provider ? <Loader2 size={14} className="animate-spin" /> : "Test"}
            </Button>
          </div>

          {testResult[p.provider] && (
            <div className={`mt-2 flex items-center gap-1 text-sm ${testResult[p.provider].success ? "text-green-600" : "text-red-500"}`}>
              {testResult[p.provider].success ? <CheckCircle size={14} /> : <XCircle size={14} />}
              {testResult[p.provider].message}
            </div>
          )}
        </Card>
      ))}

      <div className="flex items-center gap-3 pt-2">
        <Label>Preferred Provider:</Label>
        <select
          value={preferred}
          onChange={(e) => setPreferred(e.target.value)}
          className="border rounded-xl px-3 py-2 text-sm"
        >
          <option value="auto">Auto (best available)</option>
          <option value="groq">Groq</option>
          <option value="openrouter">OpenRouter</option>
          <option value="openai">OpenAI</option>
          <option value="gemini">Gemini</option>
        </select>
      </div>

      <Button onClick={saveKeys} disabled={saving} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
