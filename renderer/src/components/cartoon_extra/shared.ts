// Shared constants for the extra cartoon assets (places, icons, poses). Same look as Cartoon.tsx.
export const INK = "#1A1A1A", W = 1920, H = 1080;
export const S = {stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const};
export const font = "Inter, sans-serif";
export type Pt = [number, number];
export type Skel = {dy: number; rot: number; legs: Pt[][]; arms: [[Pt, Pt], [Pt, Pt]]};
