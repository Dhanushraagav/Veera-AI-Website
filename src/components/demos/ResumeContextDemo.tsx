import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, FileText } from 'lucide-react';
import { useVisibilityPause } from '../../hooks/useVisibilityPause';

const SAMPLE_PROFILES = [
  {
    name: 'Aarav Sharma',
    file: 'Aarav_Sharma_Resume.pdf',
    role: 'Backend Engineer',
    company: 'CloudScale Systems',
    skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'System Design'],
    project: 'Event Ingestion Pipeline — Reduced queue tail latency across partitioned workers.',
  },
  {
    name: 'Meera Nair',
    file: 'Meera_Nair_CV.pdf',
    role: 'Full-Stack Engineer',
    company: 'Northstar Labs',
    skills: ['React', 'Python', 'FastAPI', 'SQL', 'WebSockets', 'AWS'],
    project: 'Realtime Analytics Studio — Streaming telemetry interface and REST API.',
  },
];

export const ResumeContextDemo: React.FC = () => {
  const { ref, isActive, prefersReducedMotion } = useVisibilityPause();
  const [profileIdx, setProfileIdx] = useState(0);
  const [visibleTagCount, setVisibleTagCount] = useState(() => (prefersReducedMotion ? 10 : 0));

  const profile = SAMPLE_PROFILES[profileIdx];

  useEffect(() => {
    if (prefersReducedMotion || !isActive) return;

    let step = 0;
    const startTimer = setTimeout(() => {
      setVisibleTagCount(0);
    }, 0);
    const interval = setInterval(() => {
      step++;
      setVisibleTagCount(step);
      if (step >= profile.skills.length) {
        clearInterval(interval);
      }
    }, 95);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
    };
  }, [profileIdx, profile.skills.length, prefersReducedMotion, isActive]);

  return (
    <div ref={ref} className="rounded-xl bg-[#101010] border border-[#2B2B2B] p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#242424]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#FAFAFA]">
          <FileText className="w-3.5 h-3.5 text-[#E5E5E5]" />
          <span>{profile.file}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setVisibleTagCount(0);
            setProfileIdx((i) => (i + 1) % SAMPLE_PROFILES.length);
          }}
          className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#1A1A1A] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
        >
          Switch Sample Profile
        </button>
      </div>

      {/* Subtle 3D Vector Document + Connection Link to Target Role */}
      <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-center">
        <div className="sm:col-span-5 relative rounded-lg bg-[#090909] border border-[#282828] p-3 space-y-1.5 overflow-hidden">
          {!prefersReducedMotion && isActive && (
            <motion.div
              key={profileIdx}
              initial={{ y: -8 }}
              animate={{ y: 54 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E5E5E5] to-transparent pointer-events-none"
            />
          )}
          <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#737373]">
            Fictional Sample Resume
          </div>
          <div className="text-xs font-semibold text-[#FAFAFA]">{profile.name}</div>
          <div className="space-y-1 pt-0.5" aria-hidden="true">
            <div className="h-1 w-4/5 rounded bg-[#222222]" />
            <div className="h-1 w-3/5 rounded bg-[#1C1C1C]" />
          </div>
        </div>

        {/* SVG Connection Bridge */}
        <div className="hidden sm:flex sm:col-span-1 items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 28 16" className="w-7 h-4 text-[#737373]">
            <path
              d="M2 8 H26"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <circle cx="24" cy="8" r="2" fill="#E5E5E5" />
          </svg>
        </div>

        <div className="sm:col-span-5 rounded-lg bg-[#090909] border border-[#282828] p-3 space-y-1.5">
          <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#737373]">
            Target Session Role
          </div>
          <div className="text-xs font-semibold text-[#FAFAFA] flex items-center gap-1.5">
            <Briefcase className="w-3 h-3 text-[#A3A3A3]" />
            <span>{profile.role}</span>
          </div>
          <div className="text-[11px] text-[#A3A3A3]">{profile.company}</div>
        </div>
      </div>

      {/* Sequential Monochrome Skill Tags */}
      <div className="rounded-lg bg-[#090909] border border-[#242424] p-3 space-y-2.5">
        <div className="flex flex-wrap gap-1.5 min-h-[26px]">
          {profile.skills.map((skill, idx) => {
            const revealed = prefersReducedMotion || idx < visibleTagCount;
            return (
              <motion.span
                key={`${profile.name}-${skill}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0.12, y: 4 }}
                transition={{ duration: 0.22 }}
                className="px-2 py-0.5 rounded-md bg-[#1C1C1C] border border-[#333333] text-[10.5px] font-mono text-[#E5E5E5]"
              >
                {skill}
              </motion.span>
            );
          })}
        </div>
        <p className="text-[11px] text-[#A3A3A3] pt-1.5 border-t border-[#1C1C1C] leading-relaxed">
          <span className="text-[#FAFAFA] font-medium">Grounded Project:</span> {profile.project}
        </p>
      </div>
    </div>
  );
};
