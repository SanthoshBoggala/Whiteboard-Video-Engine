import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import type {CartoonSceneP, CharP, ItemP, VsSideP} from "../types";
import {fit, popAt, progressAt} from "../lib/rough";
import type {CP} from "./shared";
import {PLACES_EXTRA} from "./cartoon_extra/places";
import {GLYPHS_EXTRA, GROUND_EXTRA} from "./cartoon_extra/icons";
import {POSES_EXTRA} from "./cartoon_extra/poses";

// Free "stick figure explainer" look: everything is drawn in code (no images, no API).
const INK = "#1A1A1A", W = 1920, H = 1080;
const S = {stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const};
const font = "Inter, sans-serif";
const CAP = "'Luckiest Guy', Impact, sans-serif", OUT = "#0B1224";
let ENH = false;   // enhancements shared by cartoon + navy: big labels, camera crops, slow zoom, word-highlight subtitles, blink, new character options
let NAVY = false;  // set once per CartoonScene render: night-blue storybook look (rounded full-colour people, subtitles)
type Pt = [number, number];
const pts = (a: Pt[]) => a.map((p) => p.join(",")).join(" ");

/* ---------- backgrounds ---------- */
const Place: React.FC<{place: CartoonSceneP["place"]}> = ({place}) => {
  const Extra = PLACES_EXTRA[place];
  if (Extra) return <Extra />;
  if (place === "room") return (
    <g {...S}>
      <rect x="0" y="0" width={W} height="800" fill="#F0DDB8" stroke="none" />
      <rect x="0" y="0" width={W} height="90" fill="#F7ECD2" stroke="none" />
      <line x1="0" y1="90" x2={W} y2="90" />
      <polygon points={`0,800 ${W},800 ${W},${H} 0,${H}`} fill="#7A5232" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={200 + i * 300} y1="800" x2={i * 380 - 300} y2={H} strokeWidth={3} />)}
      <rect x="1500" y="190" width="300" height="400" fill="#BFE6FA" /><line x1="1650" y1="190" x2="1650" y2="590" /><line x1="1500" y1="390" x2="1800" y2="390" />
      <path d="M 880 0 L 1040 0 L 1010 60 L 910 60 Z" fill="#F4D77A" />
      <rect x="520" y="560" width="880" height="270" rx="30" fill="#7F8FA3" />
      <rect x="470" y="620" width="120" height="210" rx="30" fill="#8B9BB0" /><rect x="1330" y="620" width="120" height="210" rx="30" fill="#8B9BB0" />
      <path d="M 220 800 L 220 560 M 220 700 Q 120 640 130 560 M 220 700 Q 320 640 310 540 M 220 640 Q 190 540 230 470" fill="none" stroke="#3F7A3F" strokeWidth={14} />
      <path d="M 150 800 L 175 900 L 265 900 L 290 800 Z" fill="#B87A56" />
    </g>);
  if (place === "outdoor") return (
    <g {...S}>
      <rect width={W} height="720" fill="#BFE6FA" stroke="none" />
      <circle cx="1680" cy="150" r="80" fill="#F7D774" />
      <path d="M 300 160 q 40 -60 100 -30 q 50 -50 110 0 q 60 0 50 50 L 300 180 Z" fill="#fff" />
      <path d={`M 0 700 Q 600 660 1200 705 T ${W} 690 L ${W} ${H} L 0 ${H} Z`} fill="#D2B48C" />
      <rect x="1560" y="420" width="46" height="300" fill="#8B5E3C" /><circle cx="1583" cy="360" r="150" fill="#6DB36D" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${400 + i * 560} 900 l -10 -40 M ${400 + i * 560} 900 l 6 -46 M ${400 + i * 560} 900 l 22 -36`} fill="none" strokeWidth={4} />)}
    </g>);
  if (place === "office") return (
    <g {...S}>
      <rect width={W} height="800" fill="#E7ECF2" stroke="none" />
      <rect x="0" y="800" width={W} height="280" fill="#9AA5B1" />
      <rect x="1590" y="150" width="270" height="440" fill="#BFE6FA" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={1606 + i * 62} y={340 - (i % 2) * 90} width="48" height={250 + (i % 2) * 90} fill="#AEBBC9" />)}
      <rect x="260" y="720" width="1400" height="46" fill="#B07A4A" /><rect x="320" y="766" width="40" height="180" fill="#B07A4A" /><rect x="1560" y="766" width="40" height="180" fill="#B07A4A" />
    </g>);
  if (place === "city") return (
    <g {...S}>
      <rect width={W} height="760" fill="#BFE6FA" stroke="none" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const h = 260 + ((i * 97) % 280), x = 40 + i * 270;
        return <g key={i}><rect x={x} y={760 - h} width="230" height={h} fill={i % 2 ? "#A9B7C6" : "#C3CEDA"} />
          {Array.from({length: 12}).map((_, k) => <rect key={k} x={x + 26 + (k % 3) * 62} y={760 - h + 30 + Math.floor(k / 3) * 56} width="34" height="30" fill="#F4F1DE" strokeWidth={3} />)}</g>;
      })}
      <rect y="760" width={W} height="320" fill="#6B6F76" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={120 + i * 320} y="930" width="170" height="14" fill="#F4F1DE" stroke="none" />)}
    </g>);
  if (place === "desert") return (
    <g {...S}>
      <rect width={W} height={H} fill="#CDA574" stroke="none" />
      <rect width={W} height="330" fill="#BFE6FA" stroke="none" /><line x1="0" y1="330" x2={W} y2="330" />
      <path d="M 120 760 Q 300 600 700 610 Q 1000 560 1400 620 Q 1800 650 1800 760 Q 1700 900 1300 930 Q 900 960 500 920 Q 160 890 120 760 Z" fill="#AB8559" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}><rect x={90 + i * 250} y={420 + (i % 2) * 20} width="18" height="70" fill="#8B5E3C" /></g>)}
      <path d="M 60 430 Q 600 470 1860 430" fill="none" strokeWidth={3} />
    </g>);
  if (place === "sunset") return (
    <g {...S}>
      <defs><linearGradient id="sunsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2B1A4" /><stop offset="1" stopColor="#F9D6AA" /></linearGradient></defs>
      <rect width={W} height="560" fill="url(#sunsky)" stroke="none" />
      <rect y="560" width={W} height="520" fill="#C99C65" stroke="none" /><line x1="0" y1="560" x2={W} y2="560" />
      {[[100, 100, 700], [900, 190, 1500], [300, 260, 800]].map(([x, y, x2], i) => <line key={i} x1={x} y1={y} x2={x2} y2={y} stroke="#F7C2B4" strokeWidth={14} />)}
      <path d="M 0 700 Q 500 650 1000 700 T 1920 690" fill="none" strokeWidth={3} stroke="#B58A55" />
    </g>);
  if (place === "night") return (
    <g {...S}>
      <rect width={W} height={H} fill="#14213D" stroke="none" />
      {Array.from({length: 26}).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={30 + ((i * 97) % 520)} r={i % 3 ? 3 : 5} fill="#F4F1DE" stroke="none" />)}
      <circle cx="1620" cy="170" r="75" fill="#F4F1DE" />
      <rect y="760" width={W} height="320" fill="#2B3A55" stroke="none" /><line x1="0" y1="760" x2={W} y2="760" />
    </g>);
  if (place === "bank") return (
    <g {...S}>
      <rect width={W} height="780" fill="#EADFC8" stroke="none" />
      <rect y="780" width={W} height="300" fill="#CFC7B6" stroke="none" /><line x1="0" y1="780" x2={W} y2="780" />
      {[110, 330, 1000, 1220].map((x) => <rect key={x} x={x} y="110" width="70" height="670" fill="#F6F1E6" />)}
      <rect x="0" y="40" width={W} height="60" fill="#F6F1E6" />
      <rect x="520" y="600" width="880" height="180" fill="#B07A4A" /><rect x="560" y="380" width="800" height="220" fill="#BFE6FA" />
      <line x1="960" y1="380" x2="960" y2="600" />
      <circle cx="1690" cy="470" r="190" fill="#A7ADB5" /><circle cx="1690" cy="470" r="120" fill="#C9CFD6" />
      {[0, 1, 2, 3].map((i) => <line key={i} x1="1690" y1="470" x2={1690 + Math.cos((i * Math.PI) / 2 + 0.6) * 110} y2={470 + Math.sin((i * Math.PI) / 2 + 0.6) * 110} strokeWidth={9} />)}
      <circle cx="1690" cy="470" r="26" fill="#F2C94C" />
    </g>);
  if (place === "park") return (
    <g {...S}>
      <rect width={W} height="700" fill="#BFE6FA" stroke="none" />
      <circle cx="320" cy="150" r="75" fill="#F7D774" />
      <rect y="700" width={W} height="380" fill="#8FCB81" stroke="none" /><line x1="0" y1="700" x2={W} y2="700" />
      <path d="M 700 1080 Q 900 880 1250 700 L 1330 700 Q 1150 900 1180 1080 Z" fill="#E6DCC3" />
      {[[1560, 330], [1790, 400]].map(([x, y], i) => <g key={i}><rect x={x - 22} y={y + 60} width="44" height="320" fill="#8B5E3C" /><circle cx={x} cy={y} r={i ? 120 : 150} fill="#6DB36D" /></g>)}
      <rect x="170" y="560" width="420" height="30" fill="#B07A4A" /><rect x="170" y="490" width="420" height="24" fill="#B07A4A" />
      <rect x="200" y="590" width="26" height="130" fill="#7A5232" /><rect x="536" y="590" width="26" height="130" fill="#7A5232" />
    </g>);
  if (place === "kitchen") return (
    <g {...S}>
      <rect width={W} height="820" fill="#F5E6C8" stroke="none" />
      <rect y="820" width={W} height="260" fill="#C9A27A" stroke="none" /><line x1="0" y1="820" x2={W} y2="820" />
      {[0, 1, 2].map((i) => <g key={i}><rect x={150 + i * 300} y="90" width="280" height="260" fill="#C79A66" /><rect x={160 + i * 300} y="320" width="18" height="12" fill="#7A5232" /></g>)}
      <rect x="1180" y="150" width="340" height="300" fill="#BFE6FA" /><line x1="1350" y1="150" x2="1350" y2="450" /><line x1="1180" y1="300" x2="1520" y2="300" />
      <rect x="100" y="600" width="1000" height="220" fill="#B07A4A" /><rect x="100" y="580" width="1000" height="30" fill="#E6DCC3" />
      <rect x="1400" y="560" width="400" height="260" fill="#D9DEE3" /><circle cx="1500" cy="560" r="34" fill="#9AA5B1" /><circle cx="1700" cy="560" r="34" fill="#9AA5B1" />
      <rect x="1470" y="640" width="260" height="130" rx="10" fill="#C9CFD6" />
    </g>);
  if (place === "school") return (
    <g {...S}>
      <rect width={W} height="840" fill="#F0E4D0" stroke="none" />
      <rect y="840" width={W} height="240" fill="#C9A27A" stroke="none" /><line x1="0" y1="840" x2={W} y2="840" />
      <rect x="330" y="110" width="1260" height="470" fill="#8B5E3C" /><rect x="360" y="140" width="1200" height="410" fill="#2F5D50" />
      {[0, 1, 2].map((i) => <line key={i} x1="440" y1={230 + i * 90} x2={1000 + i * 160} y2={230 + i * 90} stroke="#F4F1DE" strokeWidth={8} />)}
      <rect x="330" y="580" width="1260" height="20" fill="#B07A4A" />
      {[260, 1460].map((x) => <g key={x}><rect x={x} y="760" width="240" height="30" fill="#B07A4A" /><rect x={x + 20} y="790" width="20" height="110" fill="#7A5232" /><rect x={x + 200} y="790" width="20" height="110" fill="#7A5232" /></g>)}
    </g>);
  if (place === "mountain") return (
    <g {...S}>
      <rect width={W} height="820" fill="#CFE8F7" stroke="none" />
      <circle cx="1620" cy="150" r="70" fill="#F7D774" />
      <polygon points="0,820 420,300 760,820" fill="#8EA2B5" /><polygon points="500,820 1000,160 1500,820" fill="#7C92A8" /><polygon points="1200,820 1640,380 1920,820" fill="#8EA2B5" />
      <polygon points="1000,160 900,300 960,270 1000,320 1050,270 1100,300" fill="#fff" />
      <polygon points="420,300 360,390 410,370 440,400 480,360" fill="#fff" />
      <rect y="820" width={W} height="260" fill="#8FCB81" stroke="none" /><line x1="0" y1="820" x2={W} y2="820" />
    </g>);
  if (place === "beach") return (
    <g {...S}>
      <rect width={W} height="430" fill="#BFE6FA" stroke="none" />
      <circle cx="320" cy="170" r="80" fill="#F7D774" />
      <rect y="430" width={W} height="210" fill="#6FB7E0" stroke="none" /><line x1="0" y1="430" x2={W} y2="430" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${120 + i * 330} 520 q 40 -30 80 0 t 80 0`} fill="none" stroke="#fff" strokeWidth={6} />)}
      <path d="M 0 640 Q 500 610 1000 650 T 1920 630 L 1920 1080 L 0 1080 Z" fill="#F2D9A0" />
      <path d="M 1640 760 Q 1650 560 1610 380" fill="none" stroke="#8B5E3C" strokeWidth={26} />
      {[-120, -50, 30, 110].map((dx, i) => <path key={i} d={`M 1610 380 q ${dx} -90 ${dx * 1.6} ${20 + i * 10}`} fill="none" stroke="#3F9A4F" strokeWidth={22} />)}
    </g>);
  if (place === "store") return (
    <g {...S}>
      <rect width={W} height="840" fill="#F0E4D0" stroke="none" />
      <rect y="840" width={W} height="240" fill="#B9B3A6" stroke="none" /><line x1="0" y1="840" x2={W} y2="840" />
      {Array.from({length: 16}).map((_, i) => <rect key={i} x={i * 120} y="0" width="120" height="90" fill={i % 2 ? "#fff" : "#D9534F"} />)}
      {[0, 1, 2].map((r) => <g key={r}><rect x="160" y={250 + r * 190} width="1600" height="16" fill="#B07A4A" />
        {Array.from({length: 11}).map((_, k) => <rect key={k} x={190 + k * 142} y={190 + r * 190} width="96" height="60" fill={["#4C7BD9", "#F2C94C", "#7DB36A", "#E39A8F"][(k + r) % 4]} />)}</g>)}
    </g>);
  if (place === "stage") return (
    <g {...S}>
      <rect width={W} height={H} fill="#2A1F2D" stroke="none" />
      <polygon points="880,0 1040,0 1500,880 420,880" fill="#F4F1DE" opacity="0.18" stroke="none" />
      <rect x="0" y="0" width="300" height={H} fill="#8E2C3B" /><rect x="1620" y="0" width="300" height={H} fill="#8E2C3B" />
      {[0, 1, 2].map((i) => <line key={i} x1={80 + i * 90} y1="0" x2={80 + i * 90} y2={H} strokeWidth={3} />)}
      {[0, 1, 2].map((i) => <line key={i} x1={1700 + i * 90} y1="0" x2={1700 + i * 90} y2={H} strokeWidth={3} />)}
      <rect y="880" width={W} height="200" fill="#8B5E3C" stroke="none" /><line x1="0" y1="880" x2={W} y2="880" />
    </g>);
  return (
    <g {...S}>
      <rect width={W} height={H} fill="#F4EFE2" stroke="none" />
      <rect y="860" width={W} height="220" fill="#E6DCC3" stroke="none" /><line x1="0" y1="860" x2={W} y2="860" />
    </g>);
};

