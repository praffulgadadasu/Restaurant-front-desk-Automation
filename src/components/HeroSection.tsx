'use client';

import { motion } from 'framer-motion';

export default function HeroSection() {
  return (
    <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-600/20 rounded-full mix-blend-screen filter blur-[128px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[128px] animate-pulse delay-1000" />

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="z-10 max-w-4xl"
      >
        <motion.p 
          initial={{ opacity: 0, letterSpacing: '1em' }}
          animate={{ opacity: 1, letterSpacing: '0.2em' }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
          className="text-amber-400 uppercase text-sm md:text-base font-inter tracking-[0.2em] mb-6"
        >
          A Symphony of Spices
        </motion.p>
        <h1 className="text-6xl md:text-8xl font-bold font-outfit mb-8 leading-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-slate-500">
          The Golden Saffron
        </h1>
        <p className="text-lg md:text-2xl text-slate-300 font-inter mb-12 max-w-2xl mx-auto leading-relaxed">
          Experience the pinnacle of fine dining Indian cuisine. Let our AI concierge guide you through a culinary journey unlike any other.
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            // Trigger ElevenLabs AI Call here
            document.getElementById('elevenlabs-call-button')?.click();
          }}
          className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-full font-inter text-lg transition-colors shadow-[0_0_40px_rgba(245,158,11,0.3)] hover:shadow-[0_0_60px_rgba(245,158,11,0.5)]"
        >
          Order with AI Concierge
        </motion.button>
      </motion.div>
    </section>
  );
}
