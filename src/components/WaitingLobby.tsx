/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LogOut, Users, Loader2 } from 'lucide-react';
import { Volunteer } from '../types';

interface WaitingLobbyProps {
  volunteer: Volunteer;
  joinedCount: number;
  totalCount: number;
  onLogout: () => void;
}

export default function WaitingLobby({
  volunteer,
  joinedCount,
  totalCount,
  onLogout,
}: WaitingLobbyProps) {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center p-4 animate-fade-in" id="waiting-lobby">
      {/* Decorative Top Accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#FF6321]" />

      <div className="max-w-md w-full mx-auto space-y-6">
        
        {/* Welcome Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6 text-center relative overflow-hidden">
          {/* Subtle logo background */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-slate-50 rounded-full -z-0 opacity-50" />

          <div className="space-y-2 relative z-10">
            <span className="px-3 py-1 bg-orange-50 text-[#FF6321] font-bold text-xs rounded-full uppercase tracking-wider">
              Lobby Joined
            </span>
            <h2 className="text-2xl font-black text-[#1E3A8A]">
              Welcome, {volunteer.name}
            </h2>
          </div>

          {/* Volunteer Details Grid */}
          <div className="grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-[#F1F5F9] p-4 rounded-2xl border border-slate-200 text-center">
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Centre</div>
              <div className="text-lg font-bold text-slate-800 mt-1 font-sans">{volunteer.centre}</div>
            </div>
            <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100 text-center">
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Your Code</div>
              <div className="text-2xl font-black text-[#FF6321] mt-1 font-mono">{volunteer.code}</div>
            </div>
          </div>

          {/* Live Progress Count */}
          <div className="bg-[#F1F5F9] p-4 rounded-2xl border border-slate-200 flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-3 text-left">
              <div className="p-2.5 bg-[#1E3A8A] text-white rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">Lobby Attendance</div>
                <div className="text-xs text-slate-500">Live active volunteers</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-[#1E3A8A] font-mono">
                {joinedCount} <span className="text-xs text-slate-400 font-normal">/ {totalCount}</span>
              </div>
            </div>
          </div>

          {/* Pulsing Waiting State */}
          <div className="pt-4 border-t border-slate-100 flex flex-col items-center space-y-3 relative z-10">
            <Loader2 className="w-8 h-8 text-[#FF6321] animate-spin" />
            <p className="text-sm font-semibold text-slate-600 animate-pulse">
              Waiting for the moderator to start the game…
            </p>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Once started, your 3×3 game board will load automatically. Stay on this screen!
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <div className="text-center">
          <button
            id="btn-lobby-logout"
            onClick={onLogout}
            className="inline-flex items-center space-x-2 text-slate-400 hover:text-red-500 text-xs font-semibold py-2 px-4 rounded-xl hover:bg-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Not you? Sign Out</span>
          </button>
        </div>

      </div>
    </div>
  );
}
