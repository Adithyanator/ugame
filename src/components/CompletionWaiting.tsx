/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle, Users, Loader2 } from 'lucide-react';
import { Volunteer } from '../types';

interface CompletionWaitingProps {
  volunteer: Volunteer;
  joinedCount: number;
  totalCount: number;
}

export default function CompletionWaiting({
  volunteer,
  joinedCount,
  totalCount,
}: CompletionWaitingProps) {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center p-4 animate-fade-in" id="completion-waiting">
      {/* Decorative Top Accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#FF6321]" />

      <div className="max-w-md w-full mx-auto space-y-6">
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6 text-center relative overflow-hidden">
          
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-50 rounded-full -z-0 opacity-50" />

          {/* Celebratory Badge */}
          <div className="space-y-3 relative z-10">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle className="w-10 h-10 animate-bounce" />
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 font-bold text-xs rounded-full uppercase tracking-wider">
              Perfect 9 / 9 Score!
            </span>
            <h2 className="text-2xl font-black text-[#1E3A8A]">
              Congratulations, {volunteer.name}!
            </h2>
            <p className="text-sm text-slate-500 max-w-xs mx-auto">
              You've successfully connected with 9 different volunteers and filled your entire icebreaker board grid!
            </p>
          </div>

          {/* Grid summary tracker */}
          <div className="bg-[#F1F5F9] p-4 rounded-2xl border border-slate-200 text-center relative z-10 space-y-2">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Completed Connections</div>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {Object.values(volunteer.completedCells).map((cell: any, idx: number) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg border border-emerald-100"
                >
                  {cell.foundName.split(' ')[0]} ({cell.foundCentre})
                </span>
              ))}
            </div>
          </div>

          {/* Lobby Sync Count */}
          <div className="bg-[#F1F5F9] p-4 rounded-2xl border border-slate-200 flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-3 text-left">
              <div className="p-2.5 bg-[#1E3A8A] text-white rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">Event Tracker</div>
                <div className="text-xs text-slate-500">Volunteers in lobby</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-[#1E3A8A] font-mono">
                {joinedCount} <span className="text-xs text-slate-400 font-normal">/ {totalCount}</span>
              </div>
            </div>
          </div>

          {/* Team Reveal Waiter */}
          <div className="pt-4 border-t border-slate-100 flex flex-col items-center space-y-3 relative z-10">
            <Loader2 className="w-8 h-8 text-[#FF6321] animate-spin" />
            <p className="text-sm font-bold text-slate-600 animate-pulse">
              Waiting for the Moderator to Reveal Team Colors…
            </p>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              When the Moderator triggers the reveal, your assigned group color and group location will show here! Keep interacting with other volunteers in the room.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
