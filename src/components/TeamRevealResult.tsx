/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PartyPopper, ArrowRight, MapPin } from 'lucide-react';
import { Volunteer } from '../types';

interface TeamRevealResultProps {
  volunteer: Volunteer;
}

export default function TeamRevealResult({ volunteer }: TeamRevealResultProps) {
  const color = volunteer.teamColor || 'White';

  // Mapping team colors to custom styling configurations
  const themeMap: { [key: string]: { gradient: string; shadow: string; text: string; bgBadge: string; badgeText: string; accentBorder: string } } = {
    Red: {
      gradient: 'from-red-500 to-rose-600',
      shadow: 'shadow-red-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-red-400'
    },
    Blue: {
      gradient: 'from-sky-500 to-blue-600',
      shadow: 'shadow-blue-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-blue-400'
    },
    Green: {
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-emerald-400'
    },
    Yellow: {
      gradient: 'from-yellow-400 to-amber-400',
      shadow: 'shadow-yellow-100',
      text: 'text-slate-900',
      bgBadge: 'bg-black/10',
      badgeText: 'text-slate-950',
      accentBorder: 'border-yellow-300'
    },
    Purple: {
      gradient: 'from-purple-500 to-indigo-600',
      shadow: 'shadow-purple-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-purple-400'
    },
    Orange: {
      gradient: 'from-orange-500 to-amber-500',
      shadow: 'shadow-orange-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-orange-400'
    },
    Pink: {
      gradient: 'from-pink-500 to-rose-500',
      shadow: 'shadow-pink-200',
      text: 'text-white',
      bgBadge: 'bg-white/20',
      badgeText: 'text-white',
      accentBorder: 'border-pink-400'
    },
    White: {
      gradient: 'from-slate-100 to-white',
      shadow: 'shadow-slate-200',
      text: 'text-slate-800',
      bgBadge: 'bg-slate-200',
      badgeText: 'text-slate-700',
      accentBorder: 'border-slate-300'
    }
  };

  const theme = themeMap[color] || themeMap.White;

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center p-4 animate-fade-in" id="team-reveal-result">
      {/* Absolute top multi-color banner */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 via-blue-500 to-purple-600" />

      <div className="max-w-md w-full mx-auto space-y-6">
        
        {/* Confetti Animation Effect Overlay */}
        <div className="relative overflow-visible">
          
          {/* Confetti elements */}
          <div className="absolute -top-12 left-10 w-4 h-4 bg-red-400 rounded-full animate-bounce delay-100" />
          <div className="absolute -top-6 right-12 w-3 h-3 bg-blue-400 rotate-45 animate-bounce delay-300" />
          <div className="absolute -top-16 right-32 w-4 h-2 bg-yellow-400 rounded animate-bounce delay-500" />
          <div className="absolute -top-4 left-36 w-3 h-3 bg-purple-400 rotate-12 animate-bounce delay-200" />

          {/* Color Card */}
          <div className={`rounded-3xl p-8 text-center space-y-8 shadow-2xl transition-all duration-700 transform hover:scale-102 bg-gradient-to-br ${theme.gradient} ${theme.shadow} ${theme.text}`}>
            
            <div className="space-y-3">
              <div className={`w-20 h-20 rounded-2xl ${theme.bgBadge} flex items-center justify-center mx-auto shadow-inner`}>
                <PartyPopper className={`w-12 h-12 ${theme.badgeText}`} />
              </div>
              <h2 className="text-3xl font-black tracking-tight">
                CONGRATULATIONS!
              </h2>
              <p className="text-xs uppercase tracking-widest font-black opacity-80">
                You have been assigned
              </p>
            </div>

            {/* Giant Team Label */}
            <div className="py-8 px-4 bg-white/10 backdrop-blur rounded-3xl border border-white/10 shadow-sm inline-block w-full">
              <div className="text-sm font-semibold tracking-wide opacity-90 uppercase">
                YOUR ASSIGNED GROUP
              </div>
              <div className="text-5xl font-extrabold tracking-black font-sans uppercase mt-2 select-none filter drop-shadow-sm">
                {color} Team
              </div>
            </div>

            {/* Next Step Instructions */}
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-2 text-sm font-bold">
                <MapPin className="w-5 h-5 flex-shrink-0" />
                <span>Move to the {color.toUpperCase()} station group area!</span>
              </div>
              
              <p className="text-xs leading-relaxed opacity-85 max-w-xs mx-auto">
                Introduce yourself to your fellow team mates, share your 3-digit code, and wait for instructions from the coordinator to start the next session.
              </p>
            </div>

          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-slate-400 font-medium">
          U&I Volunteer Icebreaker Platform • Assigned to {volunteer.name} ({volunteer.centre})
        </p>

      </div>
    </div>
  );
}
