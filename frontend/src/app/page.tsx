"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { BookOpen, Mic, Library, Sparkles } from "lucide-react";

const features = [
  { icon: Sparkles, title: "Personalized Characters", desc: "Your child's name and favorite characters woven into every story" },
  { icon: BookOpen, title: "Age-Appropriate Language", desc: "Vocabulary and complexity matched to your child's age" },
  { icon: Mic, title: "Read-Aloud Mode", desc: "Listen to the story with word highlighting and adjustable speed" },
  { icon: Library, title: "Story Library", desc: "Build a growing collection of unique bedtime stories" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] overflow-hidden relative">
      {/* Floating stars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🌙</span>
          <span className="text-white font-bold text-xl">Bedtime Stories</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-white hover:text-amber-300">Login</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">Sign Up Free</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-6 pt-20 pb-16">
        <motion.h1
          className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          A New Bedtime Story Every Night
          <span className="block text-amber-400 mt-2">Made Just for Your Child</span>
        </motion.h1>

        <motion.p
          className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Personalized tales with their name, favorite characters, and a lesson wrapped in magic
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Link href="/register">
            <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-white text-lg px-8 py-6 rounded-2xl shadow-lg shadow-amber-500/30">
              ✨ Create First Story
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Sample story */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 pb-16">
        <motion.div
          className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          <p className="text-gray-300 font-serif text-lg italic leading-relaxed">
            &ldquo;Once upon a time, in a forest where the trees whispered bedtime songs, a brave little fox named
            <span className="text-amber-400 font-bold"> Luna </span>
            discovered a trail of glowing moonflowers. Each flower hummed a gentle melody, guiding her toward
            the most wonderful adventure she&apos;d ever known...&rdquo;
          </p>
          <p className="text-gray-500 text-sm mt-4">— A story generated for Luna, age 6</p>
        </motion.div>
      </div>

      {/* Features */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
            >
              <feature.icon className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
