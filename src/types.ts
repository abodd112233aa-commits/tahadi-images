export type TeamId = 0 | 1;
export interface Team { name: string; color: string; avatar: string; score: number }
export interface Puzzle { parts: { image: string; label: string }[]; answer: string; hint: string }

export interface GameState {
  teams: [Team, Team];
  index: number;
  duration: number;
  timeLeft: number;
  running: boolean;
  hint: boolean;
  labels: boolean;
  bellOpen: boolean;
  winner: TeamId | null;
  blocked: TeamId | null;
  awards: Record<number, TeamId>;
  /** آخر حدث صوتي */
  event: { id: number; kind: 'none' | 'buzz' | 'correct' | 'wrong' };
}

export type Command =
  | { type: 'hint' }
  | { type: 'openBell' }
  | { type: 'resetBell' }
  | { type: 'wrong' }
  | { type: 'timer' }
  | { type: 'award'; team: TeamId }
  | { type: 'undo' }
  | { type: 'go'; step: 1 | -1 }
  | { type: 'duration'; seconds: number }
  | { type: 'labels' }
  | { type: 'resetScores' }
  | { type: 'restart' }
  | { type: 'buzz'; team: TeamId; index: number };

export type Message =
  | { kind: 'state'; state: GameState; hostOnline: boolean }
  | { kind: 'hello'; id: string; role: 'host' | 'player'; team: TeamId | null }
  | { kind: 'cmd'; cmd: Command };
