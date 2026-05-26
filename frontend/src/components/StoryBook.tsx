"use client";
import { useState } from "react";
import { StoryPage as StoryPageType } from "@/hooks/useStories";
import StoryPage from "./StoryPage";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  pages: StoryPageType[];
  title: string;
  childName?: string;
  moralLesson?: string;
}

export default function StoryBook({ pages, title, childName, moralLesson }: Props) {
  const [currentPage, setCurrentPage] = useState(0);
  const isLastPage = currentPage === pages.length;

  return (
    <div className="relative">
      {/* Page indicator */}
      <div className="text-center mb-4">
        <span className="text-sm text-gray-400">
          {isLastPage ? "The End" : `Page ${currentPage + 1} of ${pages.length}`}
        </span>
      </div>

      {/* Story content */}
      <div className="min-h-[400px] bg-white rounded-2xl shadow-lg p-8 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {isLastPage ? (
            <motion.div
              key="end"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[300px] text-center"
            >
              <span className="text-6xl mb-4">🌙</span>
              <h2 className="text-3xl font-serif text-violet-700 mb-4">The End</h2>
              {moralLesson && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl max-w-md">
                  <p className="text-amber-700 font-serif italic">&ldquo;{moralLesson}&rdquo;</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <StoryPage page={pages[currentPage]} childName={childName} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-6">
        <Button
          variant="ghost"
          onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
          disabled={currentPage === 0}
          className="rounded-xl"
        >
          <ChevronLeft size={20} /> Previous
        </Button>

        {/* Page dots */}
        <div className="flex gap-1.5">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === currentPage ? "bg-violet-600 w-6" : "bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
          <button
            onClick={() => setCurrentPage(pages.length)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              isLastPage ? "bg-violet-600 w-6" : "bg-gray-300 hover:bg-gray-400"
            }`}
          />
        </div>

        <Button
          variant="ghost"
          onClick={() => setCurrentPage(Math.min(pages.length, currentPage + 1))}
          disabled={isLastPage}
          className="rounded-xl"
        >
          Next <ChevronRight size={20} />
        </Button>
      </div>
    </div>
  );
}
