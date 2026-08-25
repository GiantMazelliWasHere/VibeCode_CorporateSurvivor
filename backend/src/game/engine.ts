import type { Attributes } from "./types.js";
import { ATTRIBUTE_KEYS } from "./types.js";
import type { GameEvent } from "./eventSchema.js";

export type GameRuntimeState = {
  storyId: string;
  day: number;
  slot: number;
  attributes: Attributes;
  flags: string[];
  /** Salt for per-slot event selection (per-game UUID or legacy fallback). */
  seed: string;
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG from a numeric seed (not cryptographically secure). */
function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickSeededIndex(seed: string, day: number, slot: number, length: number): number {
  if (length <= 0) return 0;
  const h = hashString(`${seed}|${day}|${slot}`);
  const next = mulberry32(h);
  return Math.floor(next() * length);
}

export function clampAttributes(attributes: Attributes): Attributes {
  const next = { ...attributes };
  for (const key of ATTRIBUTE_KEYS) {
    const value = next[key];
    if (Number.isNaN(value)) next[key] = 0;
    next[key] = Math.max(0, Math.min(10, Math.round(value)));
  }
  return next;
}

export function mergeEffects(attributes: Attributes, effects: Record<string, number>): Attributes {
  const next = { ...attributes };
  for (const [key, delta] of Object.entries(effects)) {
    if (key in next) {
      next[key as keyof Attributes] += delta;
    }
  }
  return clampAttributes(next);
}

function hasFlag(flags: string[], flag: string): boolean {
  return flags.includes(flag);
}

export function passesConditions(
  conditions: GameEvent["conditions"],
  state: GameRuntimeState,
): boolean {
  if (!conditions) return true;

  const minAttrs = conditions.minAttributes ?? {};
  for (const [key, min] of Object.entries(minAttrs)) {
    const k = key as keyof Attributes;
    if ((state.attributes[k] ?? 0) < min) return false;
  }

  const maxAttrs = conditions.maxAttributes ?? {};
  for (const [key, max] of Object.entries(maxAttrs)) {
    const k = key as keyof Attributes;
    if ((state.attributes[k] ?? 0) > max) return false;
  }

  for (const flag of conditions.requiredFlags ?? []) {
    if (!hasFlag(state.flags, flag)) return false;
  }

  for (const flag of conditions.blockedFlags ?? []) {
    if (hasFlag(state.flags, flag)) return false;
  }

  return true;
}

export function resolveEventForState(state: GameRuntimeState, events: GameEvent[]): GameEvent {
  const candidates = events.filter(
    (event) =>
      event.storyId === state.storyId &&
      event.day === state.day &&
      event.slot === state.slot &&
      event.type === "main",
  );

  const eligible = candidates.filter((event) => passesConditions(event.conditions, state));
  if (eligible.length === 0) {
    throw new Error(
      `No unlocked main event for story=${state.storyId} day=${state.day} slot=${state.slot}`,
    );
  }

  const maxPriority = Math.max(...eligible.map((e) => e.priority));
  const bucket = eligible.filter((e) => e.priority === maxPriority).sort((a, b) => a.id.localeCompare(b.id));

  if (bucket.length === 1) return bucket[0]!;

  const idx = pickSeededIndex(state.seed, state.day, state.slot, bucket.length);
  return bucket[idx]!;
}

export function filterPublicOptions(event: GameEvent, state: GameRuntimeState) {
  return event.options.filter((option) => passesConditions(option.conditions, state));
}

export function advanceDaySlot(day: number, slot: number): { day: number; slot: number } {
  if (slot < 3) return { day, slot: slot + 1 };
  return { day: day + 1, slot: 1 };
}

export function applyFlags(flags: string[], setFlags?: string[], clearFlags?: string[]): string[] {
  const set = new Set(flags);
  for (const f of clearFlags ?? []) set.delete(f);
  for (const f of setFlags ?? []) set.add(f);
  return [...set].sort();
}
