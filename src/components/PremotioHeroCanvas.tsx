import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import heroAtlasHiResUrl from '../assets/images/hero_atlas_32.webp';

// Fast preloaded 2K atlas (384 KB, 4x less VRAM/decode time) for instant first paint;
// Retina desktop silently upgrades to the 4K atlas once idle.
const FAST_ATLAS_URL = '/hero-atlas-2k.webp';

// Atlas geometry: 4096x2048 WebP, 8 cols x 4 rows, each 512x512 cell holds a 496x496 image with 8px edge-extended border
const ATLAS_COLS = 8;
const ATLAS_ROWS = 4;
const ATLAS_CELL_PX = 512;
const ATLAS_PAD_PX = 8;
const ATLAS_W = ATLAS_COLS * ATLAS_CELL_PX; // 4096
const ATLAS_H = ATLAS_ROWS * ATLAS_CELL_PX; // 2048
const ATLAS_INNER_W = (ATLAS_CELL_PX - ATLAS_PAD_PX * 2) / ATLAS_W;
const ATLAS_INNER_H = (ATLAS_CELL_PX - ATLAS_PAD_PX * 2) / ATLAS_H;

function getAtlasRect(index: number): [number, number, number, number] {
  const col = index % ATLAS_COLS;
  const row = Math.floor(index / ATLAS_COLS);
  const uMin = (col * ATLAS_CELL_PX + ATLAS_PAD_PX) / ATLAS_W;
  // WebGL flipY=true maps row 0 to the top of V space (v near 1.0)
  const vMin = 1 - ((row + 1) * ATLAS_CELL_PX - ATLAS_PAD_PX) / ATLAS_H;
  return [uMin, vMin, ATLAS_INNER_W, ATLAS_INNER_H];
}

type OpticalTier = 'sharp' | 'mid' | 'streak';

interface CardConfig {
  /** Atlas cell index 0..31 (0..15 = sector_v2, 16..31 = refined sector_v3) */
  atlasIdx: number;
  tier: OpticalTier;
  /** Initial normalized screen anchor [-1..1] */
  nx: number;
  ny: number;
  /** Depth z in world units */
  z: number;
  /** Base card height relative to viewport world height */
  size: number;
  /** Initial roll angle in radians */
  roll: number;
  /** Base velocity direction & speed (in normalized viewport units/sec) */
  vx: number;
  vy: number;
  /** Harmonic current frequencies and phases */
  freqX: number;
  freqY: number;
  phase: number;
  /** Rotational spin rate */
  spin: number;
  /** Gentle 3D tilt wobble */
  tiltAmp: number;
  /** Optical exaggeration factor */
  blurScale: number;
  chromaScale: number;
  bendScale: number;
  opacity: number;
}

const CARD_CONFIGS: readonly CardConfig[] = [
  // ── 4 Sharp Editorial Anchor Cards (Series 1) — crisp dark/rich readable prints ──
  {
    atlasIdx: 0, // v2 membership
    tier: 'sharp',
    nx: -0.78,
    ny: 0.42,
    z: 0.25,
    size: 0.25,
    roll: -0.13,
    vx: 0.095,
    vy: 0.036,
    freqX: 0.24,
    freqY: 0.18,
    phase: 0.4,
    spin: 0.04,
    tiltAmp: 0.13,
    blurScale: 0.22,
    chromaScale: 0.46,
    bendScale: 0.3,
    opacity: 0.99,
  },
  {
    atlasIdx: 3, // v2 pos_dining
    tier: 'sharp',
    nx: 0.76,
    ny: -0.12,
    z: 0.42,
    size: 0.27,
    roll: 0.11,
    vx: -0.088,
    vy: 0.032,
    freqX: 0.2,
    freqY: 0.25,
    phase: 1.7,
    spin: -0.036,
    tiltAmp: 0.15,
    blurScale: 0.2,
    chromaScale: 0.42,
    bendScale: 0.28,
    opacity: 0.99,
  },
  {
    atlasIdx: 12, // v2 education
    tier: 'sharp',
    nx: -0.44,
    ny: -0.36,
    z: 0.2,
    size: 0.24,
    roll: 0.09,
    vx: 0.082,
    vy: -0.034,
    freqX: 0.25,
    freqY: 0.17,
    phase: 3.1,
    spin: 0.032,
    tiltAmp: 0.13,
    blurScale: 0.24,
    chromaScale: 0.48,
    bendScale: 0.32,
    opacity: 0.98,
  },
  {
    atlasIdx: 14, // v2 real_estate
    tier: 'sharp',
    nx: 0.46,
    ny: -0.54,
    z: 0.06,
    size: 0.26,
    roll: -0.09,
    vx: -0.092,
    vy: -0.028,
    freqX: 0.22,
    freqY: 0.24,
    phase: 4.9,
    spin: -0.03,
    tiltAmp: 0.14,
    blurScale: 0.22,
    chromaScale: 0.44,
    bendScale: 0.3,
    opacity: 0.98,
  },

  // ── 6 Mid-Current Glass Cards (Series 1) — kinetic curved flow + luminous prism edge ──
  {
    atlasIdx: 1, // v2 salon
    tier: 'mid',
    nx: -0.22,
    ny: 0.64,
    z: -0.78,
    size: 0.23,
    roll: 0.24,
    vx: 0.22,
    vy: 0.11,
    freqX: 0.32,
    freqY: 0.28,
    phase: 0.9,
    spin: 0.088,
    tiltAmp: 0.24,
    blurScale: 0.85,
    chromaScale: 1.05,
    bendScale: 0.68,
    opacity: 0.92,
  },
  {
    atlasIdx: 2, // v2 medical
    tier: 'mid',
    nx: 0.58,
    ny: 0.56,
    z: -0.48,
    size: 0.22,
    roll: -0.22,
    vx: -0.195,
    vy: 0.094,
    freqX: 0.28,
    freqY: 0.34,
    phase: 2.3,
    spin: -0.072,
    tiltAmp: 0.22,
    blurScale: 0.8,
    chromaScale: 0.98,
    bendScale: 0.62,
    opacity: 0.93,
  },
  {
    atlasIdx: 5, // v2 wholesale
    tier: 'mid',
    nx: -0.74,
    ny: -0.72,
    z: -0.95,
    size: 0.24,
    roll: 0.19,
    vx: 0.23,
    vy: -0.088,
    freqX: 0.34,
    freqY: 0.24,
    phase: 3.9,
    spin: 0.068,
    tiltAmp: 0.21,
    blurScale: 0.92,
    chromaScale: 1.08,
    bendScale: 0.72,
    opacity: 0.9,
  },
  {
    atlasIdx: 8, // v2 logistics
    tier: 'mid',
    nx: 0.12,
    ny: 0.46,
    z: -0.64,
    size: 0.24,
    roll: -0.34,
    vx: -0.21,
    vy: -0.118,
    freqX: 0.28,
    freqY: 0.31,
    phase: 5.4,
    spin: -0.078,
    tiltAmp: 0.26,
    blurScale: 0.96,
    chromaScale: 1.12,
    bendScale: 0.76,
    opacity: 0.9,
  },
  {
    atlasIdx: 11, // v2 agency
    tier: 'mid',
    nx: 0.96,
    ny: 0.32,
    z: -1.12,
    size: 0.23,
    roll: 0.16,
    vx: -0.24,
    vy: 0.074,
    freqX: 0.3,
    freqY: 0.25,
    phase: 1.15,
    spin: 0.07,
    tiltAmp: 0.23,
    blurScale: 0.88,
    chromaScale: 1.06,
    bendScale: 0.72,
    opacity: 0.9,
  },
  {
    atlasIdx: 15, // v2 legal
    tier: 'mid',
    nx: -1.04,
    ny: -0.18,
    z: -0.86,
    size: 0.22,
    roll: -0.18,
    vx: 0.215,
    vy: 0.102,
    freqX: 0.26,
    freqY: 0.32,
    phase: 4.15,
    spin: -0.062,
    tiltAmp: 0.2,
    blurScale: 0.82,
    chromaScale: 1.0,
    bendScale: 0.65,
    opacity: 0.92,
  },

  // ── 6 High-Velocity Optical Streak Cards (Series 1) — ghosted prism smears racing through center ──
  {
    atlasIdx: 4, // v2 rental_venue
    tier: 'streak',
    nx: -0.1,
    ny: 0.22,
    z: -0.32,
    size: 0.21,
    roll: 0.42,
    vx: 0.42,
    vy: 0.21,
    freqX: 0.44,
    freqY: 0.38,
    phase: 0.25,
    spin: 0.13,
    tiltAmp: 0.32,
    blurScale: 1.55,
    chromaScale: 1.68,
    bendScale: 1.02,
    opacity: 0.82,
  },
  {
    atlasIdx: 6, // v2 auto
    tier: 'streak',
    nx: 0.26,
    ny: 0.08,
    z: -1.35,
    size: 0.21,
    roll: -0.46,
    vx: -0.39,
    vy: 0.185,
    freqX: 0.41,
    freqY: 0.46,
    phase: 2.05,
    spin: -0.14,
    tiltAmp: 0.31,
    blurScale: 1.5,
    chromaScale: 1.6,
    bendScale: 0.98,
    opacity: 0.78,
  },
  {
    atlasIdx: 7, // v2 manufacturing
    tier: 'streak',
    nx: -0.58,
    ny: 0.18,
    z: 0.32,
    size: 0.2,
    roll: 0.31,
    vx: 0.44,
    vy: -0.22,
    freqX: 0.45,
    freqY: 0.34,
    phase: 3.55,
    spin: 0.115,
    tiltAmp: 0.34,
    blurScale: 1.62,
    chromaScale: 1.72,
    bendScale: 1.08,
    opacity: 0.82,
  },
  {
    atlasIdx: 9, // v2 construction
    tier: 'streak',
    nx: 0.04,
    ny: -0.64,
    z: -0.18,
    size: 0.22,
    roll: -0.27,
    vx: 0.36,
    vy: 0.195,
    freqX: 0.38,
    freqY: 0.44,
    phase: 4.75,
    spin: -0.12,
    tiltAmp: 0.28,
    blurScale: 1.48,
    chromaScale: 1.58,
    bendScale: 0.94,
    opacity: 0.84,
  },
  {
    atlasIdx: 10, // v2 agriculture
    tier: 'streak',
    nx: 0.68,
    ny: 1.02,
    z: -1.6,
    size: 0.22,
    roll: 0.38,
    vx: -0.43,
    vy: -0.18,
    freqX: 0.4,
    freqY: 0.32,
    phase: 1.45,
    spin: 0.11,
    tiltAmp: 0.27,
    blurScale: 1.52,
    chromaScale: 1.64,
    bendScale: 0.96,
    opacity: 0.78,
  },
  {
    atlasIdx: 13, // v2 freelance
    tier: 'streak',
    nx: -0.34,
    ny: -1.04,
    z: -1.45,
    size: 0.21,
    roll: -0.35,
    vx: 0.41,
    vy: 0.23,
    freqX: 0.43,
    freqY: 0.39,
    phase: 5.95,
    spin: -0.125,
    tiltAmp: 0.3,
    blurScale: 1.54,
    chromaScale: 1.62,
    bendScale: 1.0,
    opacity: 0.78,
  },

  // ── Series 2 (16 refined alternate scenes — atlas indices 16..31) ──
  {
    atlasIdx: 16, // v3 membership (lap pool reception)
    tier: 'sharp',
    nx: 0.32,
    ny: 0.86,
    z: 0.18,
    size: 0.23,
    roll: 0.07,
    vx: -0.095,
    vy: -0.042,
    freqX: 0.23,
    freqY: 0.2,
    phase: 0.72,
    spin: -0.032,
    tiltAmp: 0.14,
    blurScale: 0.24,
    chromaScale: 0.46,
    bendScale: 0.32,
    opacity: 0.98,
  },
  {
    atlasIdx: 17, // v3 salon (apothecary wash bar)
    tier: 'mid',
    nx: -1.32,
    ny: 0.62,
    z: -0.58,
    size: 0.22,
    roll: -0.17,
    vx: 0.23,
    vy: -0.084,
    freqX: 0.32,
    freqY: 0.27,
    phase: 2.85,
    spin: 0.074,
    tiltAmp: 0.22,
    blurScale: 0.86,
    chromaScale: 1.04,
    bendScale: 0.68,
    opacity: 0.91,
  },
  {
    atlasIdx: 18, // v3 medical (slit-lamp exam room)
    tier: 'sharp',
    nx: 1.28,
    ny: -0.58,
    z: 0.12,
    size: 0.23,
    roll: 0.1,
    vx: -0.092,
    vy: 0.044,
    freqX: 0.23,
    freqY: 0.18,
    phase: 4.35,
    spin: 0.03,
    tiltAmp: 0.13,
    blurScale: 0.22,
    chromaScale: 0.44,
    bendScale: 0.3,
    opacity: 0.98,
  },
  {
    atlasIdx: 19, // v3 pos_dining (emerald zellige espresso pass)
    tier: 'streak',
    nx: -0.92,
    ny: -1.32,
    z: -0.22,
    size: 0.2,
    roll: -0.29,
    vx: 0.4,
    vy: 0.21,
    freqX: 0.41,
    freqY: 0.36,
    phase: 1.55,
    spin: 0.12,
    tiltAmp: 0.31,
    blurScale: 1.52,
    chromaScale: 1.66,
    bendScale: 1.02,
    opacity: 0.82,
  },
  {
    atlasIdx: 20, // v3 rental_venue (cobalt rooftop banquet terrace)
    tier: 'mid',
    nx: 1.26,
    ny: 0.94,
    z: -0.88,
    size: 0.22,
    roll: 0.21,
    vx: -0.21,
    vy: -0.106,
    freqX: 0.3,
    freqY: 0.26,
    phase: 5.15,
    spin: -0.068,
    tiltAmp: 0.23,
    blurScale: 0.92,
    chromaScale: 1.1,
    bendScale: 0.72,
    opacity: 0.91,
  },
  {
    atlasIdx: 21, // v3 wholesale (loading bay fabric bolts)
    tier: 'streak',
    nx: 0.48,
    ny: -1.38,
    z: -1.25,
    size: 0.21,
    roll: 0.34,
    vx: -0.41,
    vy: 0.22,
    freqX: 0.39,
    freqY: 0.42,
    phase: 3.35,
    spin: -0.115,
    tiltAmp: 0.3,
    blurScale: 1.48,
    chromaScale: 1.58,
    bendScale: 0.98,
    opacity: 0.8,
  },
  {
    atlasIdx: 22, // v3 auto (rust-red detailing & tire bay)
    tier: 'mid',
    nx: -0.58,
    ny: 1.38,
    z: -0.44,
    size: 0.21,
    roll: 0.16,
    vx: 0.205,
    vy: -0.114,
    freqX: 0.29,
    freqY: 0.34,
    phase: 1.18,
    spin: -0.076,
    tiltAmp: 0.22,
    blurScale: 0.84,
    chromaScale: 1.02,
    bendScale: 0.66,
    opacity: 0.92,
  },
  {
    atlasIdx: 23, // v3 manufacturing (cobalt & terracotta ceramic studio)
    tier: 'sharp',
    nx: 1.04,
    ny: -1.16,
    z: 0.28,
    size: 0.22,
    roll: -0.08,
    vx: -0.094,
    vy: 0.048,
    freqX: 0.22,
    freqY: 0.25,
    phase: 3.74,
    spin: 0.032,
    tiltAmp: 0.14,
    blurScale: 0.24,
    chromaScale: 0.46,
    bendScale: 0.32,
    opacity: 0.98,
  },
  {
    atlasIdx: 24, // v3 logistics (blue-hour dawn sorting cages)
    tier: 'streak',
    nx: -1.44,
    ny: -0.52,
    z: -1.08,
    size: 0.2,
    roll: 0.37,
    vx: 0.43,
    vy: 0.19,
    freqX: 0.42,
    freqY: 0.34,
    phase: 5.02,
    spin: 0.12,
    tiltAmp: 0.31,
    blurScale: 1.54,
    chromaScale: 1.68,
    bendScale: 1.02,
    opacity: 0.8,
  },
  {
    atlasIdx: 25, // v3 construction (terrazzo interior renovation)
    tier: 'mid',
    nx: 1.46,
    ny: 0.22,
    z: -0.68,
    size: 0.21,
    roll: -0.21,
    vx: -0.22,
    vy: 0.088,
    freqX: 0.32,
    freqY: 0.25,
    phase: 2.12,
    spin: -0.068,
    tiltAmp: 0.21,
    blurScale: 0.88,
    chromaScale: 1.06,
    bendScale: 0.7,
    opacity: 0.91,
  },
  {
    atlasIdx: 26, // v3 agriculture (golden hillside clementine harvest)
    tier: 'streak',
    nx: -0.16,
    ny: 1.46,
    z: 0.04,
    size: 0.2,
    roll: -0.32,
    vx: 0.38,
    vy: -0.205,
    freqX: 0.38,
    freqY: 0.44,
    phase: 0.64,
    spin: -0.11,
    tiltAmp: 0.29,
    blurScale: 1.46,
    chromaScale: 1.58,
    bendScale: 0.96,
    opacity: 0.82,
  },
  {
    atlasIdx: 27, // v3 agency (concrete color-swatch pin-up wall)
    tier: 'sharp',
    nx: -1.62,
    ny: 1.08,
    z: 0.22,
    size: 0.22,
    roll: -0.06,
    vx: 0.096,
    vy: -0.046,
    freqX: 0.22,
    freqY: 0.21,
    phase: 0.88,
    spin: 0.032,
    tiltAmp: 0.14,
    blurScale: 0.22,
    chromaScale: 0.44,
    bendScale: 0.3,
    opacity: 0.98,
  },
  {
    atlasIdx: 28, // v3 education (courtyard library & citrus doors)
    tier: 'mid',
    nx: 1.66,
    ny: 1.28,
    z: -0.58,
    size: 0.21,
    roll: 0.18,
    vx: -0.215,
    vy: -0.104,
    freqX: 0.3,
    freqY: 0.25,
    phase: 2.66,
    spin: -0.066,
    tiltAmp: 0.22,
    blurScale: 0.84,
    chromaScale: 1.04,
    bendScale: 0.68,
    opacity: 0.91,
  },
  {
    atlasIdx: 29, // v3 freelance (terracotta awning rooftop camera table)
    tier: 'streak',
    nx: 1.58,
    ny: -1.42,
    z: -1.12,
    size: 0.2,
    roll: -0.31,
    vx: -0.4,
    vy: 0.195,
    freqX: 0.39,
    freqY: 0.36,
    phase: 4.18,
    spin: 0.118,
    tiltAmp: 0.3,
    blurScale: 1.5,
    chromaScale: 1.64,
    bendScale: 0.98,
    opacity: 0.8,
  },
  {
    atlasIdx: 30, // v3 real_estate (bougainvillea villa courtyard tour)
    tier: 'mid',
    nx: -1.56,
    ny: -1.48,
    z: -0.78,
    size: 0.21,
    roll: 0.22,
    vx: 0.22,
    vy: 0.112,
    freqX: 0.28,
    freqY: 0.32,
    phase: 5.54,
    spin: -0.072,
    tiltAmp: 0.23,
    blurScale: 0.9,
    chromaScale: 1.08,
    bendScale: 0.72,
    opacity: 0.91,
  },
  {
    atlasIdx: 31, // v3 legal (sunlit walnut archive & brass ladder)
    tier: 'sharp',
    nx: 0.04,
    ny: -1.62,
    z: 0.15,
    size: 0.22,
    roll: 0.05,
    vx: -0.084,
    vy: 0.054,
    freqX: 0.21,
    freqY: 0.25,
    phase: 1.92,
    spin: -0.028,
    tiltAmp: 0.13,
    blurScale: 0.22,
    chromaScale: 0.42,
    bendScale: 0.3,
    opacity: 0.98,
  },
];

