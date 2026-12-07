import { motion } from 'framer-motion';
import { Check, CloudCheck, GripVertical, Plus } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

const STRIPES =
  'repeating-linear-gradient(135deg, rgba(255,255,255,0.34) 0 2px, transparent 2px 7px)';

const DAYS = [
  { label: 'SUN', num: 22, active: true },
  { label: 'MON', num: 23, active: false },
  { label: 'TUE', num: 24, active: false },
];

export default function SchedulePlannerPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex h-[248px] sm:h-[264px] w-full select-none items-center justify-center overflow-hidden px-3 py-3 pointer-events-none">
      <motion.div
        initial={false}
        animate={{ y: isHovered ? -2 : 0, scale: isHovered ? 1.015 : 1 }}
        transition={motionTransitions.springSnappy}
        className="w-full max-w-[356px] overflow-hidden rounded-[18px] bg-white text-neutral-900 ring-1 ring-black/[0.08] dark:bg-surface dark:text-text-primary dark:ring-white/[0.09]"
        style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 22px 44px -26px rgba(0,0,0,0.32)' }}
      >
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-3 py-2 dark:border-[#222222]">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold tracking-tight leading-tight">November, 2026</p>
            <div className="mt-0.5 flex items-center gap-1.5 text-[8.5px]">
              <span className="text-neutral-500 dark:text-[#8E8E8E]">Week 48 · Nov 22 – 28</span>
              <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                <CloudCheck className="h-2.5 w-2.5" />
                Synced
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="flex items-center gap-0.5 rounded-md bg-neutral-100 p-0.5 text-[8.5px] font-medium dark:bg-surface-raised">
              <span className="px-1.5 py-0.5 text-neutral-500 dark:text-[#8E8E8E]">Day</span>
              <span className="rounded-[4px] bg-white px-1.5 py-0.5 text-neutral-900 shadow-2xs ring-1 ring-neutral-200/80 dark:bg-[#242424] dark:text-text-primary dark:ring-[#333333]">
                Week
              </span>
              <span className="px-1.5 py-0.5 text-neutral-500 dark:text-[#8E8E8E]">Month</span>
            </div>
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-teal-600 text-white shadow-xs">
              <Plus className="h-2.5 w-2.5" strokeWidth={2.5} />
            </span>
          </div>
        </div>

        {/* Split Calendar Grid + Agenda */}
        <div className="grid grid-cols-[1.52fr_1fr]">
          {/* Left: 3-Day Time Grid */}
          <div className="border-r border-neutral-200/80 dark:border-[#222222]">
            {/* Day Header */}
            <div className="grid grid-cols-3 border-b border-neutral-200/80 dark:border-[#222222]">
              {DAYS.map((d) => (
                <div
                  key={d.num}
                  className={`flex items-center gap-1 border-l border-neutral-200/80 px-2 py-1.5 text-[8.5px] first:border-l-0 dark:border-[#222222] ${
                    d.active ? 'bg-teal-50/75 dark:bg-teal-950/25' : ''
                  }`}
                >
                  <span
                    className={`font-medium tracking-wider ${
                      d.active ? 'text-teal-600 dark:text-teal-400' : 'text-neutral-400 dark:text-[#737373]'
                    }`}
                  >
                    {d.label}
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      d.active ? 'text-teal-700 dark:text-teal-300' : 'text-neutral-900 dark:text-text-primary'
                    }`}
                  >
                    {d.num}
                  </span>
                </div>
              ))}
            </div>

            {/* Hourly Canvas */}
            <div className="relative grid h-[148px] grid-cols-3">
              {/* Background hour hairlines */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-4">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div key={line} className="border-b border-neutral-100 dark:border-[#1B1B1B]" />
                ))}
              </div>

              {/* Sun 22 */}
              <div className="relative border-r border-neutral-200/70 bg-teal-50/25 p-1 dark:border-[#222222] dark:bg-teal-950/10">
                <div className="rounded-lg bg-gradient-to-b from-sky-200 to-sky-50 px-1.5 py-1 text-sky-950 ring-1 ring-inset ring-sky-300/60 dark:from-sky-400/30 dark:to-sky-400/10 dark:text-sky-50 dark:ring-sky-400/25">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[8.5px] font-semibold line-through opacity-75">Tree revn</span>
                    <span className="flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full bg-neutral-500/60 text-white dark:bg-white/25">
                      <Check className="h-1.5 w-1.5" strokeWidth={3} />
                    </span>
                  </div>
                  <p className="text-[7px] tabular-nums opacity-75">12:30 – 14:15</p>
                </div>

                <div className="mt-1.5 rounded-lg bg-gradient-to-b from-emerald-200 to-emerald-50 px-1.5 py-1.5 text-emerald-950 ring-1 ring-inset ring-emerald-300/60 dark:from-emerald-400/30 dark:to-emerald-400/10 dark:text-emerald-50 dark:ring-emerald-400/25">
                  <span className="block truncate text-[8.5px] font-semibold line-through opacity-75">Trees qns</span>
                  <p className="text-[7px] tabular-nums opacity-75">15:00 – 17:15</p>
                </div>

                <div className="mt-1.5 rounded-lg bg-gradient-to-b from-pink-200 to-pink-50 px-1.5 py-1 text-pink-950 ring-1 ring-inset ring-pink-300/60 dark:from-pink-400/30 dark:to-pink-400/10 dark:text-pink-50 dark:ring-pink-400/25">
                  <span className="block truncate text-[8.5px] font-semibold">Article</span>
                </div>
              </div>

              {/* Mon 23 */}
              <div className="relative border-r border-neutral-200/70 p-1 dark:border-[#222222]">
                <div className="mt-2 rounded-lg bg-gradient-to-b from-sky-200 to-sky-50 px-1.5 py-1.5 text-sky-950 ring-1 ring-inset ring-sky-300/60 dark:from-sky-400/30 dark:to-sky-400/10 dark:text-sky-50 dark:ring-sky-400/25">
                  <span className="block truncate text-[8.5px] font-semibold line-through opacity-75">Tree qns</span>
                  <p className="text-[7px] tabular-nums opacity-75">11:30 – 14:30</p>
                </div>

                <motion.div
                  initial={false}
                  animate={{ y: isHovered ? -6 : 0 }}
                  transition={motionTransitions.springSnappy}
                  className="mt-3 rounded-lg bg-gradient-to-b from-orange-200 to-orange-50 px-1.5 py-1.5 text-orange-950 ring-1 ring-inset ring-orange-300/60 shadow-2xs dark:from-orange-400/30 dark:to-orange-400/10 dark:text-orange-50 dark:ring-orange-400/25"
                >
                  <span className="block truncate text-[8.5px] font-semibold">Project</span>
                  <p className="text-[7px] tabular-nums opacity-75">18:00 – 19:45</p>
                </motion.div>
              </div>

              {/* Tue 24 */}
              <div className="relative p-1">
                <div className="mt-1 rounded-lg bg-gradient-to-b from-orange-200 to-orange-50 px-1.5 py-1 text-orange-950 ring-1 ring-inset ring-orange-300/60 dark:from-orange-400/30 dark:to-orange-400/10 dark:text-orange-50 dark:ring-orange-400/25">
                  <span className="block truncate text-[8.5px] font-semibold line-through opacity-75">Sys design</span>
                  <p className="text-[7px] tabular-nums opacity-75">11:15 – 13:15</p>
                </div>

                <motion.div
                  initial={false}
                  animate={{ y: isHovered ? 4 : 0 }}
                  transition={motionTransitions.springSnappy}
                  className="mt-2 rounded-lg bg-gradient-to-b from-sky-200 to-sky-50 px-1.5 py-2 text-sky-950 ring-1 ring-inset ring-sky-300/60 dark:from-sky-400/30 dark:to-sky-400/10 dark:text-sky-50 dark:ring-sky-400/25"
                >
                  <span className="block truncate text-[8.5px] font-semibold">DSA</span>
                  <p className="text-[7px] tabular-nums opacity-75">13:30 – 16:45</p>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Right: Agenda & Weekly Overview */}
          <div className="flex flex-col justify-between p-2">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between px-0.5">
                <span className="text-[9px] font-semibold tracking-tight">
                  Today <span className="font-normal text-neutral-400 dark:text-[#737373]">Nov 22</span>
                </span>
                <span className="text-[7.5px] text-neutral-400 dark:text-[#737373]">4 done</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 rounded-lg border border-neutral-200/90 bg-white px-1.5 py-1 dark:border-[#222222] dark:bg-surface-raised">
                  <GripVertical className="h-2.5 w-2.5 shrink-0 text-neutral-300 dark:text-text-subtle" />
                  <span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                    <Check className="h-2 w-2" strokeWidth={3} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[8.5px] font-medium text-neutral-400 line-through dark:text-[#737373]">
                      Tree revn
                    </p>
                    <p className="flex items-center gap-1 text-[7px] text-neutral-400 dark:text-[#737373]">
                      <span className="h-1 w-1 rounded-full bg-sky-500" />
                      12:30 – 14:15
                    </p>
                  </div>
                </div>

                <motion.div
                  initial={false}
                  animate={{ x: isHovered ? 2 : 0 }}
                  transition={motionTransitions.springSnappy}
                  className="flex items-center gap-1 rounded-lg border border-neutral-200/90 bg-white px-1.5 py-1 dark:border-[#222222] dark:bg-surface-raised"
                >
                  <GripVertical className="h-2.5 w-2.5 shrink-0 text-neutral-300 dark:text-text-subtle" />
                  <span className="h-3 w-3 shrink-0 rounded-full border border-neutral-300 dark:border-[#444444]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[8.5px] font-medium">Project</p>
                    <p className="flex items-center gap-1 text-[7px] text-neutral-500 dark:text-[#8E8E8E]">
                      <span className="h-1 w-1 rounded-full bg-orange-500" />
                      18:00 – 19:45
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Weekly Tasks Overview Card */}
            <div className="rounded-lg border border-neutral-200/90 bg-white p-2 dark:border-[#222222] dark:bg-surface-raised">
              <div className="flex items-center justify-between text-[7.5px] text-neutral-400 dark:text-[#737373]">
                <span>Tasks overview</span>
                <span className="tabular-nums">6/8</span>
              </div>
              <p className="mt-0.5 text-[9px] font-semibold tracking-tight">At a glance</p>
              <div className="mt-1.5 flex h-1.5 gap-[2px]">
                <span
                  className="h-full flex-[2] rounded-full bg-amber-400"
                  style={{ backgroundImage: STRIPES }}
                />
                <span
                  className="h-full flex-[6] rounded-full bg-emerald-500"
                  style={{ backgroundImage: STRIPES }}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
