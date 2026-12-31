import { useSyncExternalStore } from "react";

export type GameId = "laboratorio" | "prisao-interior" | "batalha-interior";
export interface GameContext {
  game: GameId;
  route: string;
  roomId: string;
  roomTitle: string;
  stage: string;
  stageTitle: string;
  /** Only authored text currently visible. Never player notes or a DOM scrape. */
  text: string;
}
export type VoiceStatus = "idle" | "listening" | "thinking" | "speaking" | "needs-play" | "error";
type Action = "talk" | "read" | "explain" | "stop";
type Snapshot = { context: GameContext | null; paused: boolean; status: VoiceStatus };
let snapshot: Snapshot = { context: null, paused: false, status: "idle" };
let owner: symbol | null = null;
const subscribers = new Set<() => void>();
const actions = new Set<(action: Action, context: GameContext) => void>();
const emit = () => subscribers.forEach(fn => fn());
const subscribe = (fn: () => void) => { subscribers.add(fn); return () => { subscribers.delete(fn); }; };
export const getGameJarvis = () => snapshot;
export function useGameJarvis() { return useSyncExternalStore(subscribe, getGameJarvis, getGameJarvis); }
export function registerGame(ownerId: symbol, context: GameContext, paused: boolean) {
  if (owner === ownerId && snapshot.paused === paused && JSON.stringify(snapshot.context) === JSON.stringify(context)) return;
  owner = ownerId;
  snapshot = { ...snapshot, context, paused };
  emit();
}
export function unregisterGame(ownerId: symbol) {
  if (owner !== ownerId) return;
  owner = null;
  snapshot = { ...snapshot, context: null, paused: false };
  emit();
}
export function setGameVoiceStatus(status: VoiceStatus) {
  if (snapshot.status === status) return;
  snapshot = { ...snapshot, status }; emit();
}
export function onGameAction(fn: (action: Action, context: GameContext) => void) {
  actions.add(fn); return () => { actions.delete(fn); };
}
export function invokeGameAction(action: Action) {
  if (!snapshot.context || (snapshot.paused && action !== "stop")) return;
  const context = snapshot.context;
  actions.forEach(fn => fn(action, context));
}