// Calm static perimeter scatter for prefers-reduced-motion
const REDUCED_MOTION_ANCHORS: ReadonlyArray<{ nx: number; ny: number; z: number; size: number; roll: number }> = [
  { nx: -0.84, ny: -0.14, z: -0.5, size: 0.2, roll: -0.08 },
  { nx: -0.62, ny: -0.58, z: -0.9, size: 0.18, roll: 0.07 },
  { nx: -0.14, ny: -0.06, z: -0.4, size: 0.2, roll: -0.04 },
  { nx: 0.82, ny: -0.22, z: -0.3, size: 0.21, roll: 0.06 },
  { nx: 0.18, ny: 0.08, z: -0.7, size: 0.19, roll: 0.05 },
  { nx: -0.92, ny: -0.72, z: -1.4, size: 0.17, roll: -0.06 },
  { nx: 0.88, ny: -0.74, z: -1.3, size: 0.18, roll: -0.05 },
  { nx: -0.02, ny: 0.72, z: -1.2, size: 0.17, roll: 0.08 },
  { nx: 0.04, ny: -0.82, z: -1.5, size: 0.16, roll: -0.04 },
  { nx: -0.38, ny: 0.68, z: -1.6, size: 0.16, roll: -0.07 },
  { nx: 0.42, ny: 0.74, z: -1.7, size: 0.16, roll: 0.06 },
  { nx: -0.52, ny: 0.06, z: -1.1, size: 0.18, roll: 0.04 },
  { nx: 0.56, ny: 0.02, z: -1.0, size: 0.17, roll: -0.05 },
  { nx: -0.76, ny: 0.82, z: -1.9, size: 0.15, roll: 0.05 },
  { nx: 0.76, ny: 0.84, z: -1.8, size: 0.15, roll: -0.04 },
  { nx: 0.34, ny: -0.28, z: -1.4, size: 0.16, roll: 0.03 },
  { nx: -0.34, ny: 0.18, z: -1.2, size: 0.17, roll: 0.06 },
  { nx: 0.38, ny: 0.24, z: -1.1, size: 0.17, roll: -0.07 },
  { nx: -0.28, ny: -0.38, z: -1.35, size: 0.16, roll: -0.05 },
  { nx: 0.64, ny: -0.48, z: -1.55, size: 0.16, roll: 0.04 },
  { nx: -0.74, ny: -0.36, z: -1.65, size: 0.15, roll: -0.06 },
  { nx: 0.2, ny: 0.52, z: -1.45, size: 0.16, roll: 0.05 },
  { nx: -0.48, ny: -0.18, z: -1.5, size: 0.15, roll: 0.04 },
  { nx: 0.12, ny: -0.52, z: -1.6, size: 0.15, roll: -0.05 },
  { nx: 0.72, ny: 0.32, z: -1.7, size: 0.15, roll: 0.06 },
  { nx: -0.2, ny: 0.38, z: -1.8, size: 0.14, roll: -0.04 },
  { nx: 0.48, ny: -0.14, z: -1.5, size: 0.15, roll: 0.05 },
  { nx: -0.96, ny: 0.28, z: -1.6, size: 0.15, roll: -0.05 },
  { nx: 0.96, ny: 0.24, z: -1.55, size: 0.15, roll: 0.06 },
  { nx: -0.58, ny: 0.46, z: -1.85, size: 0.14, roll: 0.04 },
  { nx: 0.6, ny: 0.56, z: -1.9, size: 0.14, roll: -0.04 },
  { nx: -0.08, ny: -0.34, z: -1.75, size: 0.14, roll: 0.05 },
];

