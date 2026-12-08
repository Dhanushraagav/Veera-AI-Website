import React, { useState } from 'react';
import { Briefcase, FileText, Layers } from 'lucide-react';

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
    project: 'Realtime Analytics Studio — Streaming telemetry UI and REST API service.',
  },
];

export const ResumeContextDemo: React.FC = () => {
  const [profileIdx, setProfileIdx] = useState(0);
  const profile = SAMPLE_PROFILES[profileIdx];

  return (
    <div className="rounded-xl bg-[#121212] border border-[#2B2B2B] p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#262626]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#FAFAFA]">
          <FileText className="w-3.5 h-3.5 text-[#E5E5E5]" />
          <span>{profile.file}</span>
        </div>

        <button
          type="button"
          onClick={() => setProfileIdx((i) => (i + 1) % SAMPLE_PROFILES.length)}
          className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-[#1C1C1C] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
        >
          Switch Sample
        </button>
      </div>

      {/* Candidate + Job Context Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] p-3 space-y-1">
          <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#737373]">
            Parsed Candidate (Sample)
          </div>
          <div className="text-xs font-semibold text-[#FAFAFA]">{profile.name}</div>
          <div className="text-[11px] text-[#A3A3A3] flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-[#737373]" />
            <span>{profile.skills.length} verified skills</span>
          </div>
        </div>

        <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] p-3 space-y-1">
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

      {/* Monochrome Skill Tags */}
      <div className="rounded-lg bg-[#0C0C0C] border border-[#242424] p-3 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {profile.skills.map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-md bg-[#1C1C1C] border border-[#333333] text-[10.5px] font-mono text-[#E5E5E5]"
            >
              {skill}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-[#A3A3A3] pt-1 border-t border-[#1E1E1E] leading-relaxed">
          <span className="text-[#FAFAFA] font-medium">Grounded Project:</span> {profile.project}
        </p>
      </div>
    </div>
  );
};