const SKY_PLACES = ["suburb_street", "outdoor", "park", "beach", "village", "garden", "backyard", "mountain", "farm", "playground", "sports_field"];
const Atmosphere: React.FC<{place: string}> = ({place}) => {
  const f = useCurrentFrame();
  return (
    <g stroke="none">
      {SKY_PLACES.includes(place) && [0, 1, 2].map((i) => {
        const x = ((f * (0.5 + i * 0.25) + i * 700) % 2500) - 300, y = 70 + i * 70;
        return <g key={i} transform={`translate(${x} ${y})`} fill="#ffffffcc"><ellipse cx="0" cy="0" rx="90" ry="26" /><ellipse cx="-50" cy="12" rx="60" ry="22" /><ellipse cx="55" cy="10" rx="70" ry="24" /></g>;
      })}
      <defs><radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="62%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.22" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#vig)" />
    </g>);
};
let CAMV = 0;  // 0 = full view, 1 = zoom to the left, 2 = zoom to the right (varies the same place between scenes)
const Bg: React.FC<{place: CartoonSceneP["place"]}> = ({place}) => (
  <>
    {CAMV ? <g transform={CAMV === 1 ? `translate(0 ${-0.3 * H}) scale(1.3)` : `translate(${-0.3 * W} ${-0.3 * H}) scale(1.3)`}><Place place={place} /></g> : <Place place={place} />}
    {ENH && <Atmosphere place={place} />}
    {NAVY && <><rect width={W} height={H} fill="#5A7CC0" style={{mixBlendMode: "multiply"}} stroke="none" /><rect width={W} height={H} fill="#0F1E40" opacity={0.38} stroke="none" /></>}
  </>
);

