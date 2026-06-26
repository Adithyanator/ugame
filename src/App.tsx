/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Volunteer, EventState, Centre } from './types';
import LandingPage from './components/LandingPage';
import VolunteerLogin from './components/VolunteerLogin';
import WaitingLobby from './components/WaitingLobby';
import GameBoard from './components/GameBoard';
import CompletionWaiting from './components/CompletionWaiting';
import TeamRevealResult from './components/TeamRevealResult';
import AdminDashboard from './components/AdminDashboard';

type ScreenState = 
  | 'LANDING'
  | 'VOLUNTEER_LOGIN'
  | 'WAITING_LOBBY'
  | 'GAME_BOARD'
  | 'COMPLETION_WAITING'
  | 'TEAM_REVEAL_RESULT'
  | 'ADMIN_PORTAL';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('LANDING');
  
  // Volunteer and global state
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [joinedCount, setJoinedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [eventState, setEventState] = useState<EventState>({
    status: 'NOT_STARTED',
    colorReveal: false
  });

  // Load active session on initial component mount (Stability Requirements: accidental reload / refresh)
  useEffect(() => {
    const savedVolId = localStorage.getItem('ui_volunteer_id');
    if (savedVolId) {
      restoreSession(savedVolId);
    } else {
      // Fetch initial public state for landing page counter
      fetchPublicState();
    }
  }, []);

  // Poll state every 3 seconds to keep all participants perfectly in sync
  useEffect(() => {
    const interval = setInterval(() => {
      if (volunteer) {
        pollSession(volunteer.id);
      } else {
        fetchPublicState();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [volunteer, screen]);

  // Handle auto-routing transitions based on polled session state and global event flags
  useEffect(() => {
    if (!volunteer) return;

    // Transition 1: Moderator resets the event back to NOT_STARTED
    if (eventState.status === 'NOT_STARTED') {
      if (screen !== 'WAITING_LOBBY' && screen !== 'VOLUNTEER_LOGIN' && screen !== 'ADMIN_PORTAL') {
        setScreen('WAITING_LOBBY');
      }
      return;
    }

    // Transition 2: Reveal Team colors active
    if (eventState.colorReveal && volunteer.teamColor) {
      if (screen !== 'TEAM_REVEAL_RESULT' && screen !== 'ADMIN_PORTAL') {
        setScreen('TEAM_REVEAL_RESULT');
      }
      return;
    }

    // Transition 3: Completed Game Board
    if (volunteer.gameStatus === 'COMPLETED' && !eventState.colorReveal) {
      if (screen !== 'COMPLETION_WAITING' && screen !== 'ADMIN_PORTAL') {
        setScreen('COMPLETION_WAITING');
      }
      return;
    }

    // Transition 4: Game is started (ACTIVE) or paused, but player is waiting or playing
    if ((eventState.status === 'ACTIVE' || eventState.status === 'PAUSED') && !eventState.colorReveal) {
      if (volunteer.gameStatus !== 'COMPLETED') {
        if (screen !== 'GAME_BOARD' && screen !== 'ADMIN_PORTAL') {
          setScreen('GAME_BOARD');
        }
      }
    }
  }, [volunteer, eventState, screen]);

  const fetchPublicState = async () => {
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        setJoinedCount(data.joinedCount);
        setTotalCount(data.totalCount);
        setEventState(data.eventState);
      }
    } catch (err) {
      console.warn('Unable to reach server to fetch public state.');
    }
  };

  const restoreSession = async (id: string) => {
    try {
      const res = await fetch('/api/volunteer/me', {
        headers: { 'x-volunteer-id': id }
      });
      if (res.ok) {
        const data = await res.json();
        setVolunteer(data.volunteer);
        setEventState(data.eventState);
        
        // Auto-route on restore
        const vol = data.volunteer;
        const state = data.eventState;
        
        if (state.colorReveal && vol.teamColor) {
          setScreen('TEAM_REVEAL_RESULT');
        } else if (vol.gameStatus === 'COMPLETED') {
          setScreen('COMPLETION_WAITING');
        } else if (state.status === 'ACTIVE' || state.status === 'PAUSED') {
          setScreen('GAME_BOARD');
        } else {
          setScreen('WAITING_LOBBY');
        }
      } else {
        // If session was deleted on server, clear local cache
        localStorage.removeItem('ui_volunteer_id');
        setScreen('LANDING');
      }
    } catch (err) {
      console.warn('Network error during session restoration.');
    }
  };

  const pollSession = async (id: string) => {
    try {
      const res = await fetch('/api/volunteer/me', {
        headers: { 'x-volunteer-id': id }
      });
      if (res.ok) {
        const data = await res.json();
        setVolunteer(data.volunteer);
        setEventState(data.eventState);
      }
    } catch (err) {
      console.warn('Network error during background polling sync.');
    }
  };

  const handleLoginSuccess = (vol: Volunteer) => {
    setVolunteer(vol);
    localStorage.setItem('ui_volunteer_id', vol.id);
    
    // Check initial screen routing based on game status
    if (eventState.colorReveal && vol.teamColor) {
      setScreen('TEAM_REVEAL_RESULT');
    } else if (vol.gameStatus === 'COMPLETED') {
      setScreen('COMPLETION_WAITING');
    } else if (eventState.status === 'ACTIVE' || eventState.status === 'PAUSED') {
      setScreen('GAME_BOARD');
    } else {
      setScreen('WAITING_LOBBY');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ui_volunteer_id');
    setVolunteer(null);
    setScreen('LANDING');
  };

  const handleCellSubmit = async (
    row: number,
    col: number,
    foundName: string,
    foundCentre: Centre,
    foundCode: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!volunteer) return { success: false, error: 'Session expired. Please log in again.' };

    try {
      const res = await fetch('/api/volunteer/submit-cell', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-volunteer-id': volunteer.id
        },
        body: JSON.stringify({
          row,
          col,
          foundName,
          foundCentre,
          foundCode
        })
      });

      const data = await res.json();
      if (res.ok) {
        setVolunteer(data.volunteer);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: 'Connection failed. Please retry.' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans" id="ui-app-container">
      {screen === 'LANDING' && (
        <LandingPage
          onJoinAsVolunteer={() => setScreen('VOLUNTEER_LOGIN')}
          onEnterModerator={() => setScreen('ADMIN_PORTAL')}
          joinedCount={joinedCount}
          totalCount={totalCount}
        />
      )}

      {screen === 'VOLUNTEER_LOGIN' && (
        <VolunteerLogin
          onBack={() => setScreen('LANDING')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {screen === 'WAITING_LOBBY' && volunteer && (
        <WaitingLobby
          volunteer={volunteer}
          joinedCount={joinedCount}
          totalCount={totalCount}
          onLogout={handleLogout}
        />
      )}

      {screen === 'GAME_BOARD' && volunteer && (
        <GameBoard
          volunteer={volunteer}
          onCellSubmit={handleCellSubmit}
          onRefresh={() => pollSession(volunteer.id)}
        />
      )}

      {screen === 'COMPLETION_WAITING' && volunteer && (
        <CompletionWaiting
          volunteer={volunteer}
          joinedCount={joinedCount}
          totalCount={totalCount}
        />
      )}

      {screen === 'TEAM_REVEAL_RESULT' && volunteer && (
        <TeamRevealResult volunteer={volunteer} />
      )}

      {screen === 'ADMIN_PORTAL' && (
        <AdminDashboard
          onBackToLanding={() => {
            setScreen('LANDING');
            fetchPublicState();
          }}
        />
      )}
    </div>
  );
}
