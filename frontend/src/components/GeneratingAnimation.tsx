"use client";
import { motion } from "framer-motion";

export default function GeneratingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-40 h-40">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-amber-400 rounded-full"
            style={{
              left: "50%",
              top: "50%",
            }}
            animate={{
              x: [0, Math.cos((i * 30 * Math.PI) / 180) * 60],
              y: [0, Math.sin((i * 30 * Math.PI) / 180) * 60],
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
        <motion.span
          className="absolute inset-0 flex items-center justify-center text-5xl"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          ✨
        </motion.span>
      </div>

      <motion.p
        className="mt-8 text-xl font-serif text-violet-700"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Weaving your story...
      </motion.p>
      <p className="mt-2 text-sm text-gray-400">This may take a moment</p>
    </div>
  );
}
