/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, ArrowRight, MapPin, User, AlertTriangle } from 'lucide-react';
import { CENTRES, Centre, Volunteer } from '../types';

interface VolunteerLoginProps {
  onBack: () => void;
  onLoginSuccess: (volunteer: Volunteer) => void;
}

export default function VolunteerLogin({ onBack, onLoginSuccess }: VolunteerLoginProps) {
  const [name, setName] = useState('');
  const [centre, setCentre] = useState<Centre | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States for handling duplicates
  const [duplicateMatches, setDuplicateMatches] = useState<any[] | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!centre) {
      setError('Please select your centre.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, centre }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed. Please try again.');
        setLoading(false);
        return;
      }

      if (data.multipleMatches) {
        setDuplicateMatches(data.options);
      } else if (data.volunteer) {
        onLoginSuccess(data.volunteer);
      }
    } catch (err) {
      setError('Unable to connect to server. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDuplicate = async (id: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/login/select', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Selection failed.');
        setLoading(false);
        return;
      }

      if (data.volunteer) {
        onLoginSuccess(data.volunteer);
      }
    } catch (err) {
      setError('Connection error while selecting volunteer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center p-4 animate-fade-in" id="volunteer-login">
      {/* Absolute Top Left Back button */}
      <div className="absolute top-4 left-4">
        <button
          id="btn-login-back"
          onClick={onBack}
          className="flex items-center space-x-1 text-slate-500 hover:text-slate-800 text-sm font-medium py-2 px-3 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="max-w-md w-full mx-auto">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
          
          {/* Duplicate selection view */}
          {duplicateMatches ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 mb-3">
                  <User className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-[#1E3A8A]">Multiple Matches Found</h2>
                <p className="text-sm text-slate-500 mt-1">
                  We found multiple volunteers named "{name}" at {centre}. Please select yours:
                </p>
              </div>

              <div className="space-y-3">
                {duplicateMatches.map((opt) => (
                  <button
                    key={opt.id}
                    id={`btn-select-duplicate-${opt.id}`}
                    onClick={() => handleSelectDuplicate(opt.id)}
                    className="w-full flex items-center justify-between p-4 bg-[#F1F5F9] hover:bg-orange-50 hover:border-[#FF6321] border border-slate-200 rounded-2xl text-left transition-all group"
                  >
                    <div>
                      <div className="font-bold text-slate-800 group-hover:text-[#FF6321]">{opt.name}</div>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">Code: {opt.codeMasked} • Centre: {opt.centre}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF6321] group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>

              <button
                id="btn-cancel-duplicate"
                onClick={() => setDuplicateMatches(null)}
                className="w-full py-3 text-sm text-slate-500 hover:text-slate-800 font-medium text-center"
              >
                Go back to login form
              </button>
            </div>
          ) : (
            /* Main Login Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-2xl font-bold text-[#1E3A8A]">Volunteer Login</h2>
                <p className="text-sm text-slate-500">
                  Please enter your details to access the event.
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl flex items-start space-x-2 border border-red-100" id="login-error">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="font-medium leading-normal">{error}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Name field */}
                <div className="space-y-1.5">
                  <label htmlFor="volunteer-name-input" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="volunteer-name-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter registered name"
                      className="block w-full pl-11 pr-4 py-3 bg-[#F1F5F9] border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6321] focus:border-[#FF6321] text-sm font-medium transition-all"
                    />
                  </div>
                </div>

                {/* Centre select field */}
                <div className="space-y-1.5">
                  <label htmlFor="volunteer-centre-select" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Centre
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-slate-400" />
                    </div>
                    <select
                      id="volunteer-centre-select"
                      required
                      value={centre}
                      onChange={(e) => setCentre(e.target.value as Centre)}
                      className="block w-full pl-11 pr-4 py-3 bg-[#F1F5F9] border border-slate-200 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6321] focus:border-[#FF6321] text-sm font-medium transition-all appearance-none"
                    >
                      <option value="">Select your centre</option>
                      {CENTRES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {/* Select Arrow */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <button
                id="btn-login-submit"
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-3.5 bg-[#FF6321] text-white rounded-2xl font-bold hover:bg-[#e55315] shadow-md transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>Logging in...</span>
                ) : (
                  <>
                    <span>Enter Lobby</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