/* ---------- stick figure ---------- */
const mir = (a: [Pt, Pt]): [Pt, Pt] => [[-a[0][0], a[0][1]], [-a[1][0], a[1][1]]];
const DOWN: [Pt, Pt] = [[-45, -225], [-55, -150]];
const STAND: Pt[][] = [[[0, -180], [-42, 0]], [[0, -180], [42, 0]]];
type Skel = {dy: number; rot: number; legs: Pt[][]; arms: [[Pt, Pt], [Pt, Pt]]};
// upper body is drawn in a group shifted down by dy and rotated by rot around the hip; legs are absolute.
const SK: Record<string, Skel> = {
  down: {dy: 0, rot: 0, legs: STAND, arms: [DOWN, mir(DOWN)]},
  cheer: {dy: 0, rot: 0, legs: STAND, arms: [[[-75, -350], [-95, -440]], mir([[-75, -350], [-95, -440]])]},
  shrug: {dy: 0, rot: 0, legs: STAND, arms: [[[-95, -255], [-160, -300]], mir([[-95, -255], [-160, -300]])]},
  wide: {dy: 0, rot: 0, legs: STAND, arms: [[[-110, -322], [-215, -400]], mir([[-110, -322], [-215, -400]])]},
  point: {dy: 0, rot: 0, legs: STAND, arms: [DOWN, [[90, -310], [235, -330]]]},
  think: {dy: 0, rot: 0, legs: STAND, arms: [DOWN, [[65, -235], [18, -335]]]},
  bend: {dy: 0, rot: 38, legs: STAND, arms: [[[40, -262], [112, -232]], [[52, -250], [126, -214]]]},
  sit: {dy: 140, rot: 0, legs: [[[0, -40], [-85, -108], [-140, -8]], [[0, -40], [85, -26], [168, -8]]], arms: [DOWN, mir(DOWN)]},
  scratch: {dy: 0, rot: 0, legs: STAND, arms: [DOWN, [[96, -340], [62, -446]]]},
  hips: {dy: 0, rot: 0, legs: STAND, arms: [[[-102, -250], [-46, -200]], mir([[-102, -250], [-46, -200]])]},
  jump: {dy: -90, rot: 0, legs: [[[0, -270], [-62, -200], [-108, -120]], [[0, -270], [72, -176], [104, -96]]], arms: [[[-80, -430], [-150, -520]], mir([[-80, -430], [-150, -520]])]},
  run: {dy: 0, rot: 12, legs: [[[0, -180], [-70, -100], [-135, -22]], [[0, -180], [62, -92], [50, 0]]], arms: [[[-62, -250], [-122, -306]], [[64, -250], [112, -186]]]},
  palms: {dy: 0, rot: 0, legs: STAND, arms: [[[-100, -235], [-168, -188]], mir([[-100, -235], [-168, -188]])]},
  slump: {dy: 140, rot: 26, legs: [[[0, -40], [-85, -108], [-140, -8]], [[0, -40], [85, -26], [168, -8]]], arms: [[[34, -250], [70, -168]], [[46, -240], [92, -160]]]},
  lounge: {dy: 168, rot: -64, legs: [[[0, -12], [125, -34], [236, -8]], [[0, -12], [130, -2], [246, 14]]], arms: [[[-30, -330], [-62, -430]], [[30, -330], [62, -430]]]},
  kneel: {dy: 95, rot: 14, legs: [[[0, -85], [70, -14], [-32, 2]], [[0, -85], [-34, -50], [-104, 0]]], arms: [[[40, -262], [112, -232]], [[52, -250], [126, -214]]]},
  ...POSES_EXTRA,
};
const Face: React.FC<{mood: string}> = ({mood}) => {
  const line = {fill: "none", stroke: INK, strokeWidth: 5, strokeLinecap: "round" as const};
  const eye = mood === "excited" ? <><circle cx="-26" cy="-420" r="13" fill="#fff" stroke={INK} strokeWidth={4} /><circle cx="26" cy="-420" r="13" fill="#fff" stroke={INK} strokeWidth={4} /><circle cx="-26" cy="-420" r="5" fill={INK} /><circle cx="26" cy="-420" r="5" fill={INK} /></>
    : <><circle cx="-26" cy="-420" r={mood === "shocked" ? 9 : mood === "angry" ? 5 : 6} fill={INK} /><circle cx="26" cy="-420" r={mood === "shocked" ? 9 : mood === "angry" ? 5 : 6} fill={INK} /></>;
  return (
    <g>
      {eye}
      {mood === "happy" && <path d="M -26 -390 Q 0 -362 26 -390" {...line} />}
      {mood === "sad" && <path d="M -24 -372 Q 0 -396 24 -372" {...line} />}
      {mood === "shocked" && <ellipse cx="0" cy="-378" rx="12" ry="18" fill={INK} />}
      {mood === "thinking" && <><path d="M -20 -378 L 20 -384" {...line} /><path d="M -46 -446 L -12 -454" {...line} /></>}
      {mood === "angry" && <><path d="M -46 -452 L -12 -436" {...line} /><path d="M 46 -452 L 12 -436" {...line} /><path d="M -24 -372 L -12 -384 L 0 -372 L 12 -384 L 24 -372" {...line} strokeWidth={4} /></>}
      {mood === "excited" && <path d="M -26 -388 Q 0 -346 26 -388 Z" fill="#F28B9B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      {mood === "worried" && <><path d="M -46 -438 L -14 -452" {...line} /><path d="M 46 -438 L 14 -452" {...line} /><path d="M -20 -376 Q -10 -388 0 -376 Q 10 -364 20 -376" {...line} strokeWidth={4} /></>}
    </g>);
};
const Hat: React.FC<{hat: string}> = ({hat}) => hat === "cap" ? (
  <g {...S}><path d="M -78 -428 A 78 78 0 0 1 78 -428 Z" fill="#4C7BD9" /><path d="M 20 -432 L 135 -420 L 135 -404 L 20 -412 Z" fill="#3A63B8" /></g>
) : hat === "explorer" ? (
  <g {...S}><path d="M -72 -470 Q -68 -545 0 -548 Q 68 -545 72 -470 Z" fill="#C9A66B" /><ellipse cx="0" cy="-468" rx="128" ry="22" fill="#D6B67E" /><path d="M -70 -490 Q 0 -478 70 -490" fill="none" /></g>
) : null;
const Hair: React.FC<{fill?: string}> = ({fill = "#6B4423"}) => {  // spiky brown fringe over the top of the head
  const out: Pt[] = [];
  const n = 11;
  for (let k = 0; k <= n; k++) {
    const a = Math.PI * (1.08 + (0.84 * k) / n), r = k % 2 ? 104 : 80;
    out.push([Math.cos(a) * r, -408 + Math.sin(a) * r]);
  }
  const inner: Pt[] = [];
  for (let k = n; k >= 0; k--) { const a = Math.PI * (1.08 + (0.84 * k) / n); inner.push([Math.cos(a) * 62, -408 + Math.sin(a) * 62 + (k % 2 ? 14 : 0)]); }
  return <polygon points={pts([...out, ...inner])} fill={fill} {...S} strokeWidth={5} />;
};
const Outfit: React.FC<{outfit: string; color?: string}> = ({outfit, color = "#6FB1F2"}) => outfit === "hoodie" ? (
  <g {...S} strokeWidth={5}><ellipse cx="0" cy="-312" rx="62" ry="24" fill={color} /><polygon points="-52,-306 52,-306 58,-180 -58,-180" fill={color} /><rect x="-30" y="-230" width="60" height="34" rx="8" fill="#00000026" strokeWidth={3} /></g>
) : outfit === "dress" ? (
  <g {...S} strokeWidth={5}><polygon points="-50,-308 50,-308 104,-70 -104,-70" fill={color} /><path d="M -64 -190 Q 0 -172 64 -190" fill="none" strokeWidth={4} /></g>
) : outfit === "fur" ? (
  <polygon points={pts([[-52, -300], [30, -306], [58, -250], [52, -190], [40, -170], [28, -196], [14, -166], [0, -194], [-14, -164], [-28, -194], [-44, -170], [-56, -230]])} fill="#8B5A2B" {...S} strokeWidth={5} />
) : outfit === "suit" ? (
  <g {...S} strokeWidth={5}><polygon points="-52,-306 52,-306 56,-180 -56,-180" fill="#22345A" /><polygon points="-14,-306 14,-306 0,-250" fill="#fff" strokeWidth={3} /><polygon points="-6,-296 6,-296 10,-230 0,-214 -10,-230" fill="#D9534F" strokeWidth={3} /></g>
) : null;

const HairStyle: React.FC<{style: string; fill: string}> = ({style, fill}) => {
  const st = {stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const};
  if (style === "bald") return null;
  if (style === "short") return <path d="M -82 -418 Q -90 -506 0 -506 Q 90 -506 82 -418 Q 62 -462 0 -462 Q -62 -462 -82 -418 Z" fill={fill} {...st} />;
  if (style === "bun") return <g {...st}><circle cx="0" cy="-520" r="34" fill={fill} /><path d="M -82 -418 Q -90 -506 0 -506 Q 90 -506 82 -418 Q 62 -462 0 -462 Q -62 -462 -82 -418 Z" fill={fill} /></g>;
  if (style === "curly") return <g {...st} fill={fill}>{[-70, -42, -14, 14, 42, 70].map((x, i) => <circle key={i} cx={x} cy={-470 - Math.cos((x / 70) * 1.2) * 14 + 14} r="30" />)}</g>;
  return <path d="M -84 -410 Q -96 -508 0 -508 Q 96 -508 84 -410 Q 70 -466 6 -470 Q -40 -440 -84 -410 Z" fill={fill} {...st} />;  // long: fringe (the long back is drawn behind the head)
};
const SKIN = {light: "#F2C29B", tan: "#D9A06B", dark: "#8A5A3C"}, SHIRT = {blue: "#6FB1F2", black: "#2A2F3A", red: "#D9534F", green: "#4FA85A", white: "#EEF3FB"};
const Limb: React.FC<{a: Pt[]; color: string; w: number}> = ({a, color, w}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points={pts(a)} stroke={OUT} strokeWidth={w + 12} /><polyline points={pts(a)} stroke={color} strokeWidth={w} /></g>);
const PersonLegs: React.FC<{sk: Skel; c: CharP}> = ({sk, c}) => (
  <>{sk.legs.map((l, i) => <g key={i}><Limb a={l} color={c.outfit === "dress" ? SKIN[c.skin ?? "light"] : "#E9E4D6"} w={c.outfit === "dress" ? 28 : 36} /><ellipse cx={l[l.length - 1][0] + (i ? 14 : -14)} cy={l[l.length - 1][1] + 2} rx="34" ry="14" fill="#5A3A22" stroke={OUT} strokeWidth={5} /></g>)}</>);
const PersonUpper: React.FC<{c: CharP; sk: Skel}> = ({c, sk}) => {
  const f = useCurrentFrame(), blink = f % 118 > 113;
  const skin = SKIN[c.skin ?? "light"], shirt = SHIRT[c.shirt ?? "blue"], hairC = c.skin === "dark" ? "#15151A" : "#6B4423", st = {stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const};
  const arm = ([e, h]: [Pt, Pt]) => {
    const sh: Pt = [e[0] < 0 ? -48 : 48, -300];
    return <g><Limb a={[sh, e]} color={shirt} w={38} /><Limb a={[e, h]} color={skin} w={28} /><circle cx={h[0]} cy={h[1]} r="23" fill={skin} {...st} strokeWidth={5} /></g>;
  };
  return (
    <>
      <rect x="-22" y="-352" width="44" height="46" fill={skin} {...st} />
      {c.outfit === "dress"
        ? <g {...st}><path d="M -52 -312 Q 0 -336 52 -312 L 66 -196 L 108 -70 Q 0 -46 -108 -70 L -66 -196 Z" fill={shirt} /><path d="M -66 -196 Q 0 -178 66 -196" fill="none" strokeWidth={5} /><path d="M -22 -326 Q 0 -300 22 -326" fill="none" strokeWidth={5} /></g>
        : c.outfit === "hoodie"
        ? <g {...st}><ellipse cx="0" cy="-322" rx="66" ry="26" fill={shirt} /><path d="M -60 -312 Q 0 -342 60 -312 L 68 -186 Q 0 -164 -68 -186 Z" fill={shirt} /><path d="M -34 -150 Q 0 -140 34 -150 L 30 -200 Q 0 -190 -30 -200 Z" fill="#00000026" strokeWidth={4} /><path d="M -14 -312 L -12 -250 M 14 -312 L 12 -250" fill="none" stroke="#fff" strokeWidth={4} /></g>
        : c.outfit === "none"
        ? <g {...st}><path d="M -58 -312 Q 0 -342 58 -312 L 64 -190 Q 0 -168 -64 -190 Z" fill={shirt} /><path d="M -20 -330 L 0 -292 L 20 -330 Z" fill="#fff" opacity={0.5} strokeWidth={4} /><rect x="-64" y="-196" width="128" height="14" fill="#5A3A22" /></g>
        : <Outfit outfit={c.outfit} />}
      {arm(sk.arms[0])}{arm(sk.arms[1])}
      <circle cx="-80" cy="-402" r="17" fill={skin} {...st} strokeWidth={5} /><circle cx="80" cy="-402" r="17" fill={skin} {...st} strokeWidth={5} />
      {c.hair_style === "long" && <path d="M -90 -430 Q -108 -330 -74 -290 L 74 -290 Q 108 -330 90 -430 Z" fill={hairC} {...st} />}
      <ellipse cx="0" cy="-408" rx="82" ry="88" fill={skin} {...st} />
      {c.hat !== "cap" && c.hat !== "explorer" && ((c.hair_style ?? "spiky") === "spiky" ? <Hair fill={hairC} /> : <HairStyle style={c.hair_style ?? "spiky"} fill={hairC} />)}
      {c.beard && <path d="M -68 -384 Q -62 -326 0 -320 Q 62 -326 68 -384 Q 40 -362 0 -362 Q -40 -362 -68 -384 Z" fill={hairC} {...st} />}
      {c.mood !== "excited" && [-26, 26].map((x) => <ellipse key={x} cx={x} cy={-420} rx="15" ry="17" fill="#fff" stroke={OUT} strokeWidth={3} />)}
      <Face mood={c.mood} />
      {c.glasses && <g fill="#ffffff22" stroke={OUT} strokeWidth={5}><circle cx="-28" cy="-420" r="25" /><circle cx="28" cy="-420" r="25" /><line x1="-3" y1="-420" x2="3" y2="-420" /><line x1="-53" y1="-422" x2="-80" y2="-430" /><line x1="53" y1="-422" x2="80" y2="-430" /></g>}
      {blink && <g><ellipse cx="-26" cy="-420" rx="19" ry="21" fill={skin} /><ellipse cx="26" cy="-420" rx="19" ry="21" fill={skin} /><path d="M -42 -418 Q -26 -410 -10 -418 M 10 -418 Q 26 -410 42 -418" fill="none" stroke={OUT} strokeWidth={5} /></g>}
      <Hat hat={c.hat} />
    </>);
};

const Figure: React.FC<{x: number; y: number; k: number; c: CharP; at: number; phase: number; boost?: number}> = ({x, y, k, c, at, phase, boost = 1}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), s = popAt(f, fps, at), bob = Math.sin(f / 16 + phase) * 5;
  const sk = SK[c.pose] ?? SK.down;
  const arm = ([e, h]: [Pt, Pt]) => (
    <g>
      <polyline points={`0,-300 ${e[0]},${e[1]} ${h[0]},${h[1]}`} fill="none" {...S} strokeWidth={8} />
      <ellipse cx={h[0]} cy={h[1]} rx="20" ry="13" fill="#fff" {...S} strokeWidth={4} />
    </g>);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k * boost * Math.min(s, 1.04)})`} opacity={Math.min(s, 1)} {...S}>
      <ellipse cx="0" cy="8" rx="95" ry="14" fill={NAVY ? "#00000066" : "#00000022"} stroke="none" />
      {c.fx === "hero" && (
        <g transform="translate(-150 -10) scale(1.04)" fill="#B9D3F5" stroke="none" opacity={0.9}>
          <path d="M -30 -330 Q -260 -300 -340 -50 L -262 -96 L -214 -16 L -120 -112 Z" />
          <circle cx="0" cy="-408" r="82" /><polygon points="-56,-330 56,-330 48,-190 -48,-190" /><polygon points="-48,-200 -4,-200 -46,0 -90,0" /><polygon points="4,-200 48,-200 92,0 48,0" />
        </g>)}
      {c.fx === "money_rain" && Array.from({length: 16}).map((_, i) => {
        const t = ((f * (3 + (i % 4)) + i * 83) % 760), x = -330 + ((i * 97) % 660), y = -560 + t, rot = Math.sin(f / 9 + i) * 24 + i * 15;
        return i % 4 === 3
          ? <circle key={i} cx={x} cy={y} r="13" fill="#F2C94C" strokeWidth={4} />
          : <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}><rect x="-36" y="-19" width="72" height="38" rx="5" fill="#BFE3A8" strokeWidth={4} /><circle r="9" fill="#8FCB81" strokeWidth={3} /></g>;
      })}
      {NAVY ? <PersonLegs sk={sk} c={c} /> : sk.legs.map((l, i) => <g key={i}><polyline points={pts(l)} fill="none" strokeWidth={8} /><ellipse cx={l[l.length - 1][0] + (i ? 12 : -12)} cy={l[l.length - 1][1] + 2} rx="30" ry="11" fill="#fff" strokeWidth={5} /></g>)}
      <g transform={`translate(0 ${sk.dy}) rotate(${sk.rot} 0 -180)`}>
        {NAVY ? <PersonUpper c={c} sk={sk} /> : <>
        <line x1="0" y1="-330" x2="0" y2="-180" strokeWidth={8} />
        <Outfit outfit={c.outfit} color={SHIRT[c.shirt ?? "blue"]} />
        {arm(sk.arms[0])}{arm(sk.arms[1])}
        {c.hair_style === "long" && <path d="M -88 -430 Q -104 -330 -72 -292 L 72 -292 Q 104 -330 88 -430 Z" fill={c.skin === "dark" ? "#15151A" : "#6B4423"} {...S} strokeWidth={5} />}
        <circle cx="0" cy="-408" r="78" fill="#fff" strokeWidth={7} />
        {c.hair === "messy" && <Hair />}
        {c.hair_style && c.hair_style !== "spiky" && c.hat !== "cap" && c.hat !== "explorer" && <HairStyle style={c.hair_style} fill={c.skin === "dark" ? "#15151A" : "#6B4423"} />}
        {c.beard && <path d="M -66 -384 Q -60 -326 0 -320 Q 60 -326 66 -384 Q 40 -362 0 -362 Q -40 -362 -66 -384 Z" fill={c.skin === "dark" ? "#15151A" : "#6B4423"} {...S} strokeWidth={5} />}
        <Face mood={c.mood} />
        {c.glasses && <g fill="#ffffff55" stroke={INK} strokeWidth={5}><circle cx="-28" cy="-420" r="25" /><circle cx="28" cy="-420" r="25" /><line x1="-3" y1="-420" x2="3" y2="-420" /><line x1="-53" y1="-422" x2="-78" y2="-430" /><line x1="53" y1="-422" x2="78" y2="-430" /></g>}
        {ENH && f % 118 > 113 && <g><ellipse cx="-26" cy="-420" rx="19" ry="21" fill="#fff" /><ellipse cx="26" cy="-420" rx="19" ry="21" fill="#fff" /><path d="M -42 -418 Q -26 -410 -10 -418 M 10 -418 Q 26 -410 42 -418" fill="none" stroke={INK} strokeWidth={5} /></g>}
        <Hat hat={c.hat} /></>}
        {ENH && c.mood === "shocked" && (
          <g stroke={OUT} strokeWidth={9} strokeLinecap="round" transform={`translate(0 ${Math.sin(f / 3) * 4})`}>
            {[-48, -22, 4].map((a, i) => <line key={i} x1={Math.cos(((a - 90) * Math.PI) / 180) * 112 + 60} y1={-408 + Math.sin(((a - 90) * Math.PI) / 180) * 112 - 40} x2={Math.cos(((a - 90) * Math.PI) / 180) * 146 + 60} y2={-408 + Math.sin(((a - 90) * Math.PI) / 180) * 146 - 40} />)}
            <text x="-118" y="-470" fontSize="96" fill="#E0524E" stroke={OUT} strokeWidth={10} paintOrder="stroke" fontFamily={CAP} textAnchor="middle" transform="rotate(-14 -118 -470)">!</text>
          </g>)}
      </g>
      {c.fx === "sweat" && [0, 1, 2].map((i) => {
        const t = ((f * 2 + i * 40) % 120) / 120;
        return <path key={i} transform={`translate(${112 + i * 22} ${-470 + t * 110 + sk.dy})`} d="M 0 -22 Q 14 2 0 12 Q -14 2 0 -22 Z" fill="#8EC5F0" strokeWidth={4} opacity={1 - t * 0.6} />;
      })}
      {c.shake && (
        <g transform={`translate(0 ${sk.dy})`} fill="none" strokeWidth={5} opacity={0.75 + 0.25 * Math.sin(f / 2.5)}>
          {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M ${d * (130 + i * 26)} -400 Q ${d * (160 + i * 30)} -340 ${d * (130 + i * 26)} -280`} />))}
        </g>
      )}
    </g>
  );
};