const VERTEX_SHADER = /* glsl */ `
  attribute vec4 aAtlasRect;
  attribute vec2 aVelDir;
  attribute vec4 aDeformParams;  // x: bend, y: twist, z: wave, w: time
  attribute vec4 aGridParams;    // x: cornerRadius, y: gridMix, z: opacity, w: contrastBoost
  attribute vec4 aOpticalParams; // x: blur, y: chroma, z: innerSpan, w: whiteWash
  attribute float aCardAspect;
  attribute float aPrintReveal;  // 0: feeding from print slit, 1: flat & fully printed out

  varying vec2 vUv;
  varying vec4 vAtlasRect;
  varying vec2 vVelDir;
  varying vec4 vGridParams;
  varying vec4 vOpticalParams;
  varying vec3 vWorldPos;
  varying float vCardAspect;
  varying float vPrintReveal;

  void main() {
    vUv = uv;
    vAtlasRect = aAtlasRect;
    vVelDir = aVelDir;
    vGridParams = aGridParams;
    vOpticalParams = aOpticalParams;
    vCardAspect = aCardAspect;
    vPrintReveal = aPrintReveal;

    vec3 pos = position;
    pos.x *= aCardAspect;

    // Map deformation coordinates onto the inner photo area so bleed padding curls smoothly with it
    float innerSpan = max(0.25, aOpticalParams.z);
    vec2 c = (uv - 0.5) / innerSpan;
    vec2 cClamped = clamp(c, vec2(-0.65), vec2(0.65));

    vec2 radialAxis = normalize(aVelDir + vec2(0.0001));
    float along = dot(cClamped, radialAxis);
    vec2 perpDir = vec2(-radialAxis.y, radialAxis.x);
    float across = dot(cClamped, perpDir);

    // Subtle directional paper-feed stretch + one-way roller curl while sliding out of the print slot
    float rollerAmt = (1.0 - smoothstep(0.0, 1.0, aPrintReveal)) * (1.0 - aGridParams.y);
    float alongPos = dot(pos.xy, radialAxis);
    pos.xy += radialAxis * (alongPos * rollerAmt * 0.16);

    float arch = (across * across * 1.8) - (along * along * 1.0);
    float curl = arch * aDeformParams.x * 0.17;
    float trailMask = 1.0 - smoothstep(-0.48, 0.36, along);
    float rollerCurl = -trailMask * trailMask * rollerAmt * 0.36;
    float twist = (cClamped.x * cClamped.y) * aDeformParams.y * 0.2;

    float edgeMask = 1.0 - smoothstep(-0.5, -0.08, along);
    float ripple = sin(along * 5.2 - aDeformParams.w * 2.0 + across * 2.0) * aDeformParams.z * edgeMask * 0.018;

    pos.z += curl + rollerCurl + twist + ripple;

    vec4 worldPos = modelMatrix * instanceMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Premotio-authentic single-pass optical card shader:
// - Outside the distortion ring & settled 3D mosaic take a single razor-sharp lookup.
// - While crossing the invisible radial ring, cards integrate a tight mip-filtered Gaussian shutter smear
//   (zero barcode stripes!) with warm coral-amber leading <-> crisp photo core <-> cool sky-cyan trailing.
function createCardFragmentShader(tapHalfCount: number): string {
  return /* glsl */ `
    uniform sampler2D uAtlas;
    uniform float uLoaded;
    uniform float uClipMode; // 0 = desktop LTR (x <= limit), 1 = desktop RTL (x >= limit), 2 = mobile (y >= limit)
    uniform float uClipLimit;
    uniform float uHasMips;  // 1.0 on hardware GL (enables velvety mip LOD bias), 0.0 on software GL

    varying vec2 vUv;
    varying vec4 vAtlasRect;
    varying vec2 vVelDir;
    varying vec4 vGridParams;    // x: cornerRadius, y: gridMix, z: opacity, w: contrastBoost
    varying vec4 vOpticalParams; // x: blur, y: chroma, z: innerSpan, w: whiteWash
    varying vec3 vWorldPos;
    varying float vCardAspect;
    varying float vPrintReveal;

    float roundedCardMask(vec2 uv, float radius, float cardAspect) {
      if (uv.x < -0.02 || uv.x > 1.02 || uv.y < -0.02 || uv.y > 1.02) return 0.0;
      if (radius <= 0.001) {
        float ex = smoothstep(0.0, 0.01, uv.x) * (1.0 - smoothstep(0.99, 1.0, uv.x));
        float ey = smoothstep(0.0, 0.009, uv.y) * (1.0 - smoothstep(0.991, 1.0, uv.y));
        return ex * ey;
      }
      vec2 aspectUv = (uv - 0.5) * vec2(cardAspect, 1.0);
      vec2 halfSize = vec2(cardAspect * 0.5, 0.5) - vec2(radius);
      vec2 q = abs(aspectUv) - halfSize;
      float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
      return 1.0 - smoothstep(-0.008, 0.008, dist);
    }

    vec3 sampleAtlasColor(vec2 cardUv, float contrastBoost, float cardAspect, float lodBias) {
      // Cover-crop square atlas cell cleanly to each card's editorial aspect ratio (zero stretching!)
      vec2 cropUv = cardUv - 0.5;
      if (cardAspect >= 1.0) {
        cropUv.y /= max(1.0, cardAspect);
      } else {
        cropUv.x *= clamp(cardAspect, 0.45, 1.0);
      }
      cropUv += 0.5;
      // Extra margin proportional to mip bias prevents any cross-cell atlas bleeding
      float pad = 0.005 + lodBias * 0.004;
      vec2 atlasUv = vAtlasRect.xy + clamp(cropUv, pad, 1.0 - pad) * vAtlasRect.zw;
      vec3 c = texture2D(uAtlas, atlasUv, lodBias).rgb;
      return clamp((c - vec3(0.32)) * (1.0 + contrastBoost) + vec3(0.32), 0.0, 1.0);
    }

    void main() {
      float uCornerRadius = vGridParams.x;
      float uGridMix = vGridParams.y;
      float uOpacity = vGridParams.z;
      float uContrastBoost = vGridParams.w;

      float blurAmt = vOpticalParams.x;
      float chromaAmt = vOpticalParams.y;
      float innerSpan = max(0.25, vOpticalParams.z);
      float whiteWash = vOpticalParams.w;

      // Optional split-screen seam clipping (used on mobile upper-half split; desktop stays uncut & intact)
      float clipMask = 1.0;
      if (uGridMix > 0.001 && uClipMode > -0.5) {
        float rawClip = 1.0;
        if (uClipMode < 0.5) {
          rawClip = 1.0 - smoothstep(uClipLimit - 0.04, uClipLimit + 0.06, vWorldPos.x);
        } else if (uClipMode < 1.5) {
          rawClip = smoothstep(uClipLimit - 0.06, uClipLimit + 0.04, vWorldPos.x);
        } else {
          rawClip = smoothstep(uClipLimit - 0.08, uClipLimit + 0.06, vWorldPos.y);
        }
        clipMask = mix(1.0, rawClip, smoothstep(0.28, 0.78, uGridMix));
        if (clipMask < 0.004) discard;
      }

      // Map expanded bleed-quad UV into normalized inner photo UV [0..1]
      vec2 cardUv = (vUv - 0.5) / innerSpan + 0.5;
      vec2 dir = normalize(vVelDir + vec2(0.0001));

      // Directional "printer / instant-camera feed" reveal: leading edge (along01 = 1) emerges first,
      // sweeping softly backward until the entire sheet is fully developed & crisp.
      float printReveal = clamp(vPrintReveal, 0.0, 1.0);
      float halfExtent = 0.5 * (abs(dir.x) * vCardAspect + abs(dir.y));
      float localAlong = dot((cardUv - 0.5) * vec2(vCardAspect, 1.0), dir);
      float along01 = clamp(0.5 + localAlong / max(0.35, halfExtent * 2.0), 0.0, 1.0);
      float printEdge = mix(1.18, -0.34, smoothstep(0.0, 0.92, printReveal));
      float feedMask = smoothstep(printEdge - 0.30, printEdge + 0.28, along01);
      feedMask = mix(feedMask, 1.0, smoothstep(0.88, 1.0, printReveal));
      float feedFade = smoothstep(0.0, 0.16, printReveal);
      float printMask = mix(feedMask * feedFade, 1.0, smoothstep(0.90, 1.0, printReveal));
      if (printMask < 0.004) discard;

      // Light airy developing wash strictly on the emerging trailing lip — keeps prism colors vivid & glassy!
      float developWash = clamp(whiteWash + (1.0 - feedMask) * 0.14 * (1.0 - printReveal), 0.0, 0.28);

      // Fast razor-sharp single lookup path for every card outside the distortion ring & settled 3D mosaic
      if (blurAmt < 0.008 && chromaAmt < 0.008 && printReveal > 0.995) {
        float baseMask = roundedCardMask(cardUv, uCornerRadius, vCardAspect);
        if (baseMask < 0.004) discard;
        vec3 color = sampleAtlasColor(cardUv, uContrastBoost, vCardAspect, 0.0);
        // Subtle tactile photographic edge definition over pure #FFFFFF paper
        float edgeMax = max(abs(cardUv.x - 0.5), abs(cardUv.y - 0.5));
        float printEdgeRim = 1.0 - smoothstep(0.455, 0.50, edgeMax);
        color = mix(color * 0.96, color, mix(printEdgeRim, 1.0, uGridMix));
        color = mix(color, vec3(1.0), developWash);
        float alpha = baseMask * clipMask * printMask * uOpacity * uLoaded;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
        return;
      }

      // Silky mip-filtered directional shutter-blur + clean spectral prism edges (zero echo banding!)
      // Asymmetric envelope while emerging keeps leading face crisper while trailing tail feathers cleanly into #FFFFFF
      float smearLen = clamp(blurAmt * 0.21, 0.0, 0.23);
      float chromaSpread = clamp(chromaAmt * 0.14, 0.0, 0.16);
      float lodBias = uHasMips * clamp(blurAmt * 1.55, 0.0, 1.65);
      float asymBias = 1.0 - smoothstep(0.28, 0.96, printReveal);

      vec3 accRgb = vec3(0.0);
      vec3 accCov = vec3(0.0);
      vec3 wTotal = vec3(0.0);

      for (int i = -${tapHalfCount}; i <= ${tapHalfCount}; i++) {
        float t = float(i) / float(${tapHalfCount}.0); // -1..1

        // Distinct coral-amber leading <-> crisp photo core <-> icy sky-cyan trailing wings
        float dr = (t + 0.46) * 1.65;
        float dg = t * 1.76;
        float db = (t - 0.46) * 1.65;
        vec3 w = vec3(exp(-(dr * dr)), exp(-(dg * dg)), exp(-(db * db)));

        vec2 sampleUv = cardUv + dir * (t * (smearLen + chromaSpread * 0.5));
        float m = roundedCardMask(sampleUv, uCornerRadius, vCardAspect);

        float leadTailExp = mix(1.12, 2.35, smoothstep(-0.22, 0.52, t));
        float env = exp(-(t * t) * mix(1.65, leadTailExp, asymBias));
        vec3 wEnv = w * env;
        wTotal += wEnv;

        if (m > 0.002) {
          vec3 col = sampleAtlasColor(sampleUv, uContrastBoost, vCardAspect, lodBias);
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = clamp(mix(vec3(luma), col, 1.0 + chromaAmt * 0.52), 0.0, 1.0);
          accRgb += col * (wEnv * m);
          accCov += wEnv * m;
        }
      }

      vec3 cov = accCov / max(wTotal, vec3(0.0001));
      float alphaRaw = max(cov.r, max(cov.g, cov.b));
      if (alphaRaw < 0.004) discard;

      // Exact subtractive white-paper spectral transmittance: vivid amber & sky-cyan feathered edges over #FFFFFF
      vec3 avgRgb = accRgb / max(accCov, vec3(0.0001));
      vec3 paperRatio = cov / max(alphaRaw, 0.0001);
      vec3 dispersed = vec3(1.0) - (vec3(1.0) - avgRgb) * paperRatio;
      dispersed = mix(dispersed, vec3(1.0), developWash);

      vec2 edgeD = abs(vUv - 0.5);
      float quadTrim = (1.0 - smoothstep(0.455, 0.498, edgeD.x)) * (1.0 - smoothstep(0.455, 0.498, edgeD.y));

      float finalAlpha = clamp(alphaRaw * quadTrim * clipMask * printMask * uOpacity * uLoaded, 0.0, 1.0);
      if (finalAlpha < 0.004) discard;

      gl_FragColor = vec4(clamp(dispersed, 0.0, 1.0), finalAlpha);
      #include <colorspace_fragment>
    }
  `;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|WARP|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

// Staggered 5-column tilted mosaic covering all 32 unique images ([6, 6, 7, 7, 6])
const GRID_COL_COUNTS = [6, 6, 7, 7, 6] as const;

function getGridSlot(index: number) {
  let cursor = 0;
  for (let col = 0; col < GRID_COL_COUNTS.length; col++) {
    const count = GRID_COL_COUNTS[col];
    if (index < cursor + count) {
      return { col, row: index - cursor, count };
    }
    cursor += count;
  }
  return { col: 0, row: 0, count: 6 };
}

interface CardRuntime {
  config: CardConfig;
  atlasRect: [number, number, number, number];
  nx: number;
  ny: number;
  z: number;
  vx: number;
  vy: number;
  roll: number;
  wakeVx: number;
  wakeVy: number;
  focus: number;
  baseScaleY: number;
  // Polar center-outward radial orbit state for organic Premotio flow
  radialAngle: number;
  radialProgress: number;
  radialSpeed: number;
  radialSpin: number;
  baseTilt: number;
  gridCol: number;
  gridRow: number;
  gridCount: number;
  staggerStart: number;
  staggerEnd: number;
  worldMatrix: THREE.Matrix4;
  sortDepth: number;
  velDirX: number;
  velDirY: number;
  blur: number;
  chroma: number;
  opacity: number;
  bend: number;
  twist: number;
  wave: number;
  time: number;
  cornerRadius: number;
  gridMix: number;
  innerSpan: number;
  whiteWash: number;
  contrastBoost: number;
  heroAspect: number;
  heroScaleMul: number;
  renderAspect: number;
  printReveal: number;
  hoverPulse: number;
  wasHovered: boolean;
}

export interface PortalMetrics {
  uvX: number;
  uvY: number;
  ndcX: number;
  ndcY: number;
  radiusX: number;
  radiusY: number;
}

interface PremotioHeroCanvasProps {
  reducedMotion: boolean;
  isRtl?: boolean;
  progressRef?: { current: number };
  exitProgressRef?: { current: number };
  portalRef?: { current: PortalMetrics };
  velocityRef?: { current: number };
  pausedRef?: { current: boolean };
  renderFrameRef?: { current: ((now: number, dt: number) => void) | null };
}

export function PremotioHeroCanvas({
  reducedMotion,
  isRtl = false,
  progressRef,
  exitProgressRef,
  portalRef,
  velocityRef,
  pausedRef,
  renderFrameRef,
}: PremotioHeroCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const isRtlRef = useRef(isRtl);
  isRtlRef.current = isRtl;
  const [glUnavailable, setGlUnavailable] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const tapHalfCount = isSoftwareGl ? 6 : 12; // 25 silky taps on streaked cards; 1 tap on sharp anchors & grid!
    const HERO_PAD = 0.28;
    const HERO_INNER_SPAN = 1 - HERO_PAD * 2; // 0.44 -> expansive bleed margin so long prism tails never clip
    const HERO_QUAD_MUL = 1 / HERO_INNER_SPAN; // 1.923 -> keeps inner photo its exact visual size

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
    } catch {
      setGlUnavailable(true);
      return;
    }
    setGlUnavailable(false);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xffffff, 1);
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const FOV_DEG = 38;
    const CAM_Z = 10;
    const camera = new THREE.PerspectiveCamera(FOV_DEG, 1, 0.1, 40);
    camera.position.set(0, 0, CAM_Z);
    camera.lookAt(0, 0, 0);

    const COUNT = CARD_CONFIGS.length; // 32
    const geometry = new THREE.PlaneGeometry(
      1,
      1,
      isSoftwareGl ? 6 : 10,
      isSoftwareGl ? 8 : 12
    );

    // Pre-allocate per-instance attribute buffers (single draw call for all 32 cards!)
    const atlasRectArr = new Float32Array(COUNT * 4);
    const velDirArr = new Float32Array(COUNT * 2);
    const deformParamsArr = new Float32Array(COUNT * 4);
    const gridParamsArr = new Float32Array(COUNT * 4);
    const opticalParamsArr = new Float32Array(COUNT * 4);
    const cardAspectArr = new Float32Array(COUNT);
    const printRevealArr = new Float32Array(COUNT);

    const atlasRectAttr = new THREE.InstancedBufferAttribute(atlasRectArr, 4);
    const velDirAttr = new THREE.InstancedBufferAttribute(velDirArr, 2);
    const deformParamsAttr = new THREE.InstancedBufferAttribute(deformParamsArr, 4);
    const gridParamsAttr = new THREE.InstancedBufferAttribute(gridParamsArr, 4);
    const opticalParamsAttr = new THREE.InstancedBufferAttribute(opticalParamsArr, 4);
    const cardAspectAttr = new THREE.InstancedBufferAttribute(cardAspectArr, 1);
    const printRevealAttr = new THREE.InstancedBufferAttribute(printRevealArr, 1);

    atlasRectAttr.setUsage(THREE.DynamicDrawUsage);
    velDirAttr.setUsage(THREE.DynamicDrawUsage);
    deformParamsAttr.setUsage(THREE.DynamicDrawUsage);
    gridParamsAttr.setUsage(THREE.DynamicDrawUsage);
    opticalParamsAttr.setUsage(THREE.DynamicDrawUsage);
    cardAspectAttr.setUsage(THREE.DynamicDrawUsage);
    printRevealAttr.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('aAtlasRect', atlasRectAttr);
    geometry.setAttribute('aVelDir', velDirAttr);
    geometry.setAttribute('aDeformParams', deformParamsAttr);
    geometry.setAttribute('aGridParams', gridParamsAttr);
    geometry.setAttribute('aOpticalParams', opticalParamsAttr);
    geometry.setAttribute('aCardAspect', cardAspectAttr);
    geometry.setAttribute('aPrintReveal', printRevealAttr);

    const placeholderTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    placeholderTex.needsUpdate = true;
    let atlasTexture: THREE.Texture = placeholderTex;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: createCardFragmentShader(tapHalfCount),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uAtlas: { value: placeholderTex },
        uLoaded: { value: 0 },
        uClipMode: { value: 0 },
        uClipLimit: { value: 0 },
        uHasMips: { value: isSoftwareGl ? 0 : 1 },
      },
    });

    const instancedMesh = new THREE.InstancedMesh(geometry, material, COUNT);
    instancedMesh.frustumCulled = false;
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instancedMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Normalized 0..1 cycle: ~0.00..0.44 visible across the viewport (~11-12 cards on screen at once:
    // ~3-4 streaked prints continuously tracing the exact 1:1 circular rim + ~7-8 crisp corner prints),
    // ~0.44..1.00 resting silently off-screen so staggered births never crowd the center.
    const RADIAL_MAX = 1.0;
    const GOLDEN_ANGLE = 2.399963229728653;
    const HERO_ASPECTS = [0.72, 1.0, 0.82, 1.18, 0.74, 0.94, 0.68, 1.12] as const;
    const HERO_SCALE_MULS = [1.36, 0.74, 1.08, 0.84, 1.28, 0.68, 0.96, 1.18] as const;

    const mapRadialDistance = (rpNorm: number): number => {
      const visT = THREE.MathUtils.clamp(rpNorm / 0.44, 0, 1);
      // Steady even glide starting on the OUTER rim of an open white circle — zero center pile-up, zero dead moat!
      const eased = visT * 0.78 + visT * visT * 0.22;
      const extraOffscreen = Math.max(0, rpNorm - 0.44) * 0.85;
      return 0.34 + eased * 0.96 + extraOffscreen;
    };

    // Ring buffer of recent spawn angles (plus live visible-card angles checked at spawn time)
    const recentSpawnAngles: number[] = [];
    const MAX_RECENT_ANGLES = 4;
    let spawnCounter = 1;

    const cards: CardRuntime[] = CARD_CONFIGS.map((cfg, idx) => {
      const slot = getGridSlot(idx);
      // Spatial center-spine-outward stagger so columns collect in an orchestrated wave (LTR & RTL balanced)
      const colDistNorm = Math.abs(slot.col - 2) / 2; // 0 = center spine, 1 = outer rails
      const rowFrac = slot.row / Math.max(1, slot.count - 1);
      const microJitter = ((idx * 0.6180339887) % 1) * 0.04;
      const staggerStart = 0.03 + colDistNorm * 0.14 + rowFrac * 0.08 + microJitter;
      const staggerDuration = 0.5 + colDistNorm * 0.08 + rowFrac * 0.04;

      // Decoupled angle (golden-angle scatter) vs. radialProgress (coprime shuffled depth)
      const radialAngle = ((idx * GOLDEN_ANGLE + 0.37) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const depthSlot = (idx * 13 + 7) % COUNT;
      const radialProgress = reducedMotion
        ? (idx * 0.6180339887) % 1
        : ((depthSlot + 0.5) / COUNT) * RADIAL_MAX;
      // Continuous irrational speed spread (0.048..0.064) for unhurried staggered ~6.8s on-screen life
      const speedHash = (idx * 0.6180339887 + cfg.phase * 0.13) % 1;
      const radialSpeed = 0.048 + speedHash * 0.016;
      // Straight radial emergence (zero pinwheel/ceiling-fan rotation around center)
      const radialSpin = 0;
      const sign = idx % 2 === 0 ? 1 : -1;
      const baseTilt = sign * (cfg.tier === 'sharp' ? 0.08 + (idx % 4) * 0.055 : 0.14 + (idx % 5) * 0.065);

      const rpNorm = Math.min(1, radialProgress / RADIAL_MAX);
      const startR = mapRadialDistance(rpNorm);
      const initDirX = Math.cos(radialAngle);
      const initDirY = Math.sin(radialAngle);
      const initNx = initDirX * startR * 1.16;
      const initNy = initDirY * startR * 1.04;

      const heroAspect = HERO_ASPECTS[idx % HERO_ASPECTS.length];
      const heroScaleMul = HERO_SCALE_MULS[idx % HERO_SCALE_MULS.length];

      return {
        config: cfg,
        atlasRect: getAtlasRect(cfg.atlasIdx),
        nx: reducedMotion ? cfg.nx : initNx,
        ny: reducedMotion ? cfg.ny : initNy,
        z: cfg.z,
        vx: initDirX * radialSpeed,
        vy: initDirY * radialSpeed,
        roll: baseTilt,
        wakeVx: 0,
        wakeVy: 0,
        focus: reducedMotion ? 1 : 0,
        baseScaleY: 1,
        radialAngle,
        radialProgress,
        radialSpeed,
        radialSpin,
        baseTilt,
        gridCol: slot.col,
        gridRow: slot.row,
        gridCount: slot.count,
        staggerStart,
        staggerEnd: Math.min(0.92, staggerStart + staggerDuration),
        worldMatrix: new THREE.Matrix4(),
        sortDepth: cfg.z,
        velDirX: initDirX,
        velDirY: initDirY,
        blur: 0,
        chroma: 0,
        opacity: reducedMotion ? 0.94 : 0,
        bend: 0,
        twist: 0,
        wave: 0,
        time: cfg.phase,
        cornerRadius: 0,
        gridMix: 0,
        innerSpan: reducedMotion ? 1 : HERO_INNER_SPAN,
        whiteWash: 0,
        contrastBoost: 0.14,
        heroAspect,
        heroScaleMul,
        renderAspect: reducedMotion ? 0.75 : heroAspect,
        printReveal: reducedMotion ? 1 : 1,
        hoverPulse: 0,
        wasHovered: false,
      };
    });

    // Scores 16 candidate angles against both live visible cards and recent spawns
    // so cards never bunch up in the same quadrant even after minutes of ambient motion.
    const pickOpenSpawnAngle = (seed: number, selfCard: CardRuntime): number => {
      let bestAngle = ((seed * 1.6180339887) % 1) * Math.PI * 2;
      let bestMinDist = -1;
      for (let k = 0; k < 16; k++) {
        const cand = ((seed * 0.7548776662 + k / 16) % 1) * Math.PI * 2;
        let minDist = Math.PI;
        for (let m = 0; m < recentSpawnAngles.length; m++) {
          let diff = Math.abs(cand - recentSpawnAngles[m]);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < minDist) minDist = diff;
        }
        for (let j = 0; j < cards.length; j++) {
          const other = cards[j];
          if (other === selfCard) continue;
          const otherRp = other.radialProgress / RADIAL_MAX;
          if (otherRp < 0.005 || otherRp > 0.39) continue;
          let diff = Math.abs(cand - other.radialAngle);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          // Prioritize keeping cards tracing the invisible optical rim widest apart
          const weight = otherRp < 0.18 ? 1.0 : 0.72;
          const weightedDiff = diff / weight;
          if (weightedDiff < minDist) minDist = weightedDiff;
        }
        if (minDist > bestMinDist) {
          bestMinDist = minDist;
          bestAngle = cand;
        }
      }
      recentSpawnAngles.push(bestAngle);
      if (recentSpawnAngles.length > MAX_RECENT_ANGLES) recentSpawnAngles.shift();
      return bestAngle;
    };

    // Reusable index order array sorted back-to-front every frame (zero allocations)
    const sortedIndices = new Int32Array(COUNT);
    for (let i = 0; i < COUNT; i++) sortedIndices[i] = i;

    let viewportW = Math.max(1, mount.clientWidth || window.innerWidth);
    let viewportH = Math.max(1, mount.clientHeight || window.innerHeight);

    const getFrustumAtZ = (z: number) => {
      const dist = Math.max(1, CAM_Z - z);
      const halfH = Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5)) * dist;
      const halfW = halfH * (viewportW / viewportH);
      return { halfW, halfH };
    };

    const _staticPos = new THREE.Vector3();
    const _staticQuat = new THREE.Quaternion();
    const _staticEuler = new THREE.Euler();
    const _staticScale = new THREE.Vector3();

    const syncViewportSize = () => {
      viewportW = Math.max(1, mount.clientWidth || window.innerWidth);
      viewportH = Math.max(1, mount.clientHeight || window.innerHeight);
      camera.aspect = viewportW / viewportH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH, false);

      const isNarrow = viewportW < 768;
      for (let i = 0; i < COUNT; i++) {
        const card = cards[i];
        const { halfH } = getFrustumAtZ(card.z);
        const sizeFactor = isNarrow ? 0.78 : 1.0;
        card.baseScaleY =
          halfH * 2 * (reducedMotion ? REDUCED_MOTION_ANCHORS[i].size : card.config.size) * sizeFactor;

        if (reducedMotion) {
          const anchor = REDUCED_MOTION_ANCHORS[i];
          const f = getFrustumAtZ(anchor.z);
          _staticPos.set(anchor.nx * f.halfW, anchor.ny * f.halfH, anchor.z);
          _staticEuler.set(0, 0, anchor.roll);
          _staticQuat.setFromEuler(_staticEuler);
          _staticScale.setScalar(card.baseScaleY);
          card.worldMatrix.compose(_staticPos, _staticQuat, _staticScale);
          card.sortDepth = anchor.z;
        }
      }
    };

    const uploadInstances = () => {
      // Insertion sort 32 indices back-to-front by world Z (microseconds, zero GC)
      for (let i = 1; i < COUNT; i++) {
        const key = sortedIndices[i];
        const keyDepth = cards[key].sortDepth;
        let j = i - 1;
        while (j >= 0 && cards[sortedIndices[j]].sortDepth > keyDepth) {
          sortedIndices[j + 1] = sortedIndices[j];
          j--;
        }
        sortedIndices[j + 1] = key;
      }

      for (let slot = 0; slot < COUNT; slot++) {
        const c = cards[sortedIndices[slot]];
        instancedMesh.setMatrixAt(slot, c.worldMatrix);

        const o4 = slot * 4;
        const o2 = slot * 2;
        atlasRectArr[o4] = c.atlasRect[0];
        atlasRectArr[o4 + 1] = c.atlasRect[1];
        atlasRectArr[o4 + 2] = c.atlasRect[2];
        atlasRectArr[o4 + 3] = c.atlasRect[3];

        velDirArr[o2] = c.velDirX;
        velDirArr[o2 + 1] = c.velDirY;

        deformParamsArr[o4] = c.bend;
        deformParamsArr[o4 + 1] = c.twist;
        deformParamsArr[o4 + 2] = c.wave;
        deformParamsArr[o4 + 3] = c.time;

        gridParamsArr[o4] = c.cornerRadius;
        gridParamsArr[o4 + 1] = c.gridMix;
        gridParamsArr[o4 + 2] = c.opacity;
        gridParamsArr[o4 + 3] = c.contrastBoost;

        opticalParamsArr[o4] = c.blur;
        opticalParamsArr[o4 + 1] = c.chroma;
        opticalParamsArr[o4 + 2] = c.innerSpan;
        opticalParamsArr[o4 + 3] = c.whiteWash;

        cardAspectArr[slot] = c.renderAspect;
        printRevealArr[slot] = c.printReveal;
      }

      instancedMesh.instanceMatrix.needsUpdate = true;
      atlasRectAttr.needsUpdate = true;
      velDirAttr.needsUpdate = true;
      deformParamsAttr.needsUpdate = true;
      gridParamsAttr.needsUpdate = true;
      opticalParamsAttr.needsUpdate = true;
      cardAspectAttr.needsUpdate = true;
      printRevealAttr.needsUpdate = true;
    };

    syncViewportSize();

    let disposed = false;
    let contextLost = false;
    let renderOnceNeeded = true;
    let loaded = 0;
    let targetLoaded = 0;
    let retryTimerId = 0;
    let hiResTimerId = 0;
    let rafId = 0;
    let syncTimerId = 0;
    let triggerRender: () => void = () => {};

    const uploadTexture = (img: HTMLImageElement, isUpgrade: boolean) => {
      if (disposed || contextLost) return;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      if (isSoftwareGl) {
        // Software GL mipmap generation on large textures is very slow and can stall frames
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.anisotropy = 1;
      } else {
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      }
      tex.needsUpdate = true;

      const prevTex = atlasTexture;
      atlasTexture = tex;
      material.uniforms.uAtlas.value = tex;
      if (prevTex !== placeholderTex) {
        prevTex.dispose();
      } else {
        placeholderTex.dispose();
      }

      targetLoaded = 1;
      if (reducedMotion || isUpgrade) {
        loaded = 1;
        material.uniforms.uLoaded.value = 1;
      }
      renderOnceNeeded = true;
      triggerRender();
    };

    const loadAtlasImage = (url: string, isUpgrade: boolean, attempt = 0) => {
      if (disposed) return;
      const img = new Image();
      img.decoding = 'async';
      let settled = false;

      const finalize = () => {
        if (settled || disposed) return;
        settled = true;
        if (typeof img.decode === 'function') {
          // Guard against decode() hanging indefinitely on busy GPUs/tabs
          let finished = false;
          const runUpload = () => {
            if (finished || disposed) return;
            finished = true;
            uploadTexture(img, isUpgrade);
          };
          const fallbackTimer = window.setTimeout(runUpload, 450);
          img.decode().then(
            () => {
              window.clearTimeout(fallbackTimer);
              runUpload();
            },
            () => {
              window.clearTimeout(fallbackTimer);
              runUpload();
            }
          );
        } else {
          uploadTexture(img, isUpgrade);
        }
      };

      img.onload = finalize;
      img.onerror = () => {
        if (settled || disposed) return;
        settled = true;
        if (isUpgrade) return;
        if (attempt === 0) {
          // Immediate fallback to bundled 4K atlas if /hero-atlas-2k.webp fails
          retryTimerId = window.setTimeout(() => loadAtlasImage(heroAtlasHiResUrl, false, 1), 250);
        } else if (attempt < 3) {
          // Retry with backoff on transient network hiccups
          retryTimerId = window.setTimeout(() => loadAtlasImage(FAST_ATLAS_URL, false, attempt + 1), 900 * attempt);
        } else {
          setGlUnavailable(true);
        }
      };

      img.src = url;
      if (img.complete && img.naturalWidth > 0) {
        finalize();
      }
    };

    // Start instant preloaded 2K atlas immediately
    loadAtlasImage(FAST_ATLAS_URL, false, 0);

    // Silently upgrade to full 4K atlas once idle on Retina hardware GL capable of 4K textures
    const shouldUpgradeHiRes =
      !isSoftwareGl &&
      !reducedMotion &&
      (window.devicePixelRatio || 1) > 1.25 &&
      renderer.capabilities.maxTextureSize >= 4096;
    if (shouldUpgradeHiRes) {
      hiResTimerId = window.setTimeout(() => {
        if (!disposed && !contextLost && !document.hidden) {
          loadAtlasImage(heroAtlasHiResUrl, true, 0);
        }
      }, 2800);
    }

    // WebGL context loss/restore recovery so canvas never stays silently blank
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setGlUnavailable(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setGlUnavailable(false);
      material.uniforms.uAtlas.value = atlasTexture;
      if (atlasTexture !== placeholderTex) {
        atlasTexture.needsUpdate = true;
      } else {
        loadAtlasImage(FAST_ATLAS_URL, false, 0);
      }
      renderOnceNeeded = true;
      triggerRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Pointer interaction: hover focus + tactile grab, drag & flick-toss (mouse only so mobile scroll stays untouched)
    const pointerNdc = new THREE.Vector2(0, 0);
    const prevPointerNdc = new THREE.Vector2(0, 0);
    const pointerVel = new THREE.Vector2(0, 0);
    let pointerActive = false;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothPointerBlend = 0;
    let lastPointerMoveTime = 0;
    let hoveredCard: CardRuntime | null = null;
    let grabbedCard: CardRuntime | null = null;
    let grabbedPointerId: number | null = null;
    let grabOffsetX = 0;
    let grabOffsetY = 0;
    let grabTargetX = 0;
    let grabTargetY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let lastDragMoveTime = 0;
    let lastHoverCheck = 0;
    let savedCursor = '';
    let savedUserSelect = '';
    let cursorApplied = false;

    const setBodyCursor = (cursor: string, lockSelect: boolean) => {
      if (cursor) {
        if (!cursorApplied) {
          savedCursor = document.body.style.cursor;
          savedUserSelect = document.body.style.userSelect;
          cursorApplied = true;
        }
        document.body.style.cursor = cursor;
        if (lockSelect) document.body.style.userSelect = 'none';
      } else if (cursorApplied) {
        document.body.style.cursor = savedCursor;
        document.body.style.userSelect = savedUserSelect;
        cursorApplied = false;
      }
    };

    const _rayOrigin = new THREE.Vector3();
    const _rayDir = new THREE.Vector3();
    const _invMat = new THREE.Matrix4();
    const _planeNormal = new THREE.Vector3();
    const _hitPoint = new THREE.Vector3();
    const _localHit = new THREE.Vector3();
    const _cardCenter = new THREE.Vector3();
    const _tmpDiff = new THREE.Vector3();

    const findHoveredCard = (ndcX: number, ndcY: number): CardRuntime | null => {
      _rayOrigin.copy(camera.position);
      _rayDir.set(ndcX, ndcY, 0.5).unproject(camera).sub(_rayOrigin).normalize();

      // Check front-to-back using already sortedIndices
      for (let slot = COUNT - 1; slot >= 0; slot--) {
        const c = cards[sortedIndices[slot]];
        if (c.opacity < 0.08) continue;

        _invMat.copy(c.worldMatrix).invert();
        _cardCenter.setFromMatrixPosition(c.worldMatrix);
        _planeNormal.set(0, 0, 1).transformDirection(c.worldMatrix);

        const denom = _planeNormal.dot(_rayDir);
        if (Math.abs(denom) < 0.0001) continue;
        const t = _tmpDiff.subVectors(_cardCenter, _rayOrigin).dot(_planeNormal) / denom;
        if (t <= 0) continue;

        _hitPoint.copy(_rayOrigin).addScaledVector(_rayDir, t);
        _localHit.copy(_hitPoint).applyMatrix4(_invMat);

        const hitScale = c.innerSpan;
        if (
          Math.abs(_localHit.x) <= 0.5 * c.renderAspect * hitScale &&
          Math.abs(_localHit.y) <= 0.5 * hitScale
        ) {
          return c;
        }
      }
      return null;
    };

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('a, button, input, select, textarea, header, [role="button"]'));
    };

    const releaseGrab = () => {
      if (!grabbedCard) return;
      // Impart gentle flick-toss momentum on release
      grabbedCard.wakeVx = THREE.MathUtils.clamp(dragVelX * 0.48, -0.75, 0.75);
      grabbedCard.wakeVy = THREE.MathUtils.clamp(dragVelY * 0.48, -0.75, 0.75);
      grabbedCard = null;
      grabbedPointerId = null;
      dragVelX = 0;
      dragVelY = 0;
      setBodyCursor(hoveredCard ? 'grab' : '', false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion || heroCovered || tabHidden || pausedRef?.current) return;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;
      // Only enable free grab-dragging while in the hero showcase
      if ((progressRef?.current ?? 0) > 0.45) return;

      const rect = mount.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      if (x < -1 || x > 1 || y < -1 || y > 1) return;

      const hit = findHoveredCard(x, y);
      if (!hit) return;

      const now = performance.now();
      grabbedCard = hit;
      grabbedPointerId = e.pointerId;
      hoveredCard = hit;
      grabOffsetX = hit.nx - x;
      grabOffsetY = hit.ny - y;
      grabTargetX = hit.nx;
      grabTargetY = hit.ny;
      dragVelX = 0;
      dragVelY = 0;
      lastDragMoveTime = now;
      lastPointerMoveTime = now;
      hit.wakeVx = 0;
      hit.wakeVy = 0;
      if (smoothPointerBlend < 0.02) {
        smoothPointerX = x;
        smoothPointerY = y;
      }
      prevPointerNdc.set(x, y);
      pointerNdc.set(x, y);
      pointerActive = true;
      setBodyCursor('grabbing', true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const rect = mount.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const inside = x >= -1.02 && x <= 1.02 && y >= -1.02 && y <= 1.02;
      const now = performance.now();

      if (grabbedCard && (grabbedPointerId === null || e.pointerId === grabbedPointerId)) {
        const moveDt = Math.max(0.008, (now - lastDragMoveTime) * 0.001);
        lastDragMoveTime = now;
        lastPointerMoveTime = now;

        const nextTargetX = THREE.MathUtils.clamp(x + grabOffsetX, -1.25, 1.25);
        const nextTargetY = THREE.MathUtils.clamp(y + grabOffsetY, -1.25, 1.25);
        dragVelX = THREE.MathUtils.clamp((nextTargetX - grabTargetX) / moveDt, -2.2, 2.2);
        dragVelY = THREE.MathUtils.clamp((nextTargetY - grabTargetY) / moveDt, -2.2, 2.2);
        grabTargetX = nextTargetX;
        grabTargetY = nextTargetY;

        prevPointerNdc.set(x, y);
        pointerNdc.set(x, y);
        pointerActive = true;
        return;
      }

      if (!inside) {
        pointerActive = false;
        lastPointerMoveTime = 0;
        pointerVel.set(0, 0);
        hoveredCard = null;
        setBodyCursor('', false);
        return;
      }

      const moveDt = lastPointerMoveTime > 0
        ? Math.max(0.004, Math.min(0.05, (now - lastPointerMoveTime) * 0.001))
        : 1 / 60;
      lastPointerMoveTime = now;
      const rateScale = Math.min(1.5, moveDt * 60);

      if (pointerActive) {
        const velX = (x - prevPointerNdc.x) / moveDt;
        const velY = (y - prevPointerNdc.y) / moveDt;
        pointerVel.set(
          THREE.MathUtils.clamp(velX * 0.36, -2.5, 2.5),
          THREE.MathUtils.clamp(velY * 0.36, -2.5, 2.5)
        );
      } else {
        pointerVel.set(0, 0);
        if (smoothPointerBlend < 0.02) {
          smoothPointerX = x;
          smoothPointerY = y;
        }
      }
      prevPointerNdc.set(x, y);
      pointerNdc.set(x, y);
      pointerActive = true;

      // Gentle water-wake ripple normalized across mouse polling rates & capped to prevent spikes
      const wakeRadius = 0.42;
      for (let i = 0; i < COUNT; i++) {
        const c = cards[i];
        const dx = c.nx - x;
        const dy = c.ny - y;
        const distSq = dx * dx + dy * dy;
        if (distSq < wakeRadius * wakeRadius && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = (1 - dist / wakeRadius) * (1 - dist / wakeRadius);
          const repel = 0.045 * falloff * rateScale;
          const wakePush = 0.032 * falloff * rateScale;
          c.wakeVx = THREE.MathUtils.clamp(
            c.wakeVx + (dx / dist) * repel + pointerVel.x * wakePush,
            -0.85,
            0.85
          );
          c.wakeVy = THREE.MathUtils.clamp(
            c.wakeVy + (dy / dist) * repel + pointerVel.y * wakePush,
            -0.85,
            0.85
          );
        }
      }

      if (now - lastHoverCheck > 40) {
        lastHoverCheck = now;
        if ((progressRef?.current ?? 0) <= 0.45 && !isInteractiveTarget(e.target)) {
          hoveredCard = findHoveredCard(x, y);
          setBodyCursor(hoveredCard ? 'grab' : '', false);
        } else {
          hoveredCard = null;
          setBodyCursor('', false);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (grabbedCard && (grabbedPointerId === null || e.pointerId === grabbedPointerId)) {
        releaseGrab();
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      lastPointerMoveTime = 0;
      pointerVel.set(0, 0);
      hoveredCard = null;
      if (grabbedCard) releaseGrab();
      else setBodyCursor('', false);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      syncViewportSize();
      renderOnceNeeded = true;
      triggerRender();
    });
    resizeObserver.observe(mount);

    let heroCovered = false;
    let tabHidden = document.hidden;

    const heroRoot = mount.closest('[data-hero-root="true"]') as HTMLElement | null;
    const syncCovered = () => {
      heroCovered = heroRoot?.dataset.heroCovered === 'true';
    };
    syncCovered();

    const mutationObserver = new MutationObserver(syncCovered);
    if (heroRoot) {
      mutationObserver.observe(heroRoot, {
        attributes: true,
        attributeFilter: ['data-hero-covered'],
      });
    }

    const onVisibility = () => {
      tabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Non-blocking software WebGL frame pacing (fenceSync poll instead of blocking gl.finish)

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        syncTimerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          syncTimerId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          syncTimerId = window.setTimeout(cb, 50);
        }
      };
      syncTimerId = window.setTimeout(poll, 6);
    }

    // Pre-allocated math helpers (zero allocations inside render loop)
    const _gridOrigin = new THREE.Vector3();
    const _gridEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const _gridQuat = new THREE.Quaternion();
    const _cardLocalPos = new THREE.Vector3();
    const _cardGridWorld = new THREE.Vector3();
    const _heroPos = new THREE.Vector3();
    const _heroEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    const _heroQuat = new THREE.Quaternion();
    const _gridFocusEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    const _gridFinalQuat = new THREE.Quaternion();
    const _bankQuat = new THREE.Quaternion();
    const _zAxis = new THREE.Vector3(0, 0, 1);
    const _pos = new THREE.Vector3();
    const _quat = new THREE.Quaternion();
    const _scale = new THREE.Vector3();
    const _eulerTmp = new THREE.Euler();
    const _worldVelDir = new THREE.Vector2();
    const _flightDir = new THREE.Vector2();
    const _finalVelDir = new THREE.Vector2();
    const _localVel = new THREE.Vector2();

    let elapsed = 0;
    let lastTime = performance.now();
    let prevGridProgress = 0;
    let smoothSpeedMetric = 0;

    const renderStep = (now: number, forcedDt?: number) => {
      if (disposed) return;

      const dt = forcedDt !== undefined
        ? Math.min(0.05, Math.max(0.001, forcedDt))
        : Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (contextLost) return;

      if (reducedMotion) {
        if (renderOnceNeeded) {
          renderOnceNeeded = false;
          uploadInstances();
          renderer.render(scene, camera);
        }
        return;
      }

      if (heroCovered || tabHidden || pausedRef?.current) return;

      // Smooth brisk fade-in once atlas is decoded (~200ms)
      if (loaded < targetLoaded) {
        loaded = Math.min(targetLoaded, loaded + dt * 5.0);
      }

      elapsed += dt;
      pointerVel.multiplyScalar(Math.pow(0.04, dt));

      const rawProgress = THREE.MathUtils.clamp(progressRef?.current ?? 0, 0, 1);
      const exitRaw = THREE.MathUtils.clamp(exitProgressRef?.current ?? 0, 0, 1);
      // Zero global canvas fade: cards physically clear past the top edge into pure #FFFFFF
      material.uniforms.uLoaded.value = loaded;
      const scrollVel = Math.min(2.4, Math.abs(velocityRef?.current ?? 0));
      const dProgress = Math.abs(rawProgress - prevGridProgress) / dt;
      prevGridProgress = rawProgress;

      const targetSpeedMetric = scrollVel + Math.min(2.2, dProgress * 0.45);
      const speedRate = targetSpeedMetric > smoothSpeedMetric ? 12 : 6;
      smoothSpeedMetric = THREE.MathUtils.lerp(smoothSpeedMetric, targetSpeedMetric, 1 - Math.exp(-dt * speedRate));

      const ptrPosFollow = 1 - Math.exp(-dt * 12);
      if (pointerActive) {
        smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, pointerNdc.x, ptrPosFollow);
        smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, pointerNdc.y, ptrPosFollow);
      }
      const ptrBlendRate = pointerActive ? 10 : 7;
      smoothPointerBlend = THREE.MathUtils.lerp(smoothPointerBlend, pointerActive ? 1 : 0, 1 - Math.exp(-dt * ptrBlendRate));

      const isNarrow = viewportW < 768;
      const isTablet = viewportW < 1024;
      const rtl = isRtlRef.current;

      const zeroFrustum = getFrustumAtZ(0);
      const halfW0 = zeroFrustum.halfW;
      const halfH0 = zeroFrustum.halfH;

      const ptrMul = (1 - THREE.MathUtils.smoothstep(exitRaw, 0.0, 0.35)) * smoothPointerBlend;
      const ptrTiltX = THREE.MathUtils.clamp(-smoothPointerY * 0.055, -0.06, 0.06) * ptrMul;
      const ptrTiltY = THREE.MathUtils.clamp(smoothPointerX * 0.065, -0.07, 0.07) * ptrMul;
      // Subtle grounded micro-breath during calm hold (eliminates floaty wobble on scroll onset)
      const breathDamp = 1 - Math.min(1, exitRaw * 2.5);
      const gridBreathY = Math.sin(elapsed * 0.42) * 0.026 * breathDamp;

      if (isTablet) {
        _gridOrigin.set(0, halfH0 * 0.48, -0.75);
        _gridEuler.set(-0.24 + ptrTiltX * 0.6, (rtl ? -0.08 : 0.08) + ptrTiltY * 0.5, rtl ? 0.24 : -0.24);
      } else {
        const side = rtl ? 1 : -1;
        _gridOrigin.set(side * halfW0 * 0.6, 0, -0.45);
        _gridEuler.set(-0.2 + ptrTiltX, -side * 0.26 + ptrTiltY, side * 0.36);
      }
      _gridQuat.setFromEuler(_gridEuler);

      const gridCardScale = isTablet
        ? halfH0 * 0.36
        : Math.min(halfH0 * 0.44, halfW0 * 0.275);
      const pitchX = gridCardScale * 0.835;
      const pitchY = gridCardScale * 1.1;
      const cascadeTravel = isTablet ? halfH0 * 3.9 : halfH0 * 4.4;

      // Desktop disables the vertical center clip seam so every photo remains intact with clean edges;
      // tablet/mobile retains the horizontal upper-half mask to keep the bottom headline readable.
      const clipMode = isTablet ? 2.0 : -1.0;
      const clipLimit = isTablet ? halfH0 * 0.06 : 0.0;

      material.uniforms.uClipMode.value = clipMode;
      material.uniforms.uClipLimit.value = clipLimit;

      const portal = portalRef?.current;
      const originX = portal ? (portal.ndcX * 0.65) : 0;
      const originY = portal ? (portal.ndcY * 0.65) : (isNarrow ? -0.10 : 0.02);
      const aspectRatio = Math.max(0.65, viewportW / Math.max(1, viewportH));

      const radialSpreadX = isNarrow ? 0.94 : Math.min(1.24, 1.12 + (aspectRatio - 1.35) * 0.12);
      const radialSpreadY = isNarrow ? 0.88 : 1.02;

      for (let i = 0; i < COUNT; i++) {
        const c = cards[i];
        const cfg = c.config;

        const isGrabbed = grabbedCard === c;
        const isHovered = hoveredCard === c || isGrabbed;
        c.focus = THREE.MathUtils.lerp(c.focus, isHovered ? 1 : 0, 1 - Math.exp(-dt * 11));

        // Tight single-direction inner -> outer column wave (no stranded late cards on the opposite side)
        const colWave = (rtl ? c.gridCol : 4 - c.gridCol) / 4; // 0 = innermost beside headline, 1 = outermost
        const rowWave = (c.gridCount - 1 - c.gridRow) / Math.max(1, c.gridCount - 1);
        const waveStart = 0.02 + colWave * 0.06 + rowWave * 0.03;
        const waveEnd = 0.64 + colWave * 0.16 + rowWave * 0.08;
        const cardT = THREE.MathUtils.clamp(
          (rawProgress - waveStart) / Math.max(0.01, waveEnd - waveStart),
          0,
          1
        );
        // Pure C2-continuous quintic smootherstep: zero velocity jump on start, zero slam on lock
        const gridMix = cardT * cardT * cardT * (cardT * (cardT * 6 - 15) + 10);
        const heroWeight = 1 - gridMix;
        const flightArc = 4 * cardT * (1 - cardT);

        if (isHovered && !c.wasHovered && heroWeight > 0.25) {
          c.hoverPulse = 1.0;
        }
        c.wasHovered = isHovered;
        c.hoverPulse *= Math.exp(-dt * 6.5);

        let radialFade = 1;
        let radialGrowth = 1;
        let birthBankX = 0;
        let birthBankY = 0;
        let rpNormCurrent = 0.5;
        let printReveal = 1;
        let developWash = 0;

        if (isGrabbed && heroWeight > 0.25) {
          // Spring card right under the user's hand/finger with smooth physical inertia
          const follow = 1 - Math.exp(-dt * 24);
          c.nx = THREE.MathUtils.lerp(c.nx, grabTargetX, follow);
          c.ny = THREE.MathUtils.lerp(c.ny, grabTargetY, follow);
          c.vx = dragVelX;
          c.vy = dragVelY;
          dragVelX *= Math.exp(-dt * 8);
          dragVelY *= Math.exp(-dt * 8);
        } else {
          // Freeze radial wrap strictly before waveStart (0.02) so zero cards teleport mid-morph
          const speedScale = THREE.MathUtils.lerp(1, 0.05, c.focus) * heroWeight;
          const allowWrap = rawProgress <= 0.015;
          if (allowWrap) {
            c.radialProgress += c.radialSpeed * dt * speedScale;
            if (c.radialProgress > RADIAL_MAX) {
              c.radialProgress -= RADIAL_MAX;
              c.radialAngle = pickOpenSpawnAngle(spawnCounter++ * 3.17 + i * 0.73 + elapsed * 0.11, c);
            }
          } else {
            c.radialProgress = Math.min(RADIAL_MAX, c.radialProgress + c.radialSpeed * dt * speedScale);
          }

          const rp = c.radialProgress;
          const rpNorm = Math.min(1, rp / RADIAL_MAX);
          rpNormCurrent = rpNorm;
          const easedR = mapRadialDistance(rpNorm);

          // Pure straight radial ray outward around an open empty white circle (never collapses on ultrawide!)
          const rayX = Math.cos(c.radialAngle);
          const rayY = Math.sin(c.radialAngle);
          const fanX = rayX * (isNarrow ? 0.96 : 1.06);
          const fanY = rayY * (isNarrow ? 0.92 : 1.02);

          const wakeDamp = Math.exp(-dt * 2.4);
          c.wakeVx *= wakeDamp;
          c.wakeVy *= wakeDamp;

          // Damp ambient sway & wake strictly by heroWeight so zero wobble leaks into the settled grid
          const swayX = Math.sin(elapsed * cfg.freqX * 0.34 + cfg.phase) * 0.015 * heroWeight;
          const swayY = Math.cos(elapsed * cfg.freqY * 0.34 + cfg.phase * 0.8) * 0.013 * heroWeight;
          const depthLayer = 0.5 + (cfg.z + 1.3) * 0.35;
          const pxParallax = smoothPointerX * 0.044 * depthLayer * heroWeight * smoothPointerBlend;
          const pyParallax = smoothPointerY * 0.034 * depthLayer * heroWeight * smoothPointerBlend;

          const targetNx = originX + fanX * easedR + swayX + pxParallax + c.wakeVx * 0.55 * heroWeight;
          const targetNy = originY + fanY * easedR + swayY + pyParallax + c.wakeVy * 0.55 * heroWeight;

          const prevNx = c.nx;
          const prevNy = c.ny;
          if (allowWrap && rp < 0.05 && Math.hypot(targetNx - prevNx, targetNy - prevNy) > 0.35) {
            c.nx = targetNx;
            c.ny = targetNy;
          } else {
            const follow = 1 - Math.exp(-dt * 12);
            c.nx = THREE.MathUtils.lerp(c.nx, targetNx, follow);
            c.ny = THREE.MathUtils.lerp(c.ny, targetNy, follow);
          }

          // Lock optical blur vector strictly along the true radial ray
          const rayLen = Math.hypot(fanX, fanY) || 1;
          c.vx = fanX / rayLen;
          c.vy = fanY / rayLen;

          // Progressive printer-sheet feed cleanly separated around the open ring rim -> crisp corner prints
          printReveal = THREE.MathUtils.smoothstep(rpNorm, 0.02, 0.165);
          developWash = (1 - THREE.MathUtils.smoothstep(rpNorm, 0.025, 0.145)) * 0.14 * heroWeight;

          const fadeIn = THREE.MathUtils.smoothstep(rpNorm, 0.015, 0.10);
          const fadeOut = 1 - THREE.MathUtils.smoothstep(rpNorm, 0.34, 0.44);
          radialFade = rpNorm > 0.455 ? 0 : fadeIn * fadeOut;

          // Compact emerging prints on the rim -> confident crisp corner anchors
          const emergeGrow = 1 - Math.pow(1 - THREE.MathUtils.clamp(rpNorm / 0.19, 0, 1), 2.4);
          const cornerSettle = THREE.MathUtils.smoothstep(rpNorm, 0.17, 0.40);
          radialGrowth = 0.48 + emergeGrow * 0.42 + cornerSettle * 0.20;

          const bankAmount = (1 - THREE.MathUtils.smoothstep(rpNorm, 0.0, 0.20)) * heroWeight;
          birthBankX = -fanY * 0.28 * bankAmount;
          birthBankY = fanX * 0.28 * bankAmount;
        }

        // Open 3-zone invisible optical ring calibrated for standard 16:9 AND ultrawide 2.35:1 displays:
        //   1. Inner pure #FFFFFF eye (dist < 0.28): 100% open & empty — zero stacked blobs!
        //   2. Implied circular rim (dist ≈ 0.38..0.64, peaking at 0.48): 3-4 compact discrete streaked cards
        //   3. Mid-screen & outer corners (dist > 0.69): 0.00 blur, 0.00 chroma, 0.00 whiteWash -> razor-sharp!
        const ndcAspectX = Math.min(1.18, Math.max(0.88, aspectRatio * 0.56));
        const distFromMid = Math.hypot((c.nx - originX) * ndcAspectX, c.ny - originY);
        const ringBandRaw = Math.exp(-Math.pow((distFromMid - 0.48) / 0.145, 2)) * heroWeight;
        const ringBand = ringBandRaw < 0.03 ? 0 : Math.pow(ringBandRaw, 0.86);
        const innerEyeFade = THREE.MathUtils.smoothstep(distFromMid, 0.28, 0.41);
        const ringZone = ringBand;

        // Curated editorial tilt angles, straightening smoothly on hover/drag
        const gentleSway = Math.sin(elapsed * 0.34 + cfg.phase) * 0.04;
        const dragSwingZ = isGrabbed ? THREE.MathUtils.clamp(-dragVelX * 0.1, -0.22, 0.22) : 0;
        const targetRoll = (c.baseTilt * 0.88 + gentleSway) * (1 - c.focus) + dragSwingZ;
        c.roll = THREE.MathUtils.lerp(c.roll, targetRoll, 1 - Math.exp(-dt * 10));

        const maxTilt = Math.min(0.16, cfg.tiltAmp * 0.62);
        const tiltX =
          (Math.sin(elapsed * 0.34 + cfg.phase) * maxTilt * (1 - c.focus)) +
          birthBankX * (1 - c.focus) +
          (isGrabbed ? THREE.MathUtils.clamp(dragVelY * 0.09, -0.2, 0.2) : 0);
        const tiltY =
          (Math.cos(elapsed * 0.3 + cfg.phase * 1.2) * maxTilt * (1 - c.focus)) +
          birthBankY * (1 - c.focus) +
          (isGrabbed ? THREE.MathUtils.clamp(dragVelX * 0.1, -0.22, 0.22) : 0);

        const depthEmergence = (1 - THREE.MathUtils.smoothstep(rpNormCurrent, 0.0, 0.16)) * -2.0;
        const targetZ = isGrabbed ? 1.35 : cfg.z + depthEmergence * heroWeight + c.focus * 0.65;
        c.z = THREE.MathUtils.lerp(c.z, targetZ, 1 - Math.exp(-dt * 11));
        const { halfW, halfH } = getFrustumAtZ(c.z);
        _heroPos.set(c.nx * halfW, c.ny * halfH, c.z);
        _heroEuler.set(tiltX, tiltY, c.roll);
        _heroQuat.setFromEuler(_heroEuler);

        // Unidirectional 5-column upward cascade (Inner -> Outer, mirrored in RTL)
        // Each column stays strictly locked on its diagonal rail; top cards lead slightly to
        // open the vertical gutter with living film-strip tension. Zero sideways explode, zero blur cliff.
        let cascadeLocalY = 0;
        let cascadeLocalZ = 0;
        let cascadePitchX = 0;
        if (exitRaw > 0.0005) {
          const seqIdx = rtl ? c.gridCol : 4 - c.gridCol; // 0 = innermost beside headline, 4 = outermost
          const rowFromTop = Math.max(0, c.gridCount - 1 - c.gridRow);
          const cardDelay = seqIdx * 0.09 + rowFromTop * 0.014;
          const localExit = THREE.MathUtils.clamp((exitRaw - cardDelay) / 0.55, 0, 1);
          // Monotonic weighted acceleration: silk departure from rest, brisk glide off the top lip
          const le = localExit * localExit * (1.85 - 0.85 * localExit);
          cascadeLocalY = cascadeTravel * le;
          cascadeLocalZ = 0.1 * le;
          cascadePitchX = 0.055 * le;
        }

        const focusLock = exitRaw > 0.02 ? 0 : c.focus;

        // Tilted 3D mosaic grid slot pose ([6, 6, 7, 7, 6]) with gentle living diagonal drift into exit
        const livingDrift = THREE.MathUtils.smoothstep(rawProgress, 0.45, 1.0) * (pitchY * 0.22);
        const staggerY = c.gridCol % 2 === 1 ? 0.42 : 0.0;
        const localX = (c.gridCol - 2.0) * pitchX;
        const localY = (c.gridRow - (c.gridCount - 1) * 0.5 + staggerY) * pitchY + gridBreathY + livingDrift + cascadeLocalY;
        const localZ = focusLock * 0.34 + cascadeLocalZ;
        _cardLocalPos.set(localX, localY, localZ).applyQuaternion(_gridQuat);
        _cardGridWorld.copy(_gridOrigin).add(_cardLocalPos);

        const microBreathTilt = 1 - Math.min(1, exitRaw * 3);
        _gridFocusEuler.set(
          Math.sin(elapsed * 0.5 + c.gridCol * 0.6) * 0.01 * microBreathTilt + cascadePitchX,
          Math.cos(elapsed * 0.45 + c.gridRow * 0.5) * 0.012 * microBreathTilt,
          0
        );
        _gridFinalQuat.copy(_gridQuat).multiply(_heroQuat.setFromEuler(_gridFocusEuler));
        _heroQuat.setFromEuler(_heroEuler);

        // Compute true travel vector for coherent blur orientation and subtle banking
        const travelDx = _cardGridWorld.x - _heroPos.x;
        const travelDy = _cardGridWorld.y - _heroPos.y;
        const travelDist = Math.hypot(travelDx, travelDy);
        if (travelDist > 0.0005) {
          _flightDir.set(travelDx / travelDist, travelDy / travelDist);
        } else {
          _flightDir.set(rtl ? 1 : -1, 0);
        }

        // Single unified gentle upward arc + layered column depth (no pinwheel fighting)
        const depthArc = flightArc * (0.42 + c.gridCol * 0.11);
        _pos.lerpVectors(_heroPos, _cardGridWorld, gridMix);
        _pos.y += flightArc * 0.24;
        _pos.z += depthArc;

        _quat.slerpQuaternions(_heroQuat, _gridFinalQuat, gridMix);
        const flightBankZ = -_flightDir.x * flightArc * 0.04;
        if (Math.abs(flightBankZ) > 0.0001) {
          _bankQuat.setFromAxisAngle(_zAxis, flightBankZ);
          _quat.multiply(_bankQuat);
        }

        // Smoothly collapse bleed padding from HERO_QUAD_MUL -> 1.0 as cards lock into the 3D mosaic grid
        const innerSpan = THREE.MathUtils.lerp(HERO_INNER_SPAN, 1, gridMix);
        const quadMul = 1 / innerSpan;
        const grabScaleBoost = isGrabbed ? 1.12 : 1 + focusLock * 0.08;
        const heroScale = c.baseScaleY * c.heroScaleMul * radialGrowth * grabScaleBoost * quadMul;
        const gridScale = gridCardScale * (1 + focusLock * 0.075);
        _scale.setScalar(THREE.MathUtils.lerp(heroScale, gridScale, gridMix));
        c.renderAspect = THREE.MathUtils.lerp(c.heroAspect, 0.75, gridMix);

        c.worldMatrix.compose(_pos, _quat, _scale);
        c.sortDepth = _pos.z;

        const speed = Math.hypot(c.vx, c.vy);
        if (speed > 0.0005) {
          _worldVelDir.set(c.vx / speed, c.vy / speed);
        } else {
          _worldVelDir.set(1, 0);
        }

        _finalVelDir.copy(_worldVelDir).lerp(_flightDir, flightArc * 0.85);
        if (_finalVelDir.lengthSq() > 0.0001) _finalVelDir.normalize();

        _eulerTmp.setFromQuaternion(_quat, 'XYZ');
        const cosR = Math.cos(-_eulerTmp.z);
        const sinR = Math.sin(-_eulerTmp.z);
        _localVel.set(
          _finalVelDir.x * cosR - _finalVelDir.y * sinR,
          _finalVelDir.x * sinR + _finalVelDir.y * cosR
        );
        if (_localVel.lengthSq() > 0.0001) _localVel.normalize();

        // Distortion strictly ONLY while crossing the invisible ring band or fast flick morphs.
        // During the settled hold & 5-column upward cascade, blur/chroma stay 0.00 (1-tap fast shader!).
        const opticalMul = (1 - c.focus) * heroWeight;
        const dragSpeed = isGrabbed ? Math.hypot(dragVelX, dragVelY) : 0;
        const dragPrism = isGrabbed ? Math.min(0.42, dragSpeed * 0.24) : 0;

        const scrollKick = Math.min(0.45, scrollVel * 0.38) * heroWeight;
        const ringBlur = ringZone * (0.90 + scrollKick * 0.32);
        const ringChroma = ringZone * (0.96 + scrollKick * 0.38);

        // Gate morph shutter smear by smoothed scroll speed so slow scrolls stay sharp without flicker
        const morphSpeedGate = THREE.MathUtils.smoothstep(smoothSpeedMetric, 0.03, 0.72);
        const flightBurst = flightArc * morphSpeedGate * (0.28 + Math.min(0.46, smoothSpeedMetric * 0.3));
        const eyeAlpha = isGrabbed ? 1.0 : innerEyeFade;
        // Softly feather opacity strictly behind the original transparent h-20 header bar so nav links stay crisp
        const headerFeather = isGrabbed ? 1.0 : 1 - THREE.MathUtils.smoothstep(c.ny, 0.78, 1.08) * 0.42;
        const baseHeroOpacity = isGrabbed
          ? 1.0
          : Math.min(1.0, radialFade * eyeAlpha * headerFeather * (1 - ringZone * 0.12));

        // Subtle depth-based separation so overlapping corner prints read distinctly foreground vs background
        const depthTone = THREE.MathUtils.clamp((c.z + 1.8) / 2.2, 0, 1);
        const depthWash = isGrabbed ? 0 : (1 - depthTone) * 0.08 * heroWeight * (1 - c.focus);

        c.velDirX = _localVel.x;
        c.velDirY = _localVel.y;
        c.blur = exitRaw > 0.0005
          ? 0
          : Math.min(
              1.0,
              ringBlur * opticalMul + flightBurst * 0.52 + dragPrism * 0.42 + c.hoverPulse * 0.14 * heroWeight
            );
        c.chroma = exitRaw > 0.0005
          ? 0
          : Math.min(
              1.0,
              ringChroma * opticalMul + flightBurst * 0.6 + dragPrism + c.hoverPulse * 0.34 * heroWeight
            );
        c.opacity = THREE.MathUtils.lerp(baseHeroOpacity, 1.0, gridMix);
        c.innerSpan = innerSpan;
        const waveSign = rtl ? 1 : -1;
        c.bend =
          (0.025 + c.blur * 0.16) *
            cfg.bendScale *
            opticalMul *
            Math.sin(elapsed * 0.42 + cfg.phase) +
          flightArc * 0.16 * waveSign * morphSpeedGate +
          gridMix * 0.035;
        c.twist = (c.blur + flightBurst) * 0.12 * cfg.bendScale * (1 - c.focus);
        c.wave = (c.blur + flightBurst) * 0.18 * cfg.bendScale * (1 - c.focus) * (1 - gridMix * 0.85);
        c.time = elapsed + cfg.phase;
        c.cornerRadius = gridMix * 0.048;
        c.gridMix = gridMix;
        c.whiteWash = isGrabbed ? 0 : Math.min(0.24, developWash * (1 - c.focus) + depthWash);
        c.contrastBoost = 0.25 + depthTone * 0.06 + focusLock * 0.05;
        c.printReveal = gridMix > 0.02 || isGrabbed ? 1.0 : THREE.MathUtils.lerp(printReveal, 1.0, c.focus);
      }

      // Single crisp direct render pass — pure #FFFFFF whitespace, zero fixed donut distortion artifact!
      uploadInstances();
      renderer.render(scene, camera);
    };

    const useExternalLoop = Boolean(renderFrameRef) && !reducedMotion && !isSoftwareGl;

    const tick = (now: number) => {
      if (disposed) return;
      renderStep(now);
      if (reducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (renderFrameRef) {
      renderFrameRef.current = useExternalLoop
        ? (now: number, dt: number) => renderStep(now, dt)
        : null;
    }

    triggerRender = () => {
      if (disposed || contextLost) return;
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else if (useExternalLoop) {
        renderStep(performance.now());
      }
    };

    if (useExternalLoop) {
      // Paint frame 0 immediately; subsequent frames fire synchronously from PremotioScrollShowcase
      renderStep(performance.now(), 0.016);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (renderFrameRef) {
        renderFrameRef.current = null;
      }
      cancelAnimationFrame(rafId);
      clearTimeout(syncTimerId);
      clearTimeout(retryTimerId);
      clearTimeout(hiResTimerId);
      setBodyCursor('', false);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      mutationObserver.disconnect();

      scene.remove(instancedMesh);
      geometry.dispose();
      material.dispose();
      atlasTexture.dispose();
      if (atlasTexture !== placeholderTex) placeholderTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      {glUnavailable && (
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden bg-[#FFFFFF] opacity-90"
        >
          <div className="absolute top-[16%] start-[4%] w-[18vw] max-w-[200px] aspect-[3/4] -rotate-6 bg-[#F5F5F7] rounded-sm overflow-hidden">
            <img src={FAST_ATLAS_URL} alt="" className="absolute top-0 left-0 w-[800%] h-[400%] max-w-none" />
          </div>
          <div className="absolute bottom-[16%] end-[6%] w-[20vw] max-w-[220px] aspect-[3/4] rotate-6 bg-[#F5F5F7] rounded-sm overflow-hidden">
            <img src={FAST_ATLAS_URL} alt="" className="absolute top-0 left-[-300%] w-[800%] h-[400%] max-w-none" />
          </div>
        </div>
      )}
    </div>
  );
}
