import { useCallback, useEffect, useRef, useState } from 'react';
import questions from '../data/questions.json';
import type { Command, GameState, Message, Puzzle, Team, TeamId } from '../types';
import { connect, type Link } from './sync';

export const puzzles = questions as Puzzle[];

export const defaultTeams: [Team, Team] = [
  { name: 'الفريق الأول', color: '#1B8E63', avatar: 'lion', score: 0 },
  { name: 'الفريق الثاني', color: '#E8894F', avatar: 'eagle', score: 0 },
];

const storageKey = (room: string) => `tahadi-state-${room}`;

export function createState(teams: [Team, Team] = defaultTeams, duration = 45): GameState {
  return {
    teams, index: 0, duration, timeLeft: duration, running: false, hint: false, labels: true,
    bellOpen: false, winner: null, blocked: null, awards: {}, event: { id: 0, kind: 'none' },
  };
}

export function saveState(room: string, state: GameState) {
  try { localStorage.setItem(storageKey(room), JSON.stringify(state)); } catch { /* التخزين غير متاح */ }
}

function loadState(room: string): GameState {
  try {
    const raw = localStorage.getItem(storageKey(room));
    if (raw) return { ...(JSON.parse(raw) as GameState), running: false };
  } catch { /* نبدأ من جديد */ }
  return createState();
}

const emit = (s: GameState, kind: GameState['event']['kind']) => ({ id: s.event.id + 1, kind });
const freshRound = (s: GameState) => ({
  timeLeft: s.duration, running: false, hint: false, bellOpen: false, winner: null, blocked: null,
});
const addScore = (teams: [Team, Team], id: TeamId, n: number) =>
  teams.map((t, i) => (i === id ? { ...t, score: Math.max(0, t.score + n) } : t)) as [Team, Team];

/** شاشة التلفزيون هي المرجع الوحيد للحالة، وهي التي تحسم من ضغط أولاً */
export function reduce(s: GameState, c: Command | { type: 'tick' }): GameState {
  switch (c.type) {
    case 'hint': return { ...s, hint: !s.hint };
    case 'labels': return { ...s, labels: !s.labels };
    case 'openBell': {
      if (s.awards[s.index] !== undefined) return s;
      const timeLeft = s.timeLeft > 0 ? s.timeLeft : s.duration;
      return { ...s, timeLeft, bellOpen: true, winner: null, blocked: null, running: true };
    }
    case 'resetBell': return { ...s, bellOpen: false, winner: null, blocked: null, running: false };
    case 'buzz':
      if (!s.bellOpen || s.winner !== null || s.blocked === c.team || c.index !== s.index) return s;
      return { ...s, winner: c.team, bellOpen: false, running: false, event: emit(s, 'buzz') };
    case 'wrong':
      if (s.winner === null) return s;
      return {
        ...s, blocked: s.winner, winner: null, bellOpen: s.timeLeft > 0,
        running: s.timeLeft > 0, event: emit(s, 'wrong'),
      };
    case 'timer':
      if (s.running) return { ...s, running: false };
      return { ...s, running: true, timeLeft: s.timeLeft > 0 ? s.timeLeft : s.duration };
    case 'tick': {
      if (!s.running) return s;
      const timeLeft = Math.max(0, s.timeLeft - 1);
      if (timeLeft > 0) return { ...s, timeLeft };
      return { ...s, timeLeft, running: false, bellOpen: false, event: emit(s, 'wrong') };
    }
    case 'award':
      if (s.awards[s.index] !== undefined) return s;
      return {
        ...s, teams: addScore(s.teams, c.team, 10), awards: { ...s.awards, [s.index]: c.team },
        running: false, bellOpen: false, winner: null, blocked: null, event: emit(s, 'correct'),
      };
    case 'undo': {
      const team = s.awards[s.index];
      if (team === undefined) return s;
      const awards = { ...s.awards };
      delete awards[s.index];
      return { ...s, awards, teams: addScore(s.teams, team, -10) };
    }
    case 'go': {
      const index = Math.min(puzzles.length - 1, Math.max(0, s.index + c.step));
      return index === s.index ? s : { ...s, ...freshRound(s), index };
    }
    case 'duration': {
      const duration = Math.min(180, Math.max(10, c.seconds));
      return { ...s, duration, timeLeft: duration, running: false };
    }
    case 'resetScores':
      return { ...s, teams: s.teams.map((t) => ({ ...t, score: 0 })) as [Team, Team], awards: {} };
    case 'restart': {
      const teams = s.teams.map((t) => ({ ...t, score: 0 })) as [Team, Team];
      return { ...createState(teams, s.duration), labels: s.labels, event: { id: s.event.id, kind: 'none' } };
    }
  }
}

