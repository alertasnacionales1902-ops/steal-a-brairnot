export type CameraMode = 'third_person' | 'first_person' | 'orbit' | 'top_down';

export type PathStyle = 'diagonal' | 'straight' | 'cross';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type EmoteId = 'take_the_l' | 'default_dance' | 'orange_justice' | 'floss' | 'laugh_it_up';

export interface EmoteInfo {
  id: EmoteId;
  name: string;
  subtitle: string;
  emoji: string;
  color: string;
}

export interface MapConfig {
  arenaWidth: number; // e.g. 140
  arenaLength: number; // e.g. 380 (much longer!)
  wallHeight: number; // e.g. 36
  wallThickness: number; // e.g. 3.0
  pathStyle: PathStyle;
  pathWidth: number; // e.g. 14
  pathColor: string; // e.g. '#e11d48'
  grassColor: string; // e.g. '#2e9e30'
  wallColor: string; // e.g. '#475569'
  showStudsGrid: boolean;
  timeOfDay: TimeOfDay;
  playerSpeed: number; // walk speed
  sprintMultiplier: number;
}

export interface PlayerState {
  x: number;
  y: number;
  z: number;
  rotationY: number;
  isMoving: boolean;
  isGrounded: boolean;
  isSprinting: boolean;
}