/* ---------- props ---------- */
const Glyph: React.FC<{kind: string}> = ({kind}) => {
  switch (kind) {
    case "coin": case "dollar": return <g {...S}><circle r="70" fill="#F2C94C" /><circle r="50" fill="none" strokeWidth={3} /><text y="22" textAnchor="middle" fontSize="64" fontWeight="800" fill={INK} stroke="none" fontFamily={font}>$</text></g>;
    case "bag": return <g {...S}><path d="M -50 -20 Q -85 40 -45 78 L 45 78 Q 85 40 50 -20 Z" fill="#7DB36A" /><path d="M -32 -20 L -42 -62 L 42 -62 L 32 -20" fill="#7DB36A" /><text y="52" textAnchor="middle" fontSize="54" fontWeight="800" fill={INK} stroke="none" fontFamily={font}>$</text></g>;
    case "chart_up": case "chart_down": { const up = kind === "chart_up", c = up ? "#4FA85A" : "#D9534F"; return <g {...S}><rect x="-80" y="-70" width="160" height="140" rx="8" fill="#fff" /><polyline points={up ? "-60,40 -20,0 10,15 55,-40" : "-60,-40 -20,0 10,-15 55,40"} fill="none" stroke={c} strokeWidth={10} /><path d={up ? "M 55 -40 L 28 -38 M 55 -40 L 54 -14" : "M 55 40 L 28 38 M 55 40 L 54 14"} fill="none" stroke={c} strokeWidth={10} /></g>; }
    case "car": return <g {...S}><path d="M -90 25 L -80 -5 Q -50 -40 0 -40 Q 45 -40 62 -8 L 90 0 L 90 32 L -90 32 Z" fill="#4C7BD9" /><path d="M -50 -8 L -35 -28 L -2 -28 L -2 -8 Z M 8 -8 L 8 -28 L 36 -28 L 50 -8 Z" fill="#CFE3F7" strokeWidth={3} /><circle cx="-50" cy="34" r="20" fill="#333" /><circle cx="52" cy="34" r="20" fill="#333" /></g>;
    case "house": return <g {...S}><rect x="-60" y="-10" width="120" height="85" fill="#F4D6A0" /><polygon points="-80,-10 0,-70 80,-10" fill="#C0644A" /><rect x="-14" y="30" width="28" height="45" fill="#8B5E3C" /></g>;
    case "bank": return <g {...S}><polygon points="0,-75 -85,-30 85,-30" fill="#F2C94C" /><rect x="-85" y="-30" width="170" height="12" fill="#fff" />{[-60, -20, 20, 60].map((x) => <rect key={x} x={x - 9} y="-16" width="18" height="70" fill="#fff" />)}<rect x="-95" y="54" width="190" height="16" fill="#E6DCC3" /></g>;
    case "laptop": return <g {...S}><rect x="-70" y="-60" width="140" height="95" rx="6" fill="#CFE3F7" /><path d="M -90 35 L 90 35 L 70 58 L -70 58 Z" fill="#C9CFD6" /></g>;
    case "clock": return <g {...S}><circle r="70" fill="#fff" /><path d="M 0 0 L 0 -45 M 0 0 L 32 14" fill="none" strokeWidth={8} /></g>;
    case "shield": return <g {...S}><path d="M 0 -78 L 62 -52 Q 62 30 0 78 Q -62 30 -62 -52 Z" fill="#6FA8DC" /><path d="M -26 0 L -6 22 L 28 -22" fill="none" stroke="#fff" strokeWidth={10} /></g>;
    case "doc": return <g {...S}><path d="M -55 -75 L 25 -75 L 55 -45 L 55 75 L -55 75 Z" fill="#fff" />{[-30, -5, 20, 45].map((y) => <line key={y} x1="-32" y1={y} x2="32" y2={y} strokeWidth={4} />)}</g>;
    case "campfire": return <g {...S}>{Array.from({length: 8}).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 62} cy={38 + Math.sin(a) * 18} rx="24" ry="17" fill="#A7ADB5" strokeWidth={4} />; })}<path d="M 0 -78 Q 42 -22 22 22 Q 0 44 -22 22 Q -42 -22 0 -78 Z" fill="#F28C28" /><path d="M 0 -34 Q 18 -4 8 16 Q 0 26 -8 16 Q -18 -4 0 -34 Z" fill="#F7D774" strokeWidth={3} /></g>;
    case "rock": return <g {...S}><path d="M -90 55 Q -100 -20 -40 -52 Q 20 -80 72 -32 Q 104 10 90 55 Z" fill="#A7ADB5" /><path d="M -30 -20 Q 0 -34 30 -18" fill="none" strokeWidth={3} /></g>;
    case "spear": return <g {...S}><g transform="rotate(35)"><line x1="0" y1="84" x2="0" y2="-52" stroke="#8B5E3C" strokeWidth={9} /><polygon points="0,-100 -17,-50 17,-50" fill="#A7ADB5" /><line x1="-10" y1="-44" x2="10" y2="-36" strokeWidth={4} /></g></g>;
    case "crate": return <g {...S}><polygon points="-70,-20 -42,-48 98,-48 70,-20" fill="#C79A66" /><rect x="-70" y="-20" width="140" height="82" fill="#B07A4A" /><line x1="-70" y1="12" x2="70" y2="12" strokeWidth={3} /><line x1="-70" y1="40" x2="70" y2="40" strokeWidth={3} /></g>;
    case "bone": return <g {...S}><g transform="rotate(-20)"><rect x="-58" y="-13" width="116" height="26" rx="12" fill="#F3E9CF" />{[[-62, -14], [-62, 14], [62, -14], [62, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="17" fill="#F3E9CF" />)}</g></g>;
    case "piggy": return <g {...S}><ellipse cy="10" rx="82" ry="56" fill="#F2A7B5" /><polygon points="-30,-38 -18,-72 4,-44" fill="#F2A7B5" /><ellipse cx="80" cy="18" rx="20" ry="16" fill="#E88CA0" /><circle cx="44" cy="-8" r="7" fill={INK} stroke="none" /><rect x="-52" y="52" width="22" height="30" fill="#F2A7B5" /><rect x="22" y="52" width="22" height="30" fill="#F2A7B5" /><line x1="-18" y1="-44" x2="14" y2="-44" strokeWidth={8} /><path d="M -80 6 q -26 -4 -14 -26" fill="none" /></g>;
    case "lock": return <g {...S}><path d="M -32 0 L -32 -35 Q -32 -78 0 -78 Q 32 -78 32 -35 L 32 0" fill="none" strokeWidth={12} /><rect x="-55" y="0" width="110" height="82" rx="12" fill="#F2C94C" /><circle cy="34" r="11" fill={INK} stroke="none" /><rect x="-5" y="38" width="10" height="24" fill={INK} stroke="none" /></g>;
    case "key": return <g {...S}><circle cx="-48" cy="0" r="34" fill="#F2C94C" /><circle cx="-48" cy="0" r="12" fill="#fff" /><rect x="-14" y="-9" width="104" height="18" fill="#F2C94C" /><rect x="52" y="9" width="14" height="26" fill="#F2C94C" /><rect x="74" y="9" width="14" height="20" fill="#F2C94C" /></g>;
    case "calculator": return <g {...S}><rect x="-55" y="-78" width="110" height="156" rx="12" fill="#C9CFD6" /><rect x="-42" y="-64" width="84" height="32" fill="#CFE3F7" strokeWidth={3} />{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={-28 + c * 28} cy={-8 + r * 28} r="9" fill="#fff" strokeWidth={3} />))}</g>;
    case "trophy": return <g {...S}><path d="M -45 -70 L 45 -70 L 38 -10 Q 30 36 0 40 Q -30 36 -38 -10 Z" fill="#F2C94C" /><path d="M -45 -56 Q -78 -50 -62 -18 Q -54 -4 -40 -2 M 45 -56 Q 78 -50 62 -18 Q 54 -4 40 -2" fill="none" /><rect x="-8" y="40" width="16" height="24" fill="#F2C94C" /><rect x="-36" y="64" width="72" height="14" fill="#B07A4A" /></g>;
    case "hourglass": return <g {...S}><path d="M -45 -74 L 45 -74 L 45 -64 L 8 0 L 45 64 L 45 74 L -45 74 L -45 64 L -8 0 L -45 -64 Z" fill="#CFE3F7" /><polygon points="-30,64 30,64 8,34 -8,34" fill="#F2C94C" stroke="none" /><polygon points="-8,-40 8,-40 0,-6" fill="#F2C94C" stroke="none" /></g>;
    case "rocket": return <g {...S}><path d="M 0 -88 Q 44 -40 36 40 L -36 40 Q -44 -40 0 -88 Z" fill="#fff" /><path d="M 0 -88 Q 20 -66 26 -50 L -26 -50 Q -20 -66 0 -88 Z" fill="#D9534F" /><circle cy="-14" r="18" fill="#BFE6FA" /><polygon points="-36,10 -66,52 -36,40" fill="#D9534F" /><polygon points="36,10 66,52 36,40" fill="#D9534F" /><path d="M -20 40 Q 0 96 20 40 Z" fill="#F28C28" /></g>;
    case "cart": return <g {...S}><path d="M -90 -60 L -60 -60 L -34 28 L 60 28" fill="none" strokeWidth={9} /><path d="M -52 -40 L 84 -40 L 62 12 L -38 12 Z" fill="#CFE3F7" /><circle cx="-24" cy="56" r="14" fill="#333" /><circle cx="48" cy="56" r="14" fill="#333" /></g>;
    case "phone": return <g {...S}><rect x="-38" y="-78" width="76" height="156" rx="16" fill="#333" /><rect x="-30" y="-62" width="60" height="112" fill="#CFE3F7" strokeWidth={3} /><circle cy="64" r="6" fill="#fff" strokeWidth={3} /></g>;
    case "card": return <g {...S}><rect x="-88" y="-54" width="176" height="108" rx="14" fill="#4C7BD9" /><rect x="-88" y="-30" width="176" height="24" fill="#1A1A1A" /><rect x="-66" y="14" width="34" height="26" rx="5" fill="#F2C94C" strokeWidth={3} /></g>;
    case "receipt": return <g {...S}><path d="M -48 -78 L 48 -78 L 48 78 L 32 66 L 16 78 L 0 66 L -16 78 L -32 66 L -48 78 Z" fill="#fff" />{[-48, -22, 4, 30].map((y) => <line key={y} x1="-28" y1={y} x2="28" y2={y} strokeWidth={4} />)}</g>;
    case "scale": return <g {...S}><line x1="0" y1="-70" x2="0" y2="64" strokeWidth={9} /><rect x="-40" y="62" width="80" height="14" fill="#B07A4A" /><line x1="-80" y1="-52" x2="80" y2="-52" strokeWidth={9} />{[-80, 80].map((x) => <g key={x}><line x1={x} y1="-52" x2={x - 30} y2="-4" strokeWidth={4} /><line x1={x} y1="-52" x2={x + 30} y2="-4" strokeWidth={4} /><path d={`M ${x - 40} -4 L ${x + 40} -4 Q ${x + 30} 26 ${x} 26 Q ${x - 30} 26 ${x - 40} -4 Z`} fill="#F2C94C" /></g>)}</g>;
    case "fire": return <g {...S}><path d="M 0 -84 Q 52 -24 28 28 Q 0 56 -28 28 Q -52 -24 0 -84 Z" fill="#F28C28" /><path d="M 0 -36 Q 22 -4 10 22 Q 0 32 -10 22 Q -22 -4 0 -36 Z" fill="#F7D774" strokeWidth={3} /></g>;
    case "star": return <g {...S}><polygon points="0,-80 23,-26 80,-22 36,16 50,72 0,42 -50,72 -36,16 -80,-22 -23,-26" fill="#F2C94C" /></g>;
    case "gift": return <g {...S}><rect x="-62" y="-20" width="124" height="90" fill="#D9534F" /><rect x="-70" y="-44" width="140" height="30" fill="#E8776F" /><rect x="-12" y="-44" width="24" height="114" fill="#F2C94C" /><path d="M 0 -44 Q -50 -90 -34 -50 Z M 0 -44 Q 50 -90 34 -50 Z" fill="#F2C94C" /></g>;
    case "umbrella": return <g {...S}><path d="M -90 0 Q -80 -86 0 -88 Q 80 -86 90 0 Q 60 -14 45 0 Q 20 -14 0 0 Q -20 -14 -45 0 Q -60 -14 -90 0 Z" fill="#4C7BD9" /><path d="M 0 0 L 0 70 Q 0 90 -22 84" fill="none" strokeWidth={9} /></g>;
    case "bench": return <g {...S}><rect x="-150" y="-46" width="300" height="24" rx="6" fill="#B07A4A" /><rect x="-150" y="-86" width="300" height="22" rx="6" fill="#B07A4A" /><rect x="-120" y="-22" width="18" height="86" fill="#7A5232" /><rect x="102" y="-22" width="18" height="86" fill="#7A5232" /><line x1="-140" y1="-64" x2="-140" y2="-46" /><line x1="140" y1="-64" x2="140" y2="-46" /></g>;
    case "beach_chair": return <g {...S}><polygon points="-120,70 -60,-8 190,34 150,70" fill="#F28C28" /><polygon points="-60,-8 -150,-96 -104,-120 -2,-4" fill="#F28C28" /><line x1="-100" y1="70" x2="-60" y2="30" strokeWidth={8} /><line x1="120" y1="70" x2="120" y2="40" strokeWidth={8} /></g>;
    default: { const X = GLYPHS_EXTRA[kind]; return X ? <X /> : <g {...S}><circle cy="-15" r="50" fill="#F7E27A" /><rect x="-22" y="35" width="44" height="32" rx="6" fill="#C9CFD6" /></g>; }
  }
};
const Arrow: React.FC<{dir: "up" | "down"}> = ({dir}) => (
  <path transform={`translate(0 -135) ${dir === "down" ? "scale(1 -1)" : ""}`} d="M 0 -36 L 34 0 L 13 0 L 13 36 L -13 36 L -13 0 L -34 0 Z" fill={dir === "up" ? "#5BAA5B" : "#D9534F"} {...S} strokeWidth={4} />
);
const GROUND = ["campfire", "rock", "spear", "crate", "bone", "bench", "beach_chair"];
const isGround = (it: ItemP) => GROUND.includes(it.kind) || GROUND_EXTRA.includes(it.kind);
const ItemView: React.FC<{it: ItemP; x: number; y: number; k: number; at: number; pulse?: number}> = ({it, x, y, k, at, pulse = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), s = popAt(frame, fps, at);
  return (
    <g transform={`translate(${x} ${y}) scale(${k * Math.min(s, 1.05) * (1 + 0.16 * pulse)})`} opacity={Math.min(s, 1)}>
      <Glyph kind={it.kind} />{it.arrow && <Arrow dir={it.arrow} />}
      {it.label && (NAVY
        ? <text y={isGround(it) ? -96 : 130} textAnchor="middle" fontSize="56" fill="#fff" stroke={OUT} strokeWidth={13} paintOrder="stroke" strokeLinejoin="round" fontFamily={CAP} style={{whiteSpace: "pre"}}>{it.label}</text>
        : <text y={isGround(it) ? -92 : 118} textAnchor="middle" fontSize="34" fontWeight="800" fill={INK} stroke="#fff" strokeWidth={5} paintOrder="stroke" fontFamily={font} style={{whiteSpace: "pre"}}>{it.label}</text>)}
    </g>);
};

