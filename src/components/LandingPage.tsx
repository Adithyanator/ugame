/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Users, ShieldAlert } from 'lucide-react';

interface LandingPageProps {
  onJoinAsVolunteer: () => void;
  onEnterModerator: () => void;
  joinedCount: number;
  totalCount: number;
}

export default function LandingPage({
  onJoinAsVolunteer,
  onEnterModerator,
  joinedCount,
  totalCount,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col items-center justify-center p-4 animate-fade-in" id="landing-page">
      {/* Decorative Top Accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#FF6321]" />

      <div className="max-w-md w-full text-center space-y-8">
        {/* Brand Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FF6321] text-white shadow-md font-bold text-lg">
            U&I
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1E3A8A]">
            Volunteer Icebreaker Game
          </h1>
          <p className="text-slate-500 max-w-xs mx-auto text-sm">
            Connect, discover, and build teams with 70+ volunteers in an interactive 3×3 puzzle grid.
          </p>
        </div>

        {/* Action Options */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
          <button
            id="btn-join-volunteer"
            onClick={onJoinAsVolunteer}
            className="w-full flex items-center justify-between p-4 bg-[#FF6321] hover:bg-[#e55315] text-white rounded-2xl font-bold transition-all shadow-md"
          >
            <div className="flex items-center space-x-3 text-left">
              <div className="p-2 bg-white/20 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-base font-bold">Join Icebreaker</div>
                <div className="text-xs text-orange-100 font-normal">Enter with your name & centre</div>
              </div>
            </div>
            <span className="text-lg">→</span>
          </button>

          <button
            id="btn-enter-moderator"
            onClick={onEnterModerator}
            className="w-full flex items-center justify-between p-4 bg-[#0F172A] hover:bg-slate-800 text-white rounded-2xl font-bold transition-all shadow-md"
          >
            <div className="flex items-center space-x-3 text-left">
              <div className="p-2 bg-slate-800 rounded-lg">
                <ShieldAlert className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <div className="text-base font-bold">Moderator Portal</div>
                <div className="text-xs text-slate-400 font-normal">Control game, view progress</div>
              </div>
            </div>
            <span className="text-lg">→</span>
          </button>
        </div>

        {/* Live Counters */}
        <div className="flex justify-center items-center space-x-3 bg-white px-5 py-2.5 rounded-full border border-slate-200 shadow-sm inline-block">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <p className="text-xs font-semibold text-slate-600 font-mono">
            Joined: <span className="text-[#FF6321] font-bold">{joinedCount}</span> / <span className="text-slate-400">{totalCount}</span>
          </p>
        </div>

        {/* Footer info */}
        <div className="text-[11px] text-slate-400">
          U&I Volunteer Icebreaker Platform • 2026 Live Session Edition
        </div>
      </div>
    </div>
  );
}
