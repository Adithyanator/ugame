/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Check, HelpCircle, X, AlertCircle, Info } from 'lucide-react';
import { Centre, CENTRES, Volunteer } from '../types';

interface GameBoardProps {
  volunteer: Volunteer;
  onCellSubmit: (row: number, col: number, foundName: string, foundCentre: Centre, foundCode: string) => Promise<{ success: boolean; error?: string }>;
  onRefresh: () => void;
}

export default function GameBoard({ volunteer, onCellSubmit, onRefresh }: GameBoardProps) {
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number; letter: string } | null>(null);
  
  // Form values
  const [foundName, setFoundName] = useState('');
  const [foundCentre, setFoundCentre] = useState<Centre | ''>('');
  const [foundCode, setFoundCode] = useState('');
  
  // UI States
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCellClick = (r: number, c: number, letter: string) => {
    const cellKey = `${r},${c}`;
    const cellData = volunteer.completedCells[cellKey];
    
    setSubmitError(null);
    setSuccessMessage(null);
    
    if (cellData) {
      // Cell is already completed, show what's found
      setSelectedCell({ row: r, col: c, letter });
      setFoundName(cellData.foundName);
      setFoundCentre(cellData.foundCentre);
      setFoundCode(cellData.foundCode);
    } else {
      // Cell is empty, open blank form
      setSelectedCell({ row: r, col: c, letter });
      setFoundName('');
      setFoundCentre('');
      setFoundCode('');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell) return;
    
    setSubmitError(null);
    setSuccessMessage(null);

    if (!foundName.trim() || !foundCentre || !foundCode.trim()) {
      setSubmitError('Please fill all fields.');
      return;
    }

    if (!/^\d{3}$/.test(foundCode.trim())) {
      setSubmitError('The volunteer code must be exactly a 3-digit number (e.g. 111).');
      return;
    }

    setSubmitLoading(true);
    try {
      const res = await onCellSubmit(
        selectedCell.row,
        selectedCell.col,
        foundName,
        foundCentre as Centre,
        foundCode
      );

      if (res.success) {
        setSuccessMessage('Cell successfully completed!');
        setTimeout(() => {
          setSelectedCell(null);
          setSuccessMessage(null);
        }, 1200);
      } else {
        setSubmitError(res.error || 'Validation failed. Check your input details.');
      }
    } catch (err) {
      setSubmitError('An unexpected network error occurred.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const progress = volunteer.progress;
  const isCellCompleted = (r: number, c: number) => {
    const key = `${r},${c}`;
    return !!volunteer.completedCells[key];
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col p-4 animate-fade-in" id="game-board">
      {/* Decorative Top Accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#FF6321]" />

      <div className="max-w-md w-full mx-auto flex-grow flex flex-col justify-center space-y-6 pt-6">
        
        {/* Top Header Card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 flex justify-between items-center">
          <div className="text-left space-y-0.5">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Playing Icebreaker</div>
            <h1 className="text-xl font-bold text-[#1E3A8A]">{volunteer.name}</h1>
            <p className="text-xs text-slate-500 font-mono">Code: {volunteer.code} • Centre: {volunteer.centre}</p>
          </div>
          <div className="text-right">
            <span className="inline-flex flex-col items-center justify-center bg-orange-50 text-[#FF6321] rounded-2xl w-14 h-14 border border-orange-100 shadow-sm">
              <span className="text-lg font-black leading-none">{progress}</span>
              <span className="text-[10px] font-bold text-orange-400">/ 9</span>
            </span>
          </div>
        </div>

        {/* Informational Hint */}
        <div className="bg-sky-50 text-sky-800 p-4 rounded-2xl flex items-start space-x-3 text-xs leading-relaxed border border-sky-100">
          <Info className="w-4 h-4 text-sky-600 mt-0.5 flex-shrink-0" />
          <p>
            Find other volunteers in the room. Ask for their <strong>Name</strong>, <strong>Centre</strong>, and <strong>3-Digit Code</strong> to fill cells starting with their first letter! Complete all 9 cells to unlock your team color.
          </p>
        </div>

        {/* 3x3 Icebreaker Grid Game Board */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          <div className="grid grid-cols-3 gap-3.5" id="icebreaker-grid">
            {volunteer.board?.map((row, rIdx) =>
              row.map((letter, cIdx) => {
                const completed = isCellCompleted(rIdx, cIdx);
                const cellKey = `${rIdx},${cIdx}`;
                const cellDetails = volunteer.completedCells[cellKey];

                return (
                  <button
                    key={cellKey}
                    id={`grid-cell-${rIdx}-${cIdx}`}
                    onClick={() => handleCellClick(rIdx, cIdx, letter)}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center border-2 transition-all p-2 relative active:scale-95 ${
                      completed
                        ? 'bg-green-500/20 border-green-500 text-green-600 shadow-[0_0_15px_rgba(34,197,94,0.3)]'
                        : 'bg-[#F1F5F9] border-slate-200 hover:border-[#FF6321] hover:bg-orange-50/30 text-slate-700'
                    }`}
                  >
                    {completed ? (
                      <>
                        <span className="text-2xl font-black text-green-700">{letter}</span>
                        <div className="absolute top-1.5 right-1.5 bg-green-500 text-white p-0.5 rounded-full shadow-sm">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                        <span className="text-[10px] font-bold truncate max-w-full mt-1 font-sans text-green-800">
                          {cellDetails?.foundName.split(' ')[0]}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl font-black font-mono tracking-tight text-slate-800">{letter}</span>
                        <span className="text-[10px] font-semibold text-slate-400 mt-1 uppercase tracking-wider flex items-center gap-0.5">
                          Tap <HelpCircle className="w-2.5 h-2.5 inline" />
                        </span>
                      </>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-6 space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-500">
              <span>Overall Progress</span>
              <span>{Math.round((progress / 9) * 100)}% Completed</span>
            </div>
            <div className="w-full bg-[#F1F5F9] h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-[#FF6321] h-full rounded-full transition-all duration-500"
                style={{ width: `${(progress / 9) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[11px] text-slate-400">
          U&I Volunteer Icebreaker • Do not refresh or re-submit unless required.
        </p>

      </div>

      {/* CELL DETAIL ENTRY MODAL */}
      {selectedCell && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50 animate-fade-in" id="cell-modal">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-sm border border-slate-200 overflow-hidden transform transition-all animate-slide-up">
            
            {/* Modal Header */}
            <div className="px-6 py-5 bg-[#0F172A] text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">
                  Grid Letter: {selectedCell.letter}
                </h3>
                <p className="text-xs text-slate-300">
                  {isCellCompleted(selectedCell.row, selectedCell.col)
                    ? 'Completed Volunteer Record Details'
                    : 'Find and submit matching volunteer details'
                  }
                </p>
              </div>
              <button
                id="btn-close-modal"
                onClick={() => setSelectedCell(null)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
              
              {submitError && (
                <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl flex items-start space-x-2 border border-red-100" id="modal-error">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="font-medium leading-normal">{submitError}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-4 bg-emerald-50 text-emerald-700 text-sm rounded-2xl flex items-start space-x-2 border border-emerald-100" id="modal-success">
                  <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="font-medium leading-normal">{successMessage}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Found Name */}
                <div className="space-y-1.5">
                  <label htmlFor="found-name-input" className="text-xs font-semibold text-slate-500 uppercase">
                    Volunteer Name (Starting with {selectedCell.letter})
                  </label>
                  <input
                    id="found-name-input"
                    type="text"
                    required
                    disabled={isCellCompleted(selectedCell.row, selectedCell.col) || submitLoading}
                    value={foundName}
                    onChange={(e) => setFoundName(e.target.value)}
                    placeholder="Enter volunteer name"
                    className="block w-full px-4 py-3 bg-[#F1F5F9] border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6321] focus:border-[#FF6321] text-sm font-medium transition-all"
                  />
                </div>

                {/* Found Centre */}
                <div className="space-y-1.5">
                  <label htmlFor="found-centre-select" className="text-xs font-semibold text-slate-500 uppercase">
                    Centre
                  </label>
                  <select
                    id="found-centre-select"
                    required
                    disabled={isCellCompleted(selectedCell.row, selectedCell.col) || submitLoading}
                    value={foundCentre}
                    onChange={(e) => setFoundCentre(e.target.value as Centre)}
                    className="block w-full px-4 py-3 bg-[#F1F5F9] border border-slate-200 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6321] focus:border-[#FF6321] text-sm font-medium transition-all"
                  >
                    <option value="">Select centre</option>
                    {CENTRES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Found Code */}
                <div className="space-y-1.5">
                  <label htmlFor="found-code-input" className="text-xs font-semibold text-slate-500 uppercase">
                    Unique 3-Digit Code
                  </label>
                  <input
                    id="found-code-input"
                    type="text"
                    pattern="\d*"
                    maxLength={3}
                    required
                    disabled={isCellCompleted(selectedCell.row, selectedCell.col) || submitLoading}
                    value={foundCode}
                    onChange={(e) => setFoundCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="E.g. 111"
                    className="block w-full px-4 py-3 bg-[#F1F5F9] border border-slate-200 rounded-2xl text-slate-800 font-mono tracking-widest placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6321] focus:border-[#FF6321] text-sm font-bold transition-all"
                  />
                </div>
              </div>

              {/* Form Buttons */}
              {!isCellCompleted(selectedCell.row, selectedCell.col) ? (
                <div className="flex space-x-3 pt-3">
                  <button
                    id="btn-cancel-cell-submit"
                    type="button"
                    onClick={() => setSelectedCell(null)}
                    disabled={submitLoading}
                    className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-2xl font-bold transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-confirm-cell-submit"
                    type="submit"
                    disabled={submitLoading}
                    className="flex-1 py-3 bg-[#FF6321] text-white rounded-2xl font-bold hover:bg-[#e55315] transition-all text-sm shadow-md"
                  >
                    {submitLoading ? 'Validating...' : 'Claim Cell'}
                  </button>
                </div>
              ) : (
                <div className="pt-3">
                  <button
                    id="btn-close-completed-cell"
                    type="button"
                    onClick={() => setSelectedCell(null)}
                    className="w-full py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold transition-all text-sm"
                  >
                    Close Verification
                  </button>
                </div>
              )}

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