export interface Presence { host: boolean; players: [number, number] }

export function useTvRoom(room: string) {
  const [state, setState] = useState(() => loadState(room));
  const [presence, setPresence] = useState<Presence>({ host: false, players: [0, 0] });
  const [connected, setConnected] = useState(false);
  const stateRef = useRef(state);
  const linkRef = useRef<Link | null>(null);
  const seen = useRef(new Map<string, { role: 'host' | 'player'; team: TeamId | null; at: number }>());

  const publish = useCallback(() => {
    const hostOnline = [...seen.current.values()].some((c) => c.role === 'host');
    linkRef.current?.send({ kind: 'state', state: stateRef.current, hostOnline });
  }, []);

  const dispatch = useCallback((cmd: Command | { type: 'tick' }) => {
    const next = reduce(stateRef.current, cmd);
    if (next === stateRef.current) return;
    stateRef.current = next;
    setState(next);
    saveState(room, next);
    publish();
  }, [room, publish]);

  useEffect(() => {
    const refresh = () => {
      const now = Date.now();
      for (const [id, c] of seen.current) if (now - c.at > 7000) seen.current.delete(id);
      const all = [...seen.current.values()];
      const count = (t: TeamId) => all.filter((c) => c.role === 'player' && c.team === t).length;
      setPresence({ host: all.some((c) => c.role === 'host'), players: [count(0), count(1)] });
    };
    linkRef.current = connect(room, (m: Message) => {
      if (m.kind === 'cmd') dispatch(m.cmd);
      if (m.kind === 'hello') {
        const isNew = !seen.current.has(m.id);
        seen.current.set(m.id, { role: m.role, team: m.team, at: Date.now() });
        refresh();
        if (isNew) publish();
      }
    }, setConnected);
    const beat = setInterval(() => { refresh(); publish(); }, 2000);
    return () => { clearInterval(beat); linkRef.current?.close(); };
  }, [room, dispatch, publish]);

  useEffect(() => {
    if (!state.running) return;
    const timer = setInterval(() => dispatch({ type: 'tick' }), 1000);
    return () => clearInterval(timer);
  }, [state.running, dispatch]);

  return { state, presence, connected };
}

/** للمقدم واللاعبين: يستقبلون الحالة ويرسلون الأوامر */
export function useClient(room: string, role: 'host' | 'player', team: TeamId | null) {
  const [state, setState] = useState<GameState | null>(null);
  const [online, setOnline] = useState(false);
  const linkRef = useRef<Link | null>(null);
  const me = useRef({ id: Math.random().toString(36).slice(2), role, team });
  me.current.team = team;
  const lastState = useRef(0);

  const hello = useCallback(() => linkRef.current?.send({ kind: 'hello', ...me.current }), []);

  useEffect(() => {
    linkRef.current = connect(room, (m) => {
      if (m.kind !== 'state') return;
      lastState.current = Date.now();
      setState(m.state);
      setOnline(true);
    }, (ok) => { if (ok) hello(); });
    hello();
    const beat = setInterval(() => {
      hello();
      if (Date.now() - lastState.current > 6000) setOnline(false);
    }, 2000);
    return () => { clearInterval(beat); linkRef.current?.close(); };
  }, [room, hello]);

  useEffect(() => { hello(); }, [team, hello]);

  const send = useCallback((cmd: Command) => linkRef.current?.send({ kind: 'cmd', cmd }), []);
  return { state, online, send };
}

export const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
