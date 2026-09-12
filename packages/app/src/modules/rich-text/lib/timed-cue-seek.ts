import type { InjectionKey } from "vue";

/** When provided (e.g. Recording surface), timed-cue clicks seek the linked player. */
export type TimedCueSeek = (seconds: number) => void;

export const TIMED_CUE_SEEK_KEY: InjectionKey<TimedCueSeek> = Symbol("timedCueSeek");
