/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Centre = 'KP' | 'VB' | 'PB' | 'EJ' | 'STC';

export const CENTRES: Centre[] = ['KP', 'VB', 'PB', 'EJ', 'STC'];

export interface BoardCell {
  letter: string;
  completed: boolean;
  foundName?: string;
  foundCentre?: Centre;
  foundCode?: string;
}

export interface Volunteer {
  id: string; // unique internal ID
  name: string;
  centre: Centre;
  code: string; // 3-digit unique string
  board: string[][] | null; // 3x3 matrix of letters
  completedCells: { [key: string]: { foundName: string; foundCentre: Centre; foundCode: string } }; // key is "row,col" e.g., "1,2"
  joined: boolean;
  progress: number; // 0 to 9
  gameStatus: 'WAITING' | 'PLAYING' | 'COMPLETED';
  teamColor: string | null;
  lastActive: number; // timestamp
}

export type EventStatus = 'NOT_STARTED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';

export interface EventState {
  status: EventStatus;
  colorReveal: boolean;
}

export const TEAM_COLORS = [
  'Red',
  'Blue',
  'Green',
  'Yellow',
  'Purple',
  'Orange',
  'Pink',
  'White'
] as const;

export type TeamColor = typeof TEAM_COLORS[number];

export interface SystemHealthReport {
  serverRunning: boolean;
  dbAccessible: boolean;
  volunteersCount: number;
  duplicateCodesExist: boolean;
  invalidCodesExist: boolean;
  invalidCentresExist: boolean;
  boardsGeneratedCount: number;
  impossibleLettersExist: boolean;
  validationRulesWorking: boolean;
  teamColorsConfigured: boolean;
  eventFlowReady: boolean;
  userReadinessSimulation: boolean;
  status: 'READY' | 'NOT_READY';
  messages: string[];
}
