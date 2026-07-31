"use client";

import { motion, useReducedMotion } from "framer-motion";

const nodes = [
  { label: "Desenho técnico", position: "left-4 top-20 sm:left-8" },
  { label: "Precisão", position: "right-2 top-8 sm:right-6" },
  { label: "Feedback Beta", position: "bottom-8 left-8 sm:left-14" },
] as const;

export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[34rem]"
      aria-label="Interface conceitual do NexactCAD conectando desenho técnico, precisão e feedback"
    >
      <div className="absolute inset-[8%] rounded-full border border-cyan-400/15 bg-cyan-400/[0.025] shadow-[inset_0_0_80px_rgba(6,182,212,0.05)]" />
      <div className="absolute inset-[20%] rounded-full border border-brand-400/20 bg-white/[0.01]" />
      <motion.div
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        className="absolute inset-[14%] rounded-full border border-dashed border-white/10"
        transition={{ duration: 36, ease: "linear", repeat: Infinity }}
      />

      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full text-cyan-400/30"
        viewBox="0 0 500 500"
      >
        <path
          d="M93 148 C170 110 196 166 248 232"
          fill="none"
          stroke="currentColor"
          strokeDasharray="5 8"
        />
        <path
          d="M406 106 C340 136 313 173 260 232"
          fill="none"
          stroke="currentColor"
          strokeDasharray="5 8"
        />
        <path
          d="M108 402 C158 326 188 300 239 262"
          fill="none"
          stroke="currentColor"
          strokeDasharray="5 8"
        />
      </svg>

      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
        className="absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-navy-900/80 p-5 shadow-[0_30px_90px_-30px_rgba(6,182,212,0.55)] backdrop-blur-xl sm:p-7"
        transition={{ duration: 5, ease: "easeInOut", repeat: Infinity }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.8)]" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              NexactCAD
            </span>
          </div>
          <span className="rounded-full bg-success-700/20 px-2 py-1 text-[0.625rem] font-semibold text-green-300">
            BETA
          </span>
        </div>
        <div className="mt-6 space-y-3">
          {[88, 66, 78].map((width, index) => (
            <div
              className="rounded-lg border border-white/10 bg-white/[0.035] p-3"
              key={width}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-md bg-brand-500/15 text-xs font-bold text-brand-300">
                  {index + 1}
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-white/10">
                  <motion.span
                    initial={shouldReduceMotion ? false : { width: 0 }}
                    transition={{ delay: 0.6 + index * 0.15, duration: 1 }}
                    viewport={{ once: true }}
                    whileInView={{ width: `${width}%` }}
                    className="block h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400"
                  />
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
          <div>
            <p className="text-[0.625rem] uppercase tracking-wider text-slate-500">
              Precisão
            </p>
            <p className="mt-1 text-2xl font-bold text-white">CAD</p>
          </div>
          <svg
            aria-hidden="true"
            className="h-10 w-24 text-cyan-400"
            viewBox="0 0 96 40"
          >
            <path
              d="M2 35 18 27l14 4 17-16 13 6L80 8l14-6"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
            />
          </svg>
        </div>
      </motion.div>

      {nodes.map((node, index) => (
        <motion.div
          animate={
            shouldReduceMotion ? undefined : { y: [0, index % 2 ? 6 : -6, 0] }
          }
          className={`absolute ${node.position} rounded-lg border border-white/10 bg-navy-900/75 px-3 py-2 text-xs font-medium text-slate-200 shadow-soft backdrop-blur-md`}
          key={node.label}
          transition={{
            duration: 4 + index,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        >
          <span className="mr-2 inline-block size-1.5 rounded-full bg-cyan-400" />
          {node.label}
        </motion.div>
      ))}
    </div>
  );
}
