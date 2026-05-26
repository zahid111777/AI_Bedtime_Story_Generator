"use client";
import ProviderSettings from "@/components/ProviderSettings";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500 mt-1">Configure your AI providers and preferences</p>
      </div>
      <ProviderSettings />
    </div>
  );
}
