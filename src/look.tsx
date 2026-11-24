import { createContext, useContext, type ReactNode } from 'react';

/**
 * Which look a part draws in. `rnc` is the design system's (default). `1.5` is the live Raffle Builder dashboard as it is
 * today (read 2026-11-19), so the app can swap to the package without anyone noticing; improvements then ship in it.
 */
export type RncLookName = 'rnc' | '1.5';

const LookContext = createContext<RncLookName>('rnc');

/** Sets the look for every package part inside it. A part's own `look` prop still wins. */
export function RncLook({ look, children }: { look: RncLookName; children: ReactNode }) {
  return <LookContext.Provider value={look}>{children}</LookContext.Provider>;
}

/** The look in force: the part's own prop, else the nearest RncLook, else `rnc`. */
export function useRncLook(prop?: RncLookName): RncLookName {
  const inherited = useContext(LookContext);
  return prop ?? inherited;
}

/** The class a part adds in a look (all 1.5 styles are scoped under it). */
export const lookClass = (look: RncLookName) => (look === '1.5' ? 'is-dash15' : undefined);
