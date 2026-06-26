/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Settings, Users, Play, Pause, RotateCcw, 
  Eye, Trash2, Plus, Edit, RefreshCw, FileText, CheckCircle2, 
  AlertTriangle, Check, X, Search, Filter, Server, Database,
  Activity, ArrowDownToLine, Lock, Unlock, BarChart3
} from 'lucide-react';
import { Centre, CENTRES, EventState, Volunteer, SystemHealthReport } from '../types';

interface AdminDashboardProps {
  onBackToLanding: () => void;
}

export default function AdminDashboard({ onBackToLanding }: AdminDashboardProps) {
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Tab control
  const [activeTab, setActiveTab] = useState<'overview' | 'volunteers' | 'controls' | 'progress' | 'health'>('overview');

  // Stats and state fetched from API
  const [stats, setStats] = useState<{
    total: number;
    joined: number;
    playing: number;
    completed: number;
    waitingReveal: number;
    teamColorsCount: number;
    eventState: EventState;
  } | null>(null);

  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [centreFilter, setCentreFilter] = useState<Centre | ''>('');

  // Health check report state
  const [healthReport, setHealthReport] = useState<SystemHealthReport | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState<Volunteer | null>(null);

  // Add/Edit Volunteer fields
  const [volName, setVolName] = useState('');
  const [volCentre, setVolCentre] = useState<Centre | ''>('');
  const [volCode, setVolCode] = useState('');

  // General feedback status
  const [actionStatus, setActionStatus] = useState<{ message: string; isError: boolean } | null>(null);

  // Auto-login if password stored in localStorage
  useEffect(() => {
    const savedPassword = localStorage.getItem('ui_admin_password');
    if (savedPassword === 'ui-icebreaker-2026') {
      setPassword(savedPassword);
      setIsAuthorized(true);
    }
  }, []);

  // Poll overview and volunteers list if authorized
  useEffect(() => {
    if (!isAuthorized) return;

    fetchData();
    const interval = setInterval(fetchData, 3000); // Polling every 3 seconds for live dashboard updates
    return () => clearInterval(interval);
  }, [isAuthorized, searchTerm, centreFilter]);

  const fetchData = async () => {
    try {
      // 1. Fetch overview statistics
      const statsRes = await fetch('/api/admin/overview', {
        headers: { 'x-admin-password': password }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 2. Fetch volunteers list
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (centreFilter) queryParams.append('centre', centreFilter);

      const volRes = await fetch(`/api/admin/volunteers?${queryParams.toString()}`, {
        headers: { 'x-admin-password': password }
      });
      if (volRes.ok) {
        const volData = await volRes.json();
        setVolunteers(volData.volunteers);
      }
    } catch (err) {
      console.error('Error polling dashboard data', err);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (password === 'ui-icebreaker-2026') {
      setIsAuthorized(true);
      localStorage.setItem('ui_admin_password', password);
    } else {
      setAuthError('Incorrect administrator password. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    localStorage.removeItem('ui_admin_password');
    setPassword('');
  };

  const showFeedback = (message: string, isError = false) => {
    setActionStatus({ message, isError });
    setTimeout(() => setActionStatus(null), 4000);
  };

  // ==================== CONTROLS ACTIONS ====================

  const updateEventStatus = async (status: 'NOT_STARTED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED') => {
    try {
      const res = await fetch('/api/admin/controls/event-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showFeedback(`Event status updated to: ${status}`);
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to update event status', true);
      }
    } catch (err) {
      showFeedback('Network error while updating event status', true);
    }
  };

  const toggleColorReveal = async (reveal: boolean) => {
    try {
      const res = await fetch('/api/admin/controls/reveal-colors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password
        },
        body: JSON.stringify({ colorReveal: reveal })
      });
      if (res.ok) {
        showFeedback(reveal ? 'Assigned team colors are now REVEALED to volunteers!' : 'Assigned colors are now hidden.');
        fetchData();
      } else {
        showFeedback('Failed to toggle reveal state', true);
      }
    } catch (err) {
      showFeedback('Network error', true);
    }
  };

  const triggerResetEvent = async () => {
    if (!window.confirm('WARNING: This will clear all volunteer grid submissions, progress scores, and team color assignments. Joined status and codes will be kept. Are you sure?')) {
      return;
    }
    try {
      const res = await fetch('/api/admin/controls/reset-event', {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback('All volunteer game progress and colors have been reset!');
        setHealthReport(null);
        fetchData();
      } else {
        showFeedback('Reset failed.', true);
      }
    } catch (err) {
      showFeedback('Network error', true);
    }
  };

  const generateAllBoards = async () => {
    try {
      const res = await fetch('/api/admin/controls/generate-all-boards', {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback('Generated new 3x3 grids for all registered volunteers.');
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Board generation locked/failed.', true);
      }
    } catch (err) {
      showFeedback('Network error', true);
    }
  };

  const autoAssignColors = async () => {
    try {
      const res = await fetch('/api/admin/controls/auto-assign-colors', {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message || 'Auto-assigned colors evenly!');
        fetchData();
      } else {
        showFeedback(data.error || 'Failed to assign colors.', true);
      }
    } catch (err) {
      showFeedback('Network error', true);
    }
  };

  // ==================== SYSTEM HEALTH CHECK ====================

  const runHealthCheck = async () => {
    setHealthLoading(true);
    setHealthReport(null);
    try {
      const res = await fetch('/api/admin/health', {
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        const report = await res.json();
        setHealthReport(report);
      } else {
        showFeedback('Failed to execute diagnostic validation.', true);
      }
    } catch (err) {
      showFeedback('Connection error during diagnostics', true);
    } finally {
      setHealthLoading(false);
    }
  };

  // ==================== VOLUNTEER CRUD ACTIONS ====================

  const handleOpenAddModal = () => {
    setVolName('');
    setVolCentre('');
    setIsAddModalOpen(true);
  };

  const handleAddVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!volName.trim() || !volCentre) {
      showFeedback('Please fill Name and Centre fields', true);
      return;
    }

    try {
      const res = await fetch('/api/admin/volunteers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password
        },
        body: JSON.stringify({ name: volName, centre: volCentre })
      });

      if (res.ok) {
        showFeedback('Volunteer registered and 3-digit code generated!');
        setIsAddModalOpen(false);
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Registration failed (locked during game).', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  const handleOpenEditModal = (v: Volunteer) => {
    setEditingVolunteer(v);
    setVolName(v.name);
    setVolCentre(v.centre);
    setVolCode(v.code);
    setIsEditModalOpen(true);
  };

  const handleEditVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVolunteer) return;
    if (!volName.trim() || !volCentre || !volCode.trim()) {
      showFeedback('Name, Centre, and Code are required', true);
      return;
    }

    try {
      const res = await fetch(`/api/admin/volunteers/${editingVolunteer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password
        },
        body: JSON.stringify({ name: volName, centre: volCentre, code: volCode })
      });

      if (res.ok) {
        showFeedback('Volunteer record updated successfully.');
        setIsEditModalOpen(false);
        setEditingVolunteer(null);
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Edit failed (locked during game).', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  const handleDeleteVolunteer = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete volunteer: ${name}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/volunteers/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback('Volunteer removed successfully.');
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Failed to delete volunteer.', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  const resetVolProgress = async (id: string, name: string) => {
    if (!window.confirm(`Reset grid game progress for ${name}?`)) return;
    try {
      const res = await fetch(`/api/admin/volunteers/${id}/reset-progress`, {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback(`Progress cleared for ${name}.`);
        fetchData();
      } else {
        showFeedback('Action failed.', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  const regenerateVolCode = async (id: string, name: string) => {
    if (!window.confirm(`Generate a brand new random 3-digit code for ${name}?`)) return;
    try {
      const res = await fetch(`/api/admin/volunteers/${id}/regenerate-code`, {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback(`Generated new code for ${name}.`);
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Action failed (locked during game).', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  const generateSingleBoard = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/admin/volunteers/${id}/generate-board`, {
        method: 'POST',
        headers: { 'x-admin-password': password }
      });
      if (res.ok) {
        showFeedback(`Regenerated 3x3 board grid for ${name}.`);
        fetchData();
      } else {
        const data = await res.json();
        showFeedback(data.error || 'Action failed (locked during game).', true);
      }
    } catch (err) {
      showFeedback('Network error.', true);
    }
  };

  // ==================== AUTH GATE ====================

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center p-4 animate-fade-in" id="admin-auth">
        <div className="max-w-md w-full mx-auto">
          <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-2xl text-center space-y-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white font-sans">Moderator Verification</h2>
              <p className="text-xs text-slate-400">
                Authorized entry only. Please enter the master event password.
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-500/10 text-red-400 text-xs rounded-xl font-medium border border-red-500/20 text-left">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div className="space-y-1">
                <label htmlFor="admin-password-input" className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  Master Password
                </label>
                <input
                  id="admin-password-input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="block w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans text-sm"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  id="btn-admin-auth-back"
                  type="button"
                  onClick={onBackToLanding}
                  className="flex-1 py-3 border border-slate-700 hover:bg-slate-700/50 text-slate-300 rounded-xl font-bold transition-all text-xs"
                >
                  Exit Portal
                </button>
                <button
                  id="btn-admin-auth-submit"
                  type="submit"
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold transition-all text-xs shadow-lg shadow-amber-500/10"
                >
                  Verify Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const isEventRunning = stats?.eventState.status === 'ACTIVE' || stats?.eventState.status === 'PAUSED';

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row font-sans" id="admin-dashboard">
      
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-[#0F172A] border-r border-slate-800 p-5 flex flex-col space-y-8 flex-shrink-0" id="admin-sidebar">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF6321] flex items-center justify-center font-bold text-white shadow shadow-orange-500/20 text-sm">
              U&I
            </div>
            <div>
              <div className="text-sm font-black text-white tracking-tight">Icebreaker Game</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Admin Console</div>
            </div>
          </div>
          <button
            id="btn-admin-logout"
            onClick={handleLogout}
            className="md:hidden p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
            title="Log Out"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-grow space-y-1 flex md:flex-col overflow-x-auto md:overflow-x-visible py-2 md:py-0">
          <button
            id="tab-overview"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2.5 w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 md:flex-shrink ${
              activeTab === 'overview' ? 'bg-[#FF6321] text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Console Overview</span>
          </button>
          <button
            id="tab-volunteers"
            onClick={() => setActiveTab('volunteers')}
            className={`flex items-center space-x-2.5 w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 md:flex-shrink ${
              activeTab === 'volunteers' ? 'bg-[#FF6321] text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Volunteers Control</span>
          </button>
          <button
            id="tab-controls"
            onClick={() => setActiveTab('controls')}
            className={`flex items-center space-x-2.5 w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 md:flex-shrink ${
              activeTab === 'controls' ? 'bg-[#FF6321] text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Event Orchestrator</span>
          </button>
          <button
            id="tab-progress"
            onClick={() => setActiveTab('progress')}
            className={`flex items-center space-x-2.5 w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 md:flex-shrink ${
              activeTab === 'progress' ? 'bg-[#FF6321] text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Live Attendance KPI</span>
          </button>
          <button
            id="tab-health"
            onClick={() => setActiveTab('health')}
            className={`flex items-center space-x-2.5 w-full px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 md:flex-shrink ${
              activeTab === 'health' ? 'bg-[#FF6321] text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>System Health Diagnostics</span>
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="hidden md:flex flex-col space-y-3.5 pt-4 border-t border-slate-800">
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Session Key</div>
            <div className="text-xs font-mono font-bold text-[#FF6321] mt-1">ui-icebreaker-2026</div>
          </div>
          <button
            id="btn-sidebar-signout"
            onClick={handleLogout}
            className="w-full py-2 bg-slate-900 hover:bg-red-950/20 hover:text-red-400 text-slate-400 rounded-xl text-xs font-bold transition-colors"
          >
            Logout Portal
          </button>
          <button
            id="btn-sidebar-exit"
            onClick={onBackToLanding}
            className="w-full py-2 bg-[#0F172A] hover:bg-slate-900 text-slate-400 rounded-xl text-xs font-bold transition-colors"
          >
            Exit to Landing
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-grow p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6" id="admin-main-panel">
        
        {/* Alerts / Success Banner */}
        {actionStatus && (
          <div className={`p-4 rounded-2xl flex items-center space-x-3 text-sm font-bold border animate-fade-in ${
            actionStatus.isError 
              ? 'bg-red-950/40 text-red-300 border-red-500/30' 
              : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
          }`} id="admin-feedback-banner">
            {actionStatus.isError ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            <span>{actionStatus.message}</span>
          </div>
        )}

        {/* Status Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-950 p-5 rounded-3xl border border-slate-800">
          <div>
            <span className="text-[10px] font-black tracking-widest text-[#FF6321] uppercase">Current Event Status</span>
            <div className="flex items-center space-x-2.5 mt-1">
              <span className={`w-3 h-3 rounded-full ${
                stats?.eventState.status === 'ACTIVE' ? 'bg-emerald-500 animate-ping' :
                stats?.eventState.status === 'PAUSED' ? 'bg-amber-500' :
                stats?.eventState.status === 'COMPLETED' ? 'bg-sky-500' : 'bg-slate-500'
              }`} />
              <h2 className="text-xl font-extrabold tracking-tight text-white uppercase font-mono">
                {stats?.eventState.status.replace('_', ' ')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {stats?.eventState.status === 'NOT_STARTED' && (
              <button
                id="btn-control-start-main"
                disabled={healthReport?.status !== 'READY'}
                onClick={() => updateEventStatus('ACTIVE')}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all shadow-md shadow-emerald-500/10"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Start Event</span>
              </button>
            )}
            {stats?.eventState.status === 'ACTIVE' && (
              <button
                id="btn-control-pause-main"
                onClick={() => updateEventStatus('PAUSED')}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all"
              >
                <Pause className="w-4 h-4 fill-slate-950" />
                <span>Pause Event</span>
              </button>
            )}
            {stats?.eventState.status === 'PAUSED' && (
              <button
                id="btn-control-resume-main"
                onClick={() => updateEventStatus('ACTIVE')}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Resume Event</span>
              </button>
            )}
            {isEventRunning && (
              <button
                id="btn-control-complete-main"
                onClick={() => updateEventStatus('COMPLETED')}
                className="px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-slate-950 rounded-xl text-xs font-bold transition-all"
              >
                Complete Game
              </button>
            )}
          </div>
        </div>

        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in" id="panel-overview">
            
            {/* Overview KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Registers</div>
                <div className="text-3xl font-black text-white font-mono">{stats?.total || 0}</div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Connected Active</div>
                <div className="text-3xl font-black text-[#FF6321] font-mono">{stats?.joined || 0}</div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Playing Now</div>
                <div className="text-3xl font-black text-amber-500 font-mono">{stats?.playing || 0}</div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Completed Game</div>
                <div className="text-3xl font-black text-emerald-500 font-mono">{stats?.completed || 0}</div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Waiting Reveal</div>
                <div className="text-3xl font-black text-slate-300 font-mono">{stats?.waitingReveal || 0}</div>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1.5 shadow-sm">
                <div className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">Colors Assigned</div>
                <div className="text-3xl font-black text-sky-400 font-mono">{stats?.teamColorsCount || 0}</div>
              </div>
            </div>

            {/* Quick Summary Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Insight Card */}
              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="font-extrabold text-white text-base">Key Quick Controls</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ready to lock the registrations and start the session? Follow these logical steps to ensure the best live user experience:
                </p>
                <div className="space-y-3 pt-2">
                  <div className="flex items-start space-x-2.5 text-xs text-slate-300">
                    <span className="bg-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shrink-0">1</span>
                    <span>Run the <strong>Pre-Event Validation</strong> diagnostic routine under System Health to verify database load readiness.</span>
                  </div>
                  <div className="flex items-start space-x-2.5 text-xs text-slate-300">
                    <span className="bg-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shrink-0">2</span>
                    <span>Launch the event with <strong>Start Event</strong>. This closes the registration list modification to prevent runtime state failures.</span>
                  </div>
                  <div className="flex items-start space-x-2.5 text-xs text-slate-300">
                    <span className="bg-slate-800 w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shrink-0">3</span>
                    <span>Once volunteers complete all 9 cells, click <strong>Auto-Assign Team Colors</strong>, then trigger <strong>Reveal Teams</strong> to show their final results page!</span>
                  </div>
                </div>
              </div>

              {/* Right State Card */}
              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="font-extrabold text-white text-base">Live Team Assignment Summary</h3>
                  <p className="text-xs text-slate-400">
                    Once team colors are auto-assigned, you can monitor the live distribution list below:
                  </p>
                  
                  {/* Miniature progress breakdown */}
                  <div className="grid grid-cols-4 gap-2 pt-3 text-center">
                    {['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'White'].map((c) => {
                      const count = volunteers.filter(v => v.teamColor === c).length;
                      return (
                        <div key={c} className="bg-slate-900 p-2 rounded-xl border border-slate-800 space-y-0.5">
                          <div className="text-[10px] font-bold" style={{ color: c === 'White' ? '#fff' : c.toLowerCase() }}>{c}</div>
                          <div className="text-sm font-black text-white">{count}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-between items-center text-xs text-slate-400 border-t border-slate-800 mt-4">
                  <span>Color Reveal Status:</span>
                  <span className={`px-2 py-0.5 font-bold rounded-lg ${stats?.eventState.colorReveal ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                    {stats?.eventState.colorReveal ? 'REVEALED (ACTIVE)' : 'HIDDEN'}
                  </span>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB 2: VOLUNTEER LIST AND ACTIONS ==================== */}
        {activeTab === 'volunteers' && (
          <div className="space-y-6 animate-fade-in" id="panel-volunteers">
            
            {/* Search, Filter & Actions bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950 p-5 rounded-3xl border border-slate-800">
              
              {/* Left Filter input controls */}
              <div className="flex flex-wrap items-center gap-3 flex-grow">
                
                {/* Search input */}
                <div className="relative flex-grow max-w-sm">
                  <Search className="absolute inset-y-0 left-0 pl-3.5 h-full w-4 text-slate-500 flex items-center pointer-events-none" />
                  <input
                    id="search-volunteers-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search name or unique code..."
                    className="block w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-xs font-medium"
                  />
                </div>

                {/* Centre filter */}
                <div className="relative">
                  <select
                    id="filter-centre-select"
                    value={centreFilter}
                    onChange={(e) => setCentreFilter(e.target.value as Centre | '')}
                    className="block py-2 pl-3 pr-8 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 focus:outline-none text-xs font-medium"
                  >
                    <option value="">All Centres</option>
                    {CENTRES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Right Manual Add button */}
              <div className="flex-shrink-0">
                <button
                  id="btn-admin-add-volunteer"
                  disabled={isEventRunning}
                  onClick={handleOpenAddModal}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Volunteer</span>
                </button>
              </div>

            </div>

            {/* Locked Warning Alert */}
            {isEventRunning && (
              <div className="p-4 bg-amber-500/10 text-amber-400 text-xs rounded-2xl flex items-start space-x-3 border border-amber-500/20">
                <Lock className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="font-bold">Volunteer Details Locked During Active Event!</p>
                  <p className="mt-0.5 opacity-85">Adding, deleting, editing details, code changes, or board grid regenerations are disabled while the icebreaker event is ACTIVE or PAUSED to protect live runtime sessions.</p>
                </div>
              </div>
            )}

            {/* Volunteers Spreadsheet Table */}
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs" id="volunteers-table">
                  <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase font-bold tracking-wider">
                    <tr>
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Centre</th>
                      <th className="px-5 py-4">Code</th>
                      <th className="px-5 py-4 text-center">Joined</th>
                      <th className="px-5 py-4 text-center">Progress</th>
                      <th className="px-5 py-4 text-center">Game Status</th>
                      <th className="px-5 py-4">Team Color</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {volunteers.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-5 py-8 text-center text-slate-500 font-medium">
                          No matching registered volunteers found in system records.
                        </td>
                      </tr>
                    ) : (
                      volunteers.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-white">{v.name}</td>
                          <td className="px-5 py-3.5 font-mono text-slate-300 font-semibold">{v.centre}</td>
                          <td className="px-5 py-3.5 font-mono text-orange-400 font-black">{v.code}</td>
                          <td className="px-5 py-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              v.joined ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {v.joined ? 'CONNECTED' : 'DISCONNECTED'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-center font-mono font-bold text-slate-200">
                            {v.progress}/9 completed
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              v.gameStatus === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' :
                              v.gameStatus === 'PLAYING' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {v.gameStatus}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-bold">
                            {v.teamColor ? (
                              <span 
                                className="px-2 py-0.5 rounded-md font-extrabold text-[10px] uppercase"
                                style={{ 
                                  backgroundColor: v.teamColor === 'White' ? 'rgba(255,255,255,0.1)' : `${v.teamColor.toLowerCase()}15`,
                                  color: v.teamColor === 'White' ? '#fff' : v.teamColor.toLowerCase() 
                                }}
                              >
                                {v.teamColor}
                              </span>
                            ) : (
                              <span className="text-slate-500">None</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-1">
                            <button
                              id={`btn-table-board-${v.id}`}
                              disabled={isEventRunning}
                              onClick={() => generateSingleBoard(v.id, v.name)}
                              className="p-1 hover:bg-slate-800 disabled:opacity-30 rounded text-slate-400 hover:text-white"
                              title="Regenerate Board grid"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`btn-table-code-${v.id}`}
                              disabled={isEventRunning}
                              onClick={() => regenerateVolCode(v.id, v.name)}
                              className="p-1 hover:bg-slate-800 disabled:opacity-30 rounded text-orange-400 hover:text-orange-300"
                              title="Regenerate unique 3-digit Code"
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`btn-table-edit-${v.id}`}
                              disabled={isEventRunning}
                              onClick={() => handleOpenEditModal(v)}
                              className="p-1 hover:bg-slate-800 disabled:opacity-30 rounded text-sky-400 hover:text-sky-300"
                              title="Edit details"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`btn-table-reset-${v.id}`}
                              onClick={() => resetVolProgress(v.id, v.name)}
                              className="p-1 hover:bg-slate-800 rounded text-amber-500 hover:text-amber-400"
                              title="Reset volunteer score progress"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`btn-table-delete-${v.id}`}
                              disabled={isEventRunning}
                              onClick={() => handleDeleteVolunteer(v.id, v.name)}
                              className="p-1 hover:bg-slate-800 disabled:opacity-30 rounded text-red-500 hover:text-red-400"
                              title="Delete volunteer record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB 3: MASTER CONTROLS ==================== */}
        {activeTab === 'controls' && (
          <div className="space-y-6 animate-fade-in" id="panel-controls">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Section: Event Flow Management */}
              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-6">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-white text-base">Stage Control Desk</h3>
                  <p className="text-xs text-slate-400">Trigger changes to the volunteer application view flows.</p>
                </div>

                <div className="space-y-4">
                  {/* Start / Pause triggers */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Main Event Engine</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        id="btn-orchestrator-start"
                        disabled={stats?.eventState.status === 'ACTIVE' || healthReport?.status !== 'READY'}
                        onClick={() => updateEventStatus('ACTIVE')}
                        className="py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all"
                      >
                        <Play className="w-4 h-4 fill-slate-950" />
                        <span>Start Session</span>
                      </button>
                      <button
                        id="btn-orchestrator-pause"
                        disabled={stats?.eventState.status !== 'ACTIVE'}
                        onClick={() => updateEventStatus('PAUSED')}
                        className="py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all"
                      >
                        <Pause className="w-4 h-4 fill-slate-950" />
                        <span>Pause Session</span>
                      </button>
                    </div>
                  </div>

                  {/* Complete Trigger */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Finish Stage</label>
                    <button
                      id="btn-orchestrator-complete"
                      disabled={!isEventRunning}
                      onClick={() => updateEventStatus('COMPLETED')}
                      className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-slate-950 font-bold rounded-xl text-xs transition-all"
                    >
                      Complete Active Board Game
                    </button>
                  </div>

                  {/* Reset trigger */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400 font-mono text-red-400">Danger Zone</label>
                    <button
                      id="btn-orchestrator-reset"
                      onClick={triggerResetEvent}
                      className="w-full py-3 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/30 font-bold rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset Whole Event</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Section: Board & Color Assignment Orchestrations */}
              <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-6">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-white text-base">Boards & Teams Orchestration</h3>
                  <p className="text-xs text-slate-400">Generate structural grids or trigger color assignment updates.</p>
                </div>

                <div className="space-y-4">
                  {/* Boards generation */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Boards setup</label>
                    <button
                      id="btn-orchestrator-boards"
                      disabled={isEventRunning}
                      onClick={generateAllBoards}
                      className="w-full py-3 bg-slate-900 hover:bg-slate-850 disabled:opacity-40 border border-slate-800 text-slate-100 font-bold rounded-xl text-xs transition-all"
                    >
                      Regenerate Boards For Everyone
                    </button>
                  </div>

                  {/* Auto-assign team colors */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Team assignments (Completed Players)</label>
                    <button
                      id="btn-orchestrator-assign-colors"
                      onClick={autoAssignColors}
                      className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs transition-all"
                    >
                      Auto-Assign Team Colors Evenly
                    </button>
                  </div>

                  {/* Toggle reveal screen */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Team Reveal Toggle</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        id="btn-orchestrator-reveal-on"
                        disabled={stats?.eventState.colorReveal}
                        onClick={() => toggleColorReveal(true)}
                        className="py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold rounded-xl text-xs transition-all"
                      >
                        Reveal Teams Now
                      </button>
                      <button
                        id="btn-orchestrator-reveal-off"
                        disabled={!stats?.eventState.colorReveal}
                        onClick={() => toggleColorReveal(false)}
                        className="py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold rounded-xl text-xs transition-all"
                      >
                        Hide Teams
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Section: CSV / JSON Backups & Export */}
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
              <div className="space-y-1">
                <h3 className="font-extrabold text-white text-base">Backup & Export Portal</h3>
                <p className="text-xs text-slate-400">Download the live state and volunteer registries.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <a
                  id="btn-export-csv"
                  href={`/api/admin/export/csv?x-admin-password=${password}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-left hover:bg-slate-850 transition-all text-xs font-bold"
                >
                  <div className="space-y-1">
                    <div>Export Results (CSV)</div>
                    <div className="text-[10px] text-slate-500 font-normal">Spreadsheet file of current grid scores & assigned colors</div>
                  </div>
                  <ArrowDownToLine className="w-5 h-5 text-orange-500" />
                </a>

                <a
                  id="btn-export-json"
                  href={`/api/admin/export/json?x-admin-password=${password}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-left hover:bg-slate-850 transition-all text-xs font-bold"
                >
                  <div className="space-y-1">
                    <div>Download Database Backup (JSON)</div>
                    <div className="text-[10px] text-slate-500 font-normal">Entire structural JSON backup for server reload state recovery</div>
                  </div>
                  <ArrowDownToLine className="w-5 h-5 text-sky-500" />
                </a>
              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB 4: LIVE ATTENDANCE PROGRESS CHART ==================== */}
        {activeTab === 'progress' && (
          <div className="space-y-6 animate-fade-in" id="panel-progress">
            
            {/* Live Progress Chart Grid */}
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-6">
              <div className="space-y-1">
                <h3 className="font-extrabold text-white text-base">Live Attendance Score Progression</h3>
                <p className="text-xs text-slate-400">Monitor in real-time how many cells volunteers have completed on their 3x3 grids.</p>
              </div>

              {/* Progress bars representing completion groups */}
              <div className="space-y-5">
                {[
                  { label: 'Unstarted / Waiting (0 Completed)', count: volunteers.filter(v => v.progress === 0).length, color: 'bg-slate-600' },
                  { label: 'Early Networking (1 - 2 Completed)', count: volunteers.filter(v => v.progress >= 1 && v.progress <= 2).length, color: 'bg-orange-500' },
                  { label: 'Mid-Game Synergy (3 - 5 Completed)', count: volunteers.filter(v => v.progress >= 3 && v.progress <= 5).length, color: 'bg-amber-400 font-black' },
                  { label: 'Near Completion (6 - 8 Completed)', count: volunteers.filter(v => v.progress >= 6 && v.progress <= 8).length, color: 'bg-teal-400' },
                  { label: 'Perfect Scores! (9 / 9 Completed)', count: volunteers.filter(v => v.progress === 9).length, color: 'bg-emerald-500' }
                ].map((group, idx) => {
                  const pct = stats?.total ? (group.count / stats.total) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold text-slate-300">
                        <span>{group.label}</span>
                        <span className="font-mono">{group.count} / {stats?.total || 0} ({Math.round(pct)}%)</span>
                      </div>
                      <div className="w-full bg-slate-900 h-4 rounded-xl overflow-hidden border border-slate-800">
                        <div
                          className={`${group.color} h-full transition-all duration-1000`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Centerwise Active Breakdown */}
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-extrabold text-white text-base">Centre attendance breakdown</h3>
              <div className="grid grid-cols-5 gap-4">
                {CENTRES.map((c) => {
                  const totalInCentre = volunteers.filter(v => v.centre === c).length;
                  const joinedInCentre = volunteers.filter(v => v.centre === c && v.joined).length;
                  const completedInCentre = volunteers.filter(v => v.centre === c && v.progress === 9).length;
                  const joinedPct = totalInCentre ? Math.round((joinedInCentre / totalInCentre) * 100) : 0;

                  return (
                    <div key={c} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center space-y-2">
                      <div className="text-base font-black text-white">{c}</div>
                      <div className="space-y-0.5">
                        <div className="text-[10px] text-slate-400 font-bold">Lobby Joined:</div>
                        <div className="text-sm font-extrabold text-orange-400 font-mono">{joinedInCentre} / {totalInCentre}</div>
                        <div className="text-[9px] text-slate-500">({joinedPct}%)</div>
                      </div>
                      <div className="pt-2 border-t border-slate-800">
                        <div className="text-[9px] text-emerald-400 font-bold uppercase">Completed: {completedInCentre}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB 5: SYSTEM HEALTH DIAGNOSTICS ==================== */}
        {activeTab === 'health' && (
          <div className="space-y-6 animate-fade-in" id="panel-health">
            
            {/* Health Run Trigger Card */}
            <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-white text-base">Pre-Event Diagnostic Checker</h3>
                  <p className="text-xs text-slate-400">Execute validation scripts to check server, codes, and letter grid readiness.</p>
                </div>
                <button
                  id="btn-run-health"
                  disabled={healthLoading}
                  onClick={runHealthCheck}
                  className="px-5 py-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-slate-950 rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow transition-all shrink-0"
                >
                  <RefreshCw className={`w-4 h-4 ${healthLoading ? 'animate-spin' : ''}`} />
                  <span>Run Pre-Event Validation</span>
                </button>
              </div>

              {/* Major Readiness Badge */}
              {healthReport && (
                <div className={`p-6 rounded-2xl border text-center space-y-3 transition-all ${
                  healthReport.status === 'READY'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-950/20 border-red-500/30 text-red-300'
                }`} id="health-status-banner">
                  <div className="text-sm uppercase tracking-widest font-black opacity-80">
                    DIAGNOSTICS OUTCOME
                  </div>
                  <div className="text-4xl font-black font-sans tracking-wide">
                    {healthReport.status}
                  </div>
                  <p className="text-xs max-w-md mx-auto leading-relaxed">
                    {healthReport.status === 'READY'
                      ? '✓ Awesome! All diagnostic rules pass. Your server, validation filters, unique codes, and impossible grid coordinates are ready for the live 70+ volunteer event!'
                      : '❌ Action Required. Some critical configuration rules failed. Please resolve them below before enabling the main event start button.'
                    }
                  </p>
                </div>
              )}
            </div>

            {/* Diagnostic Message Items */}
            {healthReport && (
              <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-slate-800 bg-slate-950 font-extrabold text-white text-sm flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-orange-500" />
                  <span>Diagnostic Validation Checks Run</span>
                </div>
                <div className="p-5 divide-y divide-slate-900 space-y-4">
                  {healthReport.messages.map((msg, i) => {
                    const isError = msg.includes('ERROR:');
                    const isWarning = msg.includes('WARNING:');
                    return (
                      <div key={i} className="flex items-start space-x-3 text-xs py-3.5 first:pt-0 last:pb-0">
                        {isError ? (
                          <X className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        ) : isWarning ? (
                          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={`leading-relaxed font-semibold ${
                          isError ? 'text-red-400' : isWarning ? 'text-amber-400 font-bold' : 'text-slate-200'
                        }`}>{msg}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* ==================== MODAL: ADD VOLUNTEER ==================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="add-modal">
          <div className="bg-slate-900 w-full max-w-md rounded-3xl border border-slate-800 shadow-2xl p-6 space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Add Volunteer</h3>
              <button
                id="btn-close-add-modal"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-500 hover:text-white p-1 hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddVolunteer} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="add-name-input" className="text-xs text-slate-400 font-semibold uppercase">Full Name</label>
                  <input
                    id="add-name-input"
                    type="text"
                    required
                    value={volName}
                    onChange={(e) => setVolName(e.target.value)}
                    placeholder="Enter registered name"
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-medium focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="add-centre-select" className="text-xs text-slate-400 font-semibold uppercase">Centre</label>
                  <select
                    id="add-centre-select"
                    required
                    value={volCentre}
                    onChange={(e) => setVolCentre(e.target.value as Centre)}
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-medium focus:outline-none"
                  >
                    <option value="">Select registered centre</option>
                    {CENTRES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex space-x-3">
                <button
                  id="btn-cancel-add"
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-add"
                  type="submit"
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-500/10"
                >
                  Add & Auto-Assign Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: EDIT VOLUNTEER ==================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="edit-modal">
          <div className="bg-slate-900 w-full max-w-md rounded-3xl border border-slate-800 shadow-2xl p-6 space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Edit Volunteer Record</h3>
              <button
                id="btn-close-edit-modal"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingVolunteer(null);
                }}
                className="text-slate-500 hover:text-white p-1 hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditVolunteer} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="edit-name-input" className="text-xs text-slate-400 font-semibold uppercase">Full Name</label>
                  <input
                    id="edit-name-input"
                    type="text"
                    required
                    value={volName}
                    onChange={(e) => setVolName(e.target.value)}
                    placeholder="Enter name"
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-medium focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-centre-select" className="text-xs text-slate-400 font-semibold uppercase">Centre</label>
                  <select
                    id="edit-centre-select"
                    required
                    value={volCentre}
                    onChange={(e) => setVolCentre(e.target.value as Centre)}
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-medium focus:outline-none"
                  >
                    <option value="">Select centre</option>
                    {CENTRES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-code-input" className="text-xs text-slate-400 font-semibold uppercase">Unique 3-Digit Code</label>
                  <input
                    id="edit-code-input"
                    type="text"
                    maxLength={3}
                    pattern="\d{3}"
                    required
                    value={volCode}
                    onChange={(e) => setVolCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="E.g. 111"
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-medium font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="pt-3 flex space-x-3">
                <button
                  id="btn-cancel-edit"
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingVolunteer(null);
                  }}
                  className="flex-1 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-edit"
                  type="submit"
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-500/10"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