const Bubble: React.FC<{c: CharP; fx: number; fy: number; left: boolean; at: number}> = ({c, fx, fy, left, at}) => {
  const frame = useCurrentFrame();
  const bx = left ? fx - 130 - 360 : fx + 130;
  return (
    <g transform={`translate(${bx} ${fy})`} opacity={progressAt(frame, at, 8)}>
      <polygon points={left ? "340,100 392,150 296,112" : "20,100 -32,150 64,112"} fill="#fff" {...S} />
      <rect width="360" height="120" rx="30" fill="#fff" {...S} />
      <text x="180" y="76" textAnchor="middle" fontSize={fit(c.say ?? "", 52, 12, 34)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{c.say}</text>
    </g>);
};
const Thought: React.FC<{c: CharP; fx: number; fy: number; left: boolean; at: number}> = ({c, fx, fy, left, at}) => {
  const frame = useCurrentFrame();
  const cx = left ? fx - 330 : fx + 330, cy = fy + 40, pos = Array.from({length: 12}).map((_, i) => [Math.cos((i / 12) * Math.PI * 2) * 200, Math.sin((i / 12) * Math.PI * 2) * 62] as Pt);
  const dir = left ? 1 : -1;
  return (
    <g opacity={progressAt(frame, at, 8)}>
      {[[dir * -150, 120, 17], [dir * -190, 150, 11]].map(([dx, dy, r], i) => <circle key={i} cx={cx + dx} cy={cy + dy + 20} r={r} fill="#fff" {...S} strokeWidth={4} />)}
      <g {...S}>{pos.map(([x, y], i) => <circle key={i} cx={cx + x} cy={cy + y} r="46" fill="#fff" />)}<ellipse cx={cx} cy={cy} rx="200" ry="62" fill="#fff" stroke="none" /></g>
      <g fill="#fff" stroke="none">{pos.map(([x, y], i) => <circle key={i} cx={cx + x} cy={cy + y} r="42" />)}<ellipse cx={cx} cy={cy} rx="200" ry="64" /></g>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={fit(c.think ?? "", 50, 13, 30)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{c.think}</text>
    </g>);
};
const headY = (c: CharP, k: number, baseY: number) => baseY - k * (408 - (SK[c.pose] ?? SK.down).dy) - 60;

/* ---------- versus (split screen with a tick and a cross) ---------- */
const Mark: React.FC<{kind: "check" | "cross"; x: number; y: number; at: number}> = ({kind, x, y, at}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), s = popAt(f, fps, at);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(s, 1.1)})`} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={20} stroke={kind === "check" ? "#4FA85A" : "#D9534F"}>
      {kind === "check" ? <path d="M -52 6 L -16 44 L 56 -42" /> : <path d="M -46 -46 L 46 46 M 46 -46 L -46 46" />}
    </g>);
};
const SideView: React.FC<{side: VsSideP; cx: number; at: number; phase: number}> = ({side, cx, at, phase}) => {
  const frame = useCurrentFrame(), baseY = 1030, k = 0.98, ch = side.character, n = side.items.length;
  return (
    <g>
      {side.mark && <Mark kind={side.mark} x={cx} y={190} at={at} />}
      {side.label && <text x={cx} y={320} textAnchor="middle" fontSize={fit(side.label, 56, 16, 40)} fontWeight="800" fill={NAVY ? "#fff" : INK} stroke={NAVY ? OUT : "none"} strokeWidth={NAVY ? 6 : 0} paintOrder="stroke" fontFamily={font} opacity={progressAt(frame, at + 4, 10)}>{side.label}</text>}
      {side.items.map((it, i) => ch
        ? <ItemView key={i} it={{...it, label: it.label}} k={1.2} x={cx + (n === 1 ? 250 : i ? 280 : -280)} y={880} at={at + 10 + i * 12} />
        : <ItemView key={i} it={it} k={1.7} x={cx + (n === 1 ? 0 : i ? 190 : -190)} y={610} at={at + 10 + i * 12} />)}
      {ch && <Figure x={cx} y={baseY} k={k} c={ch} at={at + 2} phase={phase} />}
      {ch?.say && <Bubble c={ch} fx={cx} fy={headY(ch, k, baseY) - 20} left={cx < W / 2} at={at + 16} />}
    </g>);
};

/* narration shown as big outlined subtitles, a few words at a time, spread over the scene by length */
const chunk = (text: string): string[] => {
  const out: string[] = []; let cur: string[] = [];
  for (const w of text.split(/\s+/).filter(Boolean)) {
    cur.push(w);
    if (cur.length >= 8 || (cur.length >= 4 && /[.,;:!?]$/.test(w))) { out.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) { if (out.length && cur.length < 3) out[out.length - 1] += " " + cur.join(" "); else out.push(cur.join(" ")); }
  return out;
};
const Subtitles: React.FC<{text: string; frames: number}> = ({text, frames}) => {
  const f = useCurrentFrame(), parts = chunk(text), total = parts.reduce((a, t) => a + t.length, 0) || 1;
  let acc = 0, start = 0, shown = parts[parts.length - 1] ?? "", end = frames;
  for (const t of parts) { start = acc; acc += (t.length / total) * frames; if (f < acc) { shown = t; end = acc; break; } }
  const words = shown.split(" "), chars = words.reduce((a, w) => a + w.length + 1, 0), pos = Math.max(0, Math.min(0.999, (f - start) / Math.max(end - start, 1))) * chars;
  let run = 0, active = 0;
  words.forEach((w, i) => { if (pos >= run) active = i; run += w.length + 1; });
  const size = Math.min(88, 1780 / (shown.length * 0.52));
  return (
    <div style={{position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: CAP, fontSize: size, WebkitTextStroke: `${Math.round(size / 5)}px ${OUT}`, paintOrder: "stroke fill", textShadow: `0 6px 0 ${OUT}`, textTransform: "uppercase", whiteSpace: "nowrap"}}>
      {words.map((w, i) => <span key={i} style={{color: i === active ? "#FFFFFF" : "#FFB020", display: "inline-block", transform: i === active ? "scale(1.12)" : "none", margin: "0 0.14em"}}>{w}</span>)}
    </div>);
};

/* ---- "video, not slideshow": a long scene is cut into beats of about 3 seconds; each beat has a new camera framing,
   the characters change pose and the next item pulses, so something changes every few seconds even inside one sentence ---- */
type Cam = {s: number; x: number; y: number};
const STAGE_CAMS: Cam[] = [{s: 1, x: 0.5, y: 0.5}, {s: 1.14, x: 0.5, y: 0.64}, {s: 1.08, x: 0.4, y: 0.56}, {s: 1.15, x: 0.6, y: 0.62}, {s: 1.06, x: 0.5, y: 0.52}, {s: 1.16, x: 0.45, y: 0.66}];
const CALM_CAMS: Cam[] = [{s: 1, x: 0.5, y: 0.5}, {s: 1.04, x: 0.45, y: 0.5}, {s: 1.02, x: 0.55, y: 0.5}];
// smooth camera: cubic Hermite through the keyframes (continuous speed, no stops, no snaps)
const herm = (p0: number, p1: number, m0: number, m1: number, t: number) => (2 * t ** 3 - 3 * t ** 2 + 1) * p0 + (t ** 3 - 2 * t ** 2 + t) * m0 + (-2 * t ** 3 + 3 * t ** 2) * p1 + (t ** 3 - t ** 2) * m1;
const camAt = (cams: Cam[], b: number, t: number): Cam => {
  const K = (i: number) => cams[Math.max(i, 0) % cams.length], a = K(b), c = K(b + 1), pr = b === 0 ? a : K(b - 1), nx = K(b + 2);
  const ch = (k: "s" | "x" | "y") => herm(a[k], c[k], (c[k] - pr[k]) / 2, (nx[k] - a[k]) / 2, t);
  return {s: ch("s"), x: ch("x"), y: ch("y")};
};
const FLEX_POSES = ["down", "think", "point", "shrug", "cheer", "palms", "hips", "scratch", "present", "wave", "arms_crossed", "hands_behind", "lean_back", "lean_forward", "hand_on_chest", "proud", "hands_on_cheeks", "hands_on_head", "shock_back", "hug_self", "look_far", "facepalm", "head_in_hands", "curious", "listen", "victory", "fists_up", "clap", "open_arms", "tilt_shrug", "sigh"];
const ALT_POSES: Record<string, string[]> = {
  shocked: ["shock_back", "hands_on_head", "hands_on_cheeks", "point"], worried: ["scratch", "shrug", "hug_self"], thinking: ["think", "scratch", "look_far"],
  sad: ["shrug", "palms", "hug_self"], angry: ["point", "hips", "arms_crossed"], excited: ["cheer", "present", "jump"], happy: ["present", "hips", "point", "cheer"],
};
const beatPose = (c: CharP, b: number, i: number): CharP => {
  if (b === 0 || !FLEX_POSES.includes(c.pose)) return c;
  if ((b + i) % 2 === 0) return c;
  const alt = ALT_POSES[c.mood] ?? ALT_POSES.happy;
  return {...c, pose: alt[Math.floor((b + i) / 2) % alt.length]};
};

/* ---- top title ("caption"): pill is the original; marker / banner / chip are newer looks that slide in and leave after ~4 s ---- */
const STOP = new Set("more than worth with that this from into over what your have makes make about were been them they will would could should every just only very much most some many".split(" "));
const keyIdx = (words: string[]): Set<number> => {  // numbers/$/% first; otherwise the first and last meaningful words
  const set = new Set<number>(words.map((w, i) => (/[\d$%]/.test(w) ? i : -1)).filter((i) => i >= 0));
  if (!set.size) { const ok = [...words.keys()].filter((i) => words[i].replace(/\W/g, "").length >= 3 && !STOP.has(words[i].toLowerCase().replace(/\W/g, ""))); [ok[0], ok[ok.length - 1]].forEach((i) => i !== undefined && set.add(i)); }
  return set;
};
const Caption: React.FC<{text: string; variant?: string; frames: number}> = ({text, variant = "chip", frames}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), words = text.split(" "), keys = keyIdx(words);
  if (variant === "pill") return (
    <div style={{position: "absolute", top: 40, left: "50%", transform: "translateX(-50%)", background: "#fff", border: `5px solid ${INK}`, borderRadius: 28, padding: "16px 40px", fontFamily: font, fontWeight: 800, fontSize: fit(text, 60, 30, 40), color: INK, opacity: progressAt(f, 2, 10), whiteSpace: "nowrap"}}>{text}</div>);
  const hold = Math.min(frames - 8, 130), enter = Math.min(popAt(f, fps, 2), 1.06), out = progressAt(f, hold, 12);
  const wrap: React.CSSProperties = {position: "absolute", top: 30, left: 0, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(enter, 1) * (1 - out), transform: `translateY(${(1 - Math.min(enter, 1)) * -70 - out * 50}px) scale(${0.92 + 0.08 * Math.min(enter, 1.06)})`};
  const size = fit(text, 92, 22, 46);
  if (variant === "marker") return (
    <div style={wrap}><div style={{fontFamily: CAP, fontSize: size, textTransform: "uppercase", WebkitTextStroke: `${Math.round(size / 6)}px ${OUT}`, paintOrder: "stroke fill", textShadow: `0 7px 0 ${OUT}`, whiteSpace: "nowrap", letterSpacing: 1}}>
      {words.map((w, i) => <span key={i} style={{color: keys.has(i) ? "#FFB020" : "#fff", margin: "0 0.14em"}}>{w}</span>)}</div></div>);
  if (variant === "banner") return (
    <div style={wrap}><div style={{position: "relative", transform: "rotate(-1.5deg)"}}>
      <div style={{position: "absolute", left: -46, top: 14, width: 80, height: "100%", background: "#16306B", border: `6px solid ${OUT}`, borderRadius: 8, transform: "skewY(8deg)"}} />
      <div style={{position: "absolute", right: -46, top: 14, width: 80, height: "100%", background: "#16306B", border: `6px solid ${OUT}`, borderRadius: 8, transform: "skewY(-8deg)"}} />
      <div style={{position: "relative", background: "linear-gradient(#3D6FC4,#244C9A)", border: `6px solid ${OUT}`, borderRadius: 14, padding: "10px 56px 14px", boxShadow: `0 9px 0 ${OUT}55`, fontFamily: CAP, fontSize: fit(text, 70, 26, 42), whiteSpace: "nowrap", WebkitTextStroke: `7px ${OUT}`, paintOrder: "stroke fill", textTransform: "uppercase"}}>
        {words.map((w, i) => <span key={i} style={{color: keys.has(i) ? "#FFD84D" : "#fff", margin: "0 0.14em"}}>{w}</span>)}</div></div></div>);
  const fade = 1 - progressAt(f, 90, 20);  // the highlighter swipes on, then fades; it is not left on for the whole scene
  let ki = -1;
  return (  // chip: white card, hard shadow, key words get a yellow highlighter swipe that draws on left to right
    <div style={wrap}><div style={{background: "#fff", border: `6px solid ${INK}`, borderRadius: 26, padding: "14px 44px", boxShadow: `9px 9px 0 ${INK}`, fontFamily: font, fontWeight: 900, fontSize: fit(text, 64, 30, 40), color: INK, whiteSpace: "nowrap"}}>
      {words.map((w, i) => {
        const k = keys.has(i) ? ++ki : -1, sw = k >= 0 ? progressAt(f, 16 + k * 10, 14) : 0;
        return (
          <span key={i} style={{position: "relative", display: "inline-block", margin: "0 0.12em", padding: "0 0.18em"}}>
            {k >= 0 && <span style={{position: "absolute", left: 0, right: 0, top: "6%", bottom: "2%", background: "#FFE066", borderRadius: 10, transformOrigin: "left center", transform: `scaleX(${sw}) rotate(-1.5deg)`, opacity: fade}} />}
            <span style={{position: "relative"}}>{w}</span>
          </span>);
      })}</div></div>);
};

export const CartoonScene: React.FC<CP<CartoonSceneP>> = ({scene, p, theme}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  NAVY = theme.name === "navy";
  ENH = NAVY;  // cartoon keeps its original look (user preferred it); enhancements are navy-only for now
  const dur = scene.duration_frames, nb = Math.max(1, Math.round(dur / 100)), blen = dur / nb, b = Math.min(nb - 1, Math.floor(frame / blen)), tb = frame - b * blen;
  const cams = p.layout === "stage" ? STAGE_CAMS : CALM_CAMS, punch = b > 0 ? Math.exp(-tb / 10) : 0;
  const cam = camAt(cams, b, tb / blen), cs = cam.s, cx0 = cam.x, cy0 = cam.y;
  const camT = `translate(${cx0 * W} ${cy0 * H}) scale(${cs}) translate(${-cx0 * W} ${-cy0 * H})`;
  CAMV = ENH ? (parseInt(scene.id.replace(/\D/g, ""), 10) || 0) % 3 : 0;
  const wobble = <defs><filter id="wob" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="5" /></filter></defs>;  // slight hand-inked wobble
  let body: React.ReactNode;
  if (p.layout === "versus" && p.versus) {
    const d = scene.duration_frames, at2 = 10 + Math.round(d * 0.3);
    body = (
      <>
        <rect width={W} height={H} fill={NAVY ? "#1C3263" : "#fff"} />
        <line x1={W / 2} y1="40" x2={W / 2} y2="1040" stroke={NAVY ? "#8FA8D8" : INK} strokeWidth={7} strokeDasharray="34 26" strokeLinecap="round" />
        <SideView side={p.versus.first} cx={480} at={6} phase={0} />
        <SideView side={p.versus.second} cx={1440} at={at2} phase={2} />
      </>);
  } else if (p.layout === "stat" && p.stat) {
    const hasC = p.characters.length > 0, cx = hasC ? 1130 : 960, tone = {green: "#2FA36B", red: "#D9534F", amber: "#E0A100", blue: "#4C7BD9"}[p.stat.tone];
    const pop = popAt(frame, fps, 6);
    body = (
      <>
        <Bg place={p.place} />
        <g transform={`translate(${cx} 470) scale(${Math.min(pop, 1.04)})`} opacity={Math.min(pop, 1)}>
          <rect x="-520" y="-270" width="1040" height="540" rx="44" fill="#fff" {...S} strokeWidth={7} />
          {p.stat.label && <text y="-170" textAnchor="middle" fontSize={fit(p.stat.label, 60, 22, 34)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{p.stat.label}</text>}
          <text y="62" textAnchor="middle" fontSize={fit(p.stat.value, 240, 6, 96)} fontWeight="800" fill={tone} stroke={INK} strokeWidth={8} paintOrder="stroke" fontFamily={font}>{p.stat.value}</text>
          {p.stat.sub && <text y="190" textAnchor="middle" fontSize={fit(p.stat.sub, 46, 28, 28)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{p.stat.sub}</text>}
        </g>
        {p.items.filter((it) => !isGround(it)).slice(0, 2).map((it, i) => <ItemView key={i} it={it} x={cx + (i ? 380 : -380)} y={820} k={0.9} at={16 + i * 8} />)}
        {p.characters.map((c, i) => <Figure key={i} x={330} y={1030} k={0.95} c={c} at={4} phase={i * 2} />)}
      </>);
  } else if (p.layout === "chart" && p.chart) {
    const C = p.chart, hasC = p.characters.length > 0, cx = hasC ? 1130 : 960, d = scene.duration_frames, prog = progressAt(frame, 14, Math.round(d * 0.7)), pop = popAt(frame, fps, 4);
    const tone = {green: "#2FA36B", red: "#D9534F", amber: "#E0A100", blue: "#4C7BD9"}[C.tone], lo = Math.min(0, ...C.points), hi = Math.max(...C.points), cw = 880, ch = 300;
    const X = (i: number) => -cw / 2 + (i * cw) / Math.max(C.points.length - 1, 1), Y = (v: number) => ch / 2 - ((v - lo) / Math.max(hi - lo, 1e-9)) * ch;
    const shownV = C.points[C.points.length - 1] * prog, fmt = (v: number) => `${C.prefix ?? ""}${Math.round(v).toLocaleString("en-US")}${C.suffix ?? ""}`;
    const seg = Math.min(C.points.length - 1, prog * (C.points.length - 1)), i0 = Math.floor(seg), t = seg - i0;
    const hx = X(i0) + (X(Math.min(i0 + 1, C.points.length - 1)) - X(i0)) * t, hy = Y(C.points[i0] + (C.points[Math.min(i0 + 1, C.points.length - 1)] - C.points[i0]) * t);
    body = (
      <>
        <Bg place={p.place} />
        <g transform={`translate(${cx} 520) scale(${Math.min(pop, 1.03)})`} opacity={Math.min(pop, 1)}>
          <rect x="-520" y="-380" width="1040" height="760" rx="44" fill="#fff" {...S} strokeWidth={7} />
          {C.title && <text y="-300" textAnchor="middle" fontSize={fit(C.title, 56, 24, 34)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{C.title}</text>}
          {C.kind === "line" && <text y="-170" textAnchor="middle" fontSize="120" fill={tone} stroke={OUT} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" fontFamily={CAP}>{fmt(shownV)}</text>}
          <g transform="translate(0 120)">
            <line x1={-cw / 2 - 10} y1={ch / 2 + 6} x2={cw / 2 + 10} y2={ch / 2 + 6} stroke={INK} strokeWidth={5} />
            {C.kind === "line" ? (<>
              <polyline points={C.points.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={tone} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog} />
              <circle cx={hx} cy={hy} r="20" fill="#fff" stroke={tone} strokeWidth={9} />
            </>) : C.points.map((v, i) => {
              const bw = cw / C.points.length * 0.62, bx = -cw / 2 + ((i + 0.5) * cw) / C.points.length, bh = (Math.max(v, 0) / Math.max(hi, 1e-9)) * ch * progressAt(frame, 14 + i * 10, Math.round(d * 0.5));
              return <g key={i}><text x={bx} y={ch / 2 - bh - 22} textAnchor="middle" fontSize="84" fill={i === 0 ? tone : "#7C89A6"} stroke={OUT} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" fontFamily={CAP}>{fmt(v * progressAt(frame, 14 + i * 10, Math.round(d * 0.5)))}</text><rect x={bx - bw / 2} y={ch / 2 - bh} width={bw} height={bh} rx="10" fill={i === 0 ? tone : "#9AA7C2"} {...S} strokeWidth={5} />
                {C.labels?.[i] && <text x={bx} y={ch / 2 + 52} textAnchor="middle" fontSize="38" fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{C.labels[i]}</text>}</g>;
            })}
          </g>
          {C.sub && <text y="350" textAnchor="middle" fontSize={fit(C.sub, 40, 34, 26)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{C.sub}</text>}
        </g>
        {p.characters.map((c, i) => <Figure key={i} x={330} y={1030} k={0.95} c={c} at={4} phase={i * 2} />)}
      </>);
  } else if (p.layout === "list" && p.listing) {
    const hasC = p.characters.length > 0, cx = hasC ? 1180 : 960, L = p.listing, n = L.items.length, mk = L.mark === "check" ? "check" : "cross";
    body = (
      <>
        <Bg place={p.place} />
        <rect x={cx - 560} y="150" width="1120" height="800" rx="44" fill="#fff" {...S} strokeWidth={7} />
        {L.title && <text x={cx} y="262" textAnchor="middle" fontSize={fit(L.title, 66, 22, 38)} fontWeight="800" fill={INK} stroke="none" fontFamily={font} opacity={progressAt(frame, 3, 10)}>{L.title}</text>}
        {L.items.map((t, i) => {
          const y = (L.title ? 400 : 330) + i * ((L.title ? 480 : 560) / Math.max(n - 1, 1)) * 0.8;
          return (
            <g key={i} opacity={progressAt(frame, 10 + i * 14, 10)}>
              <Mark kind={mk} x={cx - 440} y={y} at={10 + i * 14} />
              <text x={cx - 370} y={y + 16} fontSize={fit(t, 58, 26, 34)} fontWeight="800" fill={INK} stroke="none" fontFamily={font}>{t}</text>
            </g>);
        })}
        {p.characters.map((c, i) => <Figure key={i} x={330} y={1030} k={0.95} c={c} at={4} phase={i * 2} />)}
      </>);
  } else {
    const row = p.items.filter((it) => !isGround(it)), ground = p.items.filter(isGround);
    const n = row.length, two = p.characters.length === 2, figX = two ? [600, 1320] : [960], baseY = 1030, k = 0.95;
    const itemX = (i: number) => (n === 1 ? 960 : 520 + (i * 880) / (n - 1));
    const slots = two ? [960, 1730, 190] : [1480, 440, 1730, 190];  // ground props sit beside the characters
    body = (
      <>
        <Bg place={p.place} />
        {ENH && n >= 2 && <rect x={itemX(0) - 230} y="110" width={itemX(n - 1) - itemX(0) + 460} height="420" rx="50" fill="#ffffff" opacity={0.62 * Math.min(popAt(frame, fps, 6), 1)} stroke="none" />}
        {row.map((it, i) => <ItemView key={i} pulse={n > 1 && i === b % n ? punch * 0.6 : 0} it={it} x={itemX(i)} y={ENH ? 300 : 360} k={ENH && n <= 3 ? 1.5 : 1.15} at={10 + Math.round((scene.duration_frames * 0.55 * i) / Math.max(n, 1))} />)}
        {ground.map((it, i) => <ItemView key={"g" + i} it={it} x={it.kind === "bench" || it.kind === "beach_chair" ? figX[0] + (it.kind === "beach_chair" ? 30 : 0) : slots[i % slots.length]} y={it.kind === "bench" || it.kind === "beach_chair" ? 965 : 925} k={1.3} at={8 + i * 10} />)}
        {p.characters.map((c, i) => <Figure key={i} x={figX[i]} y={baseY} k={k} c={beatPose(c, b, i)} at={4 + i * 6} phase={i * 2} boost={1} />)}
        {p.characters.map((c, i) => c.say && <Bubble key={"b" + i} c={c} fx={figX[i]} fy={headY(c, k, baseY)} left={two && i === 0} at={18 + i * 8} />)}
        {p.characters.map((c, i) => c.think && <Thought key={"t" + i} c={c} fx={figX[i]} fy={headY(c, k, baseY) - 40} left={two && i === 0} at={18 + i * 8} />)}
      </>);
  }
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: "absolute"}}>
        {wobble}
        <g filter="url(#wob)"><g transform={camT}>{body}</g></g>
      </svg>
      {ENH && <Subtitles text={scene.narration} frames={scene.duration_frames} />}
      {p.caption && NAVY && scene.start_frame === 0 && (
        <div style={{position: "absolute", top: 36, width: "100%", textAlign: "center", fontFamily: CAP, fontSize: fit(p.caption, 96, 14, 56), color: "#FFB020", WebkitTextStroke: `16px ${OUT}`, paintOrder: "stroke fill", textShadow: `0 7px 0 ${OUT}`, opacity: progressAt(frame, 2, 10), whiteSpace: "nowrap"}}>{p.caption.toUpperCase()}</div>
      )}
      {p.caption && !NAVY && <Caption text={p.caption} variant={(p as {capstyle?: string}).capstyle} frames={scene.duration_frames} />}
    </AbsoluteFill>
  );
};
