import type { CSSProperties } from 'react';
import type { ThemePreset } from '../types';
import { getCustomerProgramGroup, SidebarProgramGroupKey } from './customerGrouping';

/**
 * Program track colors.
 *
 * Each look & feel theme carries its own set of three clearly different
 * colors (one per standard program track) plus a neutral for any other
 * track. Colors are chosen per theme so they sit well with that theme's
 * primary and accent colors while staying easy to tell apart.
 *
 * Colors are plain hex values applied inline (never Tailwind color class
 * names), because the design system re-points Tailwind's blue/amber/cyan
 * scales to calm greens and teals, which made the old track dots look alike.
 *
 * Nothing here is saved to the data file: the palette is looked up from the
 * theme preset id that the data file already stores.
 */
export type TrackPalette = Record<SidebarProgramGroupKey, string>;

const OTHER_TRACK = '#8a8778';

export const TRACK_PALETTES: Record<ThemePreset, TrackPalette> = {
  // Calm Forest (default): lake blue, harvest amber, heather plum
  emerald_green: {
    'First Year': '#3f78a8',
    'Fall Continuous': '#c07a2f',
    'Winter Continuous': '#8a5f9e',
    Other: OTHER_TRACK,
  },
  // Calm Teal: periwinkle, terracotta, golden olive
  indigo_teal: {
    'First Year': '#5468b0',
    'Fall Continuous': '#c4643a',
    'Winter Continuous': '#8f7a1f',
    Other: OTHER_TRACK,
  },
  // Industrial Navy & Amber: blue, amber, violet
  navy_amber: {
    'First Year': '#3b82f6',
    'Fall Continuous': '#f59e0b',
    'Winter Continuous': '#8b5cf6',
    Other: OTHER_TRACK,
  },
  // Steel Slate & Electric Blue: sky blue, orange, green
  slate_blue: {
    'First Year': '#0284c7',
    'Fall Continuous': '#ea580c',
    'Winter Continuous': '#16a34a',
    Other: OTHER_TRACK,
  },
  // Industrial Bronze & Ochre: steel blue, ochre, moss
  bronze_ochre: {
    'First Year': '#4f7cac',
    'Fall Continuous': '#d97706',
    'Winter Continuous': '#5f8a3a',
    Other: OTHER_TRACK,
  },
  // Midnight & Vibrant Coral: coral, amber, teal
  midnight_coral: {
    'First Year': '#f43f5e',
    'Fall Continuous': '#f59e0b',
    'Winter Continuous': '#14b8a6',
    Other: OTHER_TRACK,
  },
  // Custom colors: a general-purpose set that works with most choices
  custom: {
    'First Year': '#3b82f6',
    'Fall Continuous': '#f59e0b',
    'Winter Continuous': '#8b5cf6',
    Other: OTHER_TRACK,
  },
};

export function getTrackPalette(preset: ThemePreset | undefined): TrackPalette {
  return (preset && TRACK_PALETTES[preset]) || TRACK_PALETTES.custom;
}

/** The color for a customer's program track under the given theme. */
export function getTrackColor(program: string, preset: ThemePreset | undefined): string {
  return getTrackPalette(preset)[getCustomerProgramGroup(program)];
}

/**
 * Inline style that hands the track color to the `.track-*` CSS helpers in
 * index.css (badge, text, row stripe). Those helpers mix the color for light
 * and dark mode so the text stays readable in both.
 */
export function trackStyle(program: string, preset: ThemePreset | undefined): CSSProperties {
  return { ['--track' as string]: getTrackColor(program, preset) } as CSSProperties;
}
