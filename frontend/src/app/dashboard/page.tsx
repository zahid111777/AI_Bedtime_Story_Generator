"use client";
import { useEffect, useState } from "react";
import { useStories, ChildProfile } from "@/hooks/useStories";
import ChildProfileCard from "@/components/ChildProfileCard";
import ChildProfileForm from "@/components/ChildProfileForm";
import StoryLibrary from "@/components/StoryLibrary";
import ProviderStatus from "@/components/ProviderStatus";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const { stories, children, fetchStories, fetchChildren } = useStories();
  const [showChildForm, setShowChildForm] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);

  useEffect(() => {
    fetchChildren();
    fetchStories();
  }, [fetchChildren, fetchStories]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your children and story library</p>
        </div>
        <ProviderStatus />
      </div>

      {/* Children */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Children</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {children.map((child) => (
            <ChildProfileCard
              key={child.id}
              child={child}
              onEdit={() => setEditingChild(child)}
            />
          ))}
          <button
            onClick={() => setShowChildForm(true)}
            className="border-2 border-dashed border-violet-300 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-violet-500 hover:bg-violet-50 hover:border-violet-400 transition-colors min-h-[160px]"
          >
            <Plus size={32} />
            <span className="font-medium">Add Child</span>
          </button>
        </div>
      </section>

      <Separator />

      {/* Story Library */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Story Library</h2>
        <StoryLibrary stories={stories} children={children} />
      </section>

      {/* Add Child Dialog */}
      <Dialog open={showChildForm} onOpenChange={setShowChildForm}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Add Child Profile</DialogTitle>
          </DialogHeader>
          <ChildProfileForm
            onSuccess={() => {
              setShowChildForm(false);
              fetchChildren();
            }}
            onCancel={() => setShowChildForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Child Dialog */}
      <Dialog open={!!editingChild} onOpenChange={() => setEditingChild(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Child Profile</DialogTitle>
          </DialogHeader>
          {editingChild && (
            <ChildProfileForm
              initialData={editingChild}
              onSuccess={() => {
                setEditingChild(null);
                fetchChildren();
              }}
              onCancel={() => setEditingChild(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
