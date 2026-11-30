/* First screen: the brick stage on the left, the reading side on the right. */
import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MeSprite, faceMe } from "./MeSprite";
import { BlobSprite } from "./BlobSprite";
import { Creature } from "./Creature";
import { TransokSprite } from "./TransokSprite";
import { BrickWallWithDither, CoinSprite, GoldFloor, HeartSprite, SkyStar, StarSprite } from "./PixelSprites";
import { Bubbles, DiverBlob, DivingGear, Glints, WATER_CSS, WaveRow } from "./Water";
import { LangSwitch, useT } from "./i18n";

const onWall = { textShadow: "3px 3px 0 var(--color-ink)" };
const onWallBig = { textShadow: "8px 8px 0 var(--color-ink)" };
/* Every figure on the stage gets the same treatment: a chunky ink outline and a
   hard offset shadow, so a photograph and a pixel sprite sit in one cast. */
const spriteInk = {
	filter:
		"drop-shadow(3px 0 0 var(--color-ink)) drop-shadow(-3px 0 0 var(--color-ink)) drop-shadow(0 3px 0 var(--color-ink)) drop-shadow(0 -3px 0 var(--color-ink)) drop-shadow(7px 7px 0 var(--color-ink))",
};

function Label({ en }: { en: string }) {
	return (
		<div className="flex items-center gap-2.5">
			<StarSprite size={14} />
			<span className="font-pixel text-[20px] leading-none text-gold">{en}</span>
		</div>
	);
}

function GoldButton({ href, icon, children }: { href: string; icon?: string; children: string }) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className="inline-flex items-center justify-center gap-2.5 bg-gold px-6 py-3 font-pixel text-[24px] leading-none text-primary-foreground shadow-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-sm"
		>
			{icon ? <span className={`${icon} size-6`} /> : null}
			{children}
		</a>
	);
}

function QuietLink({ href, children }: { href: string; children: string }) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className="font-pixel text-[24px] text-gold underline decoration-gold underline-offset-[6px]"
		>
			{children}
		</a>
	);
}

/* Intro: the wall starts across the whole stage, then retreats to its 700px
   home in whole 12px cells. The dither band rides on its right edge, and a
   spray of loose bricks flickers just past it, so the edge breaks up into
   pixels instead of sliding like a curtain. */
const WALL_HOME = 700;
const CELL = 12;
const WALL_H = 852;

function hash(a: number, b: number) {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
}

function Debris({ edge }: { edge: number }) {
	const cells: { x: number; y: number; hi: boolean }[] = [];
	for (let col = 0; col < 8; col++) {
		for (let row = 0; row < WALL_H / CELL; row++) {
			const r = hash(edge + col * 13, row);
			if (r < 0.32 * (1 - col / 8)) cells.push({ x: col * CELL, y: row * CELL, hi: r < 0.08 });
		}
	}
	return (
		<svg
			width={8 * CELL}
			height={WALL_H}
			shapeRendering="crispEdges"
			aria-hidden="true"
			className="pointer-events-none absolute top-0"
			style={{ left: edge }}
		>
			{cells.map((c) => (
				<rect
					key={`${c.x}-${c.y}`}
					x={c.x}
					y={c.y}
					width={CELL}
					height={CELL}
					fill={c.hi ? "var(--color-wall-hi)" : "var(--color-wall)"}
				/>
			))}
		</svg>
	);
}

function DissolvingWall() {
	const ref = useRef<HTMLDivElement>(null);
	const [edge, setEdge] = useState(2400);
	const [done, setDone] = useState(false);

	useLayoutEffect(() => {
		const stage = ref.current?.parentElement;
		const stageW = stage?.clientWidth ?? 1440;
		const full = Math.ceil(stageW / CELL) * CELL + 8 * CELL;
		const home = stageW < 900 ? Math.round((stageW - 120) / CELL) * CELL : WALL_HOME;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setEdge(home);
			setDone(true);
			return;
		}
		setEdge(full);
		const delay = 350;
		const duration = 1600;
		let start = 0;
		let frame = 0;
		const tick = (now: number) => {
			if (!start) start = now;
			const t = Math.min(1, Math.max(0, (now - start - delay) / duration));
			const eased = 1 - Math.pow(1 - t, 3);
			const w = home + Math.round(((full - home) * (1 - eased)) / CELL) * CELL;
			setEdge(w);
			if (t < 1) frame = requestAnimationFrame(tick);
			else setDone(true);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, []);

	return (
		<div ref={ref} className="pointer-events-none absolute left-0 top-0" style={{ height: WALL_H, width: edge }}>
			<BrickWallWithDither height={WALL_H} width={edge} />
			{done ? null : <Debris edge={edge} />}
		</div>
	);
}

/* The cast walks in from the right behind the retreating wall, then lives:
   the rabbit turns round, blinks and hops; I look about and jump for the
   coins (they pop, score, and come back); the blob squishes and blinks.
   Every move is stepped so it reads as sprite frames, not tweening. */
const CAST_CSS = `
@keyframes cast-walk { from { transform: translateX(var(--from)); } to { transform: none; } }
@keyframes cast-bob { from { transform: none; } to { transform: translateY(-8px); } }
@keyframes face-right { 0%, 99% { transform: scaleX(-1); } 100% { transform: none; } }
@keyframes rabbit-look { 0%, 58%, 76%, 100% { transform: none; } 60%, 74% { transform: scaleX(-1); } }
@keyframes rabbit-hop {
	0%, 84%, 100% { transform: none; }
	88% { transform: translateY(-40px); }
	92% { transform: none; }
	95% { transform: translateY(-14px); }
	98% { transform: none; }
}
@keyframes blink { 0%, 93%, 100% { opacity: 0; } 95%, 98% { opacity: 1; } }
@keyframes blob-squish {
	0%, 100% { transform: none; }
	25% { transform: scale(1.06, 0.92); }
	50% { transform: scale(0.96, 1.05); }
	75% { transform: none; }
}
.cast-walk { animation: cast-walk 2600ms cubic-bezier(0.25, 0.8, 0.35, 1) var(--delay) both; }
.cast-bob { animation: cast-bob 220ms ease-in-out var(--delay) 12 alternate; }
.rabbit-look { animation: rabbit-look 6000ms steps(1, end) 5600ms infinite; }
.rabbit-hop { animation: rabbit-hop 4200ms steps(12, end) 5000ms infinite; }
.rabbit-blink { animation: blink 3200ms steps(1, end) 4800ms infinite; }
.blob-squish { transform-origin: 50% 100%; animation: blob-squish 1600ms steps(4, end) 4200ms infinite; }
.blob-blink { animation: blink 3600ms steps(1, end) 4400ms infinite; }
@media (prefers-reduced-motion: reduce) {
	.cast, .cast * { animation: none !important; }
}
`;

/* Each figure starts just past the stage's right edge and rides in on the
   same curve and start time as the retreating wall. */
function enter(stage: number, home: number, lag: number) {
	return {
		"--from": `${stage + 40 + lag - home}px`,
		"--delay": `${350 + lag}ms`,
	} as React.CSSProperties;
}

/* The cast, as one choreographed scene on one clock (ms since mount):
   - me and the dog walk in from off the right edge, the dog on a leash;
     halfway the dog bolts back, the leash snaps tight and tugs me, I lean
     back and haul it in, then we both walk home (dog on my right);
   - once the wall has settled, Vetta leaps in from off the left edge,
     punches a hole in the brick wall, drops, bounces and lands on my left;
   - then I jump for the coins with real gravity: a coin is taken only on
     the frame my head reaches it, spins up, and leaves a +1. */
const GROUND = 852;
const ME_W = 168;
const ME_H = 195;
const DOG_W = 140;
const DOG_H = 109;
const BLOB_W = 150;
const BLOB_H = 127;
const HOME_BLOB = 64;
const HOME_ME = 248;
const HOME_DOG = 452;
const DOG_GAP = HOME_DOG - HOME_ME;
const MID = 560;
const GRAVITY = 2600;

const COINS = [
	{ x: 232, y: 600 },
	{ x: 280, y: 576 },
	{ x: 330, y: 566 },
	{ x: 380, y: 576 },
	{ x: 428, y: 600 },
];
const COIN = 28;
const JUMPS = [
	{ at: 0, from: 0, to: 0, h: 88 },
	{ at: 1100, from: 0, to: -56, h: 90 },
	{ at: 2200, from: -56, to: 64, h: 96 },
	{ at: 3300, from: 64, to: 0, h: 30 },
];
const LOOP = 8200;
const COIN_START = 6000;
/* Vetta spits the coins out after it lands: one every SPIT_GAP ms, each
   flying a parabola from its mouth to its place in the arc. */
const SPIT = 4100;
const SPIT_GAP = 240;
const SPIT_DUR = 620;
const MOUTH_X = HOME_BLOB + BLOB_W / 2 + 30;
const MOUTH_Y = GROUND - BLOB_H + 78;
const RESPAWN = 4600;

/* the hole Vetta punches: a ragged disc of 12px cells around (500, 420) */
const HOLE_CX = 500;
const HOLE_CY = 420;
const HOLE_CELL = 12;
const HOLE_CELLS: { x: number; y: number; kind: "sky" | "rim" | "chip" }[] = [];
for (let gy = -4; gy <= 4; gy++) {
	for (let gx = -5; gx <= 5; gx++) {
		const r = Math.hypot(gx / 5, gy / 4) + (hash(gx + 40, gy + 70) - 0.5) * 0.4;
		const x = (gx + 5) * HOLE_CELL;
		const y = (gy + 4) * HOLE_CELL;
		if (r < 0.82) HOLE_CELLS.push({ x, y, kind: "sky" });
		else if (r < 1.0) HOLE_CELLS.push({ x, y, kind: "rim" });
		else if (r < 1.18 && hash(gx, gy) > 0.5) HOLE_CELLS.push({ x, y, kind: "chip" });
	}
}
const DEBRIS = Array.from({ length: 14 }, (_, i) => ({
	vx: (hash(i, 3) - 0.35) * 900,
	vy: -260 - hash(i, 9) * 620,
	w: hash(i, 5) > 0.5 ? 24 : 12,
	hi: hash(i, 7) > 0.6,
}));

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const snap = (v: number) => Math.round(v / 3) * 3;
const walkBob = (t: number, period: number, h: number) => -Math.abs(Math.sin((t / period) * Math.PI)) * h;

type Pose = { x: number; y: number; face: number; rot: number; sx: number; sy: number };

function pose(el: HTMLDivElement | null, inner: HTMLDivElement | null, p: Pose) {
	if (el) el.style.transform = `translate(${snap(p.x)}px, ${snap(p.y)}px)`;
	if (inner) inner.style.transform = `rotate(${p.rot}deg) scale(${p.face * p.sx}, ${p.sy})`;
}

/* The dive, shared between the cast (which plays the jump on the stage) and
   the hero (which owns the scroll lock, the splash and the swim down). */
const DIVE = {
	at: 0,
	entered: false,
	onEntry: null as null | ((p: { x: number; y: number; w: number }) => void),
};
const DIVE_CROUCH = 300;
const DIVE_JUMP = 520;
const DIVE_V = Math.sqrt(2 * GRAVITY * 200);
const DIVE_Y0 = GROUND - BLOB_H;
const DIVE_ENTRY_Y = 900;
const DIVE_AIR = (DIVE_V + Math.sqrt(DIVE_V * DIVE_V + 2 * GRAVITY * (DIVE_ENTRY_Y - DIVE_Y0))) / GRAVITY;

function Cast() {
	const t = useT();
	const rootRef = useRef<HTMLDivElement>(null);
	const meRef = useRef<HTMLDivElement>(null);
	const meInner = useRef<HTMLDivElement>(null);
	const meImg = useRef<HTMLImageElement>(null);
	const dogRef = useRef<HTMLDivElement>(null);
	const dogInner = useRef<HTMLDivElement>(null);
	const blobRef = useRef<HTMLDivElement>(null);
	const blobInner = useRef<HTMLDivElement>(null);
	const gearRef = useRef<HTMLDivElement>(null);
	const holeRef = useRef<SVGSVGElement>(null);
	const leashRef = useRef<SVGPathElement>(null);
	const leashInk = useRef<SVGPathElement>(null);
	const coinRefs = useRef<(HTMLDivElement | null)[]>([]);
	const plusRefs = useRef<(HTMLParagraphElement | null)[]>([]);
	const debrisRefs = useRef<(HTMLDivElement | null)[]>([]);

	useLayoutEffect(() => {
		const stage = rootRef.current?.parentElement?.clientWidth ?? 1440;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const start = stage + 40;
		/* on the narrow phone stage the tug happens further left so the dog's
		   bolt and the pull-back stay on screen */
		const mid = stage < 900 ? 170 : MID;
		const dogFar = Math.min(mid + 390, stage - DOG_W - 8);
		const dogBack = Math.min(mid + 180, dogFar - 140);
		const hitAt = COINS.map(() => 0);
		const hitLoop = COINS.map(() => -1);
		const t0 = performance.now();
		let frame = 0;

		const meAt = (t: number): Pose => {
			const p: Pose = { x: HOME_ME, y: GROUND - ME_H, face: 1, rot: 0, sx: 1, sy: 1 };
			if (t < 350) p.x = start;
			else if (t < 2300) {
				p.x = lerp(start, mid, 1 - Math.pow(1 - seg(t, 350, 2300), 1.6));
				p.y += walkBob(t, 230, 6);
			} else if (t < 2900) {
				p.x = mid + 36 * easeOut(seg(t, 2600, 2900));
				p.face = t > 2420 ? -1 : 1;
				p.rot = 7 * seg(t, 2600, 2700);
			} else if (t < 3550) {
				p.x = lerp(mid + 36, mid - 24, easeInOut(seg(t, 2900, 3550)));
				p.face = -1;
				p.rot = -8 * seg(t, 2900, 3000);
				p.y += walkBob(t, 160, 4);
			} else if (t < 3750) {
				p.x = mid - 24;
				p.face = t > 3650 ? 1 : -1;
				p.rot = -8 * (1 - seg(t, 3550, 3650));
			} else if (t < 4500) {
				p.x = lerp(mid - 24, HOME_ME, easeInOut(seg(t, 3750, 4500)));
				p.y += walkBob(t, 230, 6);
			}
			return p;
		};

		const dogAt = (t: number, me: Pose): Pose => {
			const p: Pose = { x: HOME_DOG, y: GROUND - DOG_H, face: -1, rot: 0, sx: 1, sy: 1 };
			if (t < 2300) {
				p.x = me.x + DOG_GAP;
				p.y += walkBob(t, 150, 5);
			} else if (t < 2900) {
				p.face = 1;
				p.x = lerp(mid + DOG_GAP, dogFar, easeOut(seg(t, 2380, 2900)));
				if (t > 2380) p.y += walkBob(t, 90, 8);
				p.rot = t > 2380 ? 4 : 0;
			} else if (t < 3550) {
				p.face = 1;
				p.x = lerp(dogFar, dogBack, easeInOut(seg(t, 2900, 3550)));
				p.rot = -10;
				p.y += Math.floor(t / 60) % 2 ? -3 : 0;
			} else if (t < 3750) {
				p.x = dogBack;
				p.face = t > 3600 ? -1 : 1;
				p.y += -16 * Math.sin(Math.PI * seg(t, 3600, 3750));
			} else if (t < 4500) {
				p.x = me.x + DOG_GAP;
				p.y += walkBob(t, 150, 5);
			}
			return p;
		};

		const blobAt = (t: number): Pose => {
			const p: Pose = { x: HOME_BLOB, y: GROUND - BLOB_H, face: 1, rot: 0, sx: 1, sy: 1 };
			const hitX = HOLE_CX - BLOB_W / 2;
			const hitY = HOLE_CY - BLOB_H / 2;
			if (t < 2100) p.x = -BLOB_W - 40;
			else if (t < 2650) {
				const s = (t - 2100) / 1000;
				p.x = lerp(-BLOB_W - 40, hitX, s / 0.55);
				p.y = GROUND - BLOB_H - 1384 * s + (GRAVITY / 2) * s * s;
				p.rot = lerp(-20, 0, s / 0.55);
				p.sx = 1.08;
				p.sy = 0.94;
			} else if (t < 2800) {
				p.x = hitX;
				p.y = hitY;
				const k = t < 2730 ? 1 : 0;
				p.sx = 1 + 0.2 * k;
				p.sy = 1 - 0.16 * k;
			} else if (t < 3437) {
				const s = (t - 2800) / 1000;
				p.x = lerp(hitX, HOME_BLOB, s / 0.637);
				p.y = hitY - 250 * s + (GRAVITY / 2) * s * s;
				p.rot = lerp(0, -12, s / 0.637);
			} else if (t < 3527) {
				p.sx = 1.16;
				p.sy = 0.84;
			} else if (t < 3799) {
				const s = (t - 3527) / 1000;
				const v = Math.sqrt(2 * GRAVITY * 24);
				p.y -= v * s - (GRAVITY / 2) * s * s;
			} else if (t < 3880) {
				p.sx = 1.08;
				p.sy = 0.92;
			} else if (t < SPIT + COINS.length * SPIT_GAP + 200) {
				/* puff up before each coin, snap back as it leaves */
				for (let i = 0; i < COINS.length; i++) {
					const at = SPIT + i * SPIT_GAP;
					if (t >= at - 110 && t < at) {
						p.sx = 1.1;
						p.sy = 1.08;
					} else if (t >= at && t < at + 90) {
						p.sx = 0.92;
						p.sy = 0.94;
						p.x += 4;
					}
				}
			}
			return p;
		};

		const coinRound = (t: number, me: Pose) => {
			const elapsed = t - COIN_START;
			if (elapsed < 0) {
				COINS.forEach((c, i) => {
					const coin = coinRefs.current[i];
					const plus = plusRefs.current[i];
					if (plus) plus.style.opacity = "0";
					if (!coin) return;
					const at = SPIT + i * SPIT_GAP;
					if (t < at) {
						coin.style.opacity = "0";
						return;
					}
					const q = seg(t, at, at + SPIT_DUR);
					const ox = MOUTH_X - COIN / 2 - c.x;
					const oy = MOUTH_Y - COIN / 2 - c.y;
					const arc = 150 + i * 18;
					const x = ox * (1 - q);
					const y = oy * (1 - q) - arc * 4 * q * (1 - q);
					const spin = q < 1 ? Math.max(0.25, Math.round(Math.abs(Math.cos(q * Math.PI * 4)) * 4) / 4) : 1;
					const grow = q < 1 ? 0.5 + 0.5 * q : 1;
					coin.style.opacity = "1";
					coin.style.transform = `translate(${snap(x)}px, ${snap(y)}px) scale(${spin * grow}, ${grow})`;
				});
				return;
			}
			const round = Math.floor(elapsed / LOOP);
			const lt = elapsed % LOOP;
			let dx = 0;
			let dy = 0;
			let face = 1;
			let airborne = false;
			for (const j of JUMPS) {
				const dur = 2 * Math.sqrt((2 * j.h) / GRAVITY) * 1000;
				const dir = j.to > j.from ? -1 : j.to < j.from ? 1 : face;
				if (lt >= j.at + dur + 110) {
					dx = j.to;
					face = dir;
					continue;
				}
				if (lt >= j.at - 90 && lt < j.at) {
					dx = j.from;
					me.sx = 1.05;
					me.sy = 0.92;
				} else if (lt >= j.at && lt < j.at + dur) {
					const s = (lt - j.at) / 1000;
					dy = -(Math.sqrt(2 * GRAVITY * j.h) * s - (GRAVITY * s * s) / 2);
					dx = j.from + (j.to - j.from) * ((lt - j.at) / dur);
					face = dir;
					me.sx = 0.97;
					me.sy = 1.04;
					airborne = true;
				} else if (lt >= j.at + dur) {
					dx = j.to;
					face = dir;
					me.sx = 1.07;
					me.sy = 0.9;
				}
				break;
			}
			if (lt > 5600 && lt < 6300) face = -1;
			me.x = HOME_ME + dx;
			me.y = GROUND - ME_H + dy;
			me.face = face;

			if (airborne) {
				const left = me.x + 18;
				const right = me.x + ME_W - 18;
				COINS.forEach((c, i) => {
					const cx = c.x + COIN / 2;
					if (hitLoop[i] !== round && me.y <= c.y + COIN && cx >= left && cx <= right) {
						hitLoop[i] = round;
						hitAt[i] = t;
					}
				});
			}
			COINS.forEach((_, i) => {
				const coin = coinRefs.current[i];
				const plus = plusRefs.current[i];
				if (!coin || !plus) return;
				const back = RESPAWN + i * 110;
				if (hitLoop[i] === round && lt < back) {
					const e = Math.min(1, (t - hitAt[i]) / 460);
					const spin = Math.abs(Math.cos(e * Math.PI * 3));
					coin.style.transform = `translateY(${snap(-64 * easeOut(e))}px) scaleX(${Math.max(0.15, Math.round(spin * 4) / 4)})`;
					coin.style.opacity = e < 0.7 ? "1" : e < 1 ? "0.5" : "0";
					const q = Math.min(1, (t - hitAt[i]) / 900);
					plus.style.transform = `translateY(${snap(-72 * easeOut(q))}px)`;
					plus.style.opacity = q < 0.65 ? "1" : q < 1 ? "0.5" : "0";
				} else if (hitLoop[i] === round) {
					coin.style.transform = `scale(${Math.round(Math.min(1, (lt - back) / 240) * 4) / 4})`;
					coin.style.opacity = "1";
					plus.style.opacity = "0";
				} else {
					coin.style.transform = "none";
					coin.style.opacity = "1";
					plus.style.opacity = "0";
				}
			});
		};

		const holeAndDebris = (t: number) => {
			const hole = holeRef.current;
			if (hole) {
				const k = t < 2650 ? 0 : t < 2700 ? 0.6 : t < 2750 ? 0.85 : 1;
				hole.style.opacity = k ? "1" : "0";
				hole.style.transform = `scale(${k})`;
			}
			DEBRIS.forEach((d, i) => {
				const el = debrisRefs.current[i];
				if (!el) return;
				const s = (t - 2650) / 1000;
				if (s < 0 || s > 1.2) {
					el.style.opacity = "0";
					return;
				}
				const x = HOLE_CX + d.vx * s;
				const y = HOLE_CY + d.vy * s + (GRAVITY / 2) * s * s;
				el.style.opacity = s < 0.9 ? "1" : "0.5";
				el.style.transform = `translate(${snap(x)}px, ${snap(Math.min(y, GROUND - 12))}px)`;
			});
		};

		const leash = (me: Pose, dog: Pose) => {
			const hx = me.x + 130;
			const hy = me.y + 150;
			const cx = dog.x + (dog.face === 1 ? 104 : 36);
			const cy = dog.y + 62;
			const dist = Math.hypot(cx - hx, cy - hy);
			const sag = Math.min(70, Math.max(0, 300 - dist) * 0.55);
			const d = `M${snap(hx)} ${snap(hy)} Q${snap((hx + cx) / 2)} ${snap((hy + cy) / 2 + sag * 2)} ${snap(cx)} ${snap(cy)}`;
			leashRef.current?.setAttribute("d", d);
			leashInk.current?.setAttribute("d", d);
		};

		/* goggles snap on with a little hop, a crouch, then a somersault that
		   ends head-first below the floor; at the surface the hero takes over */
		const diveBlob = (d: number, p: Pose) => {
			if (gearRef.current) gearRef.current.style.opacity = "1";
			if (blobInner.current) blobInner.current.style.transformOrigin = "50% 50%";
			if (d < 140) {
				p.y -= 12 * Math.sin((Math.PI * d) / 140);
				p.sx = 1.04;
				p.sy = 1.04;
			} else if (d >= DIVE_CROUCH && d < DIVE_JUMP) {
				p.sx = 1.14;
				p.sy = 0.84;
				p.y += 10;
			} else if (d >= DIVE_JUMP) {
				const s = (d - DIVE_JUMP) / 1000;
				const q = Math.min(1, s / DIVE_AIR);
				p.x = HOME_BLOB + 120 * q;
				p.y = DIVE_Y0 - DIVE_V * s + (GRAVITY / 2) * s * s;
				p.rot = 540 * easeInOut(q);
				p.sx = 0.96;
				p.sy = 1.06;
				if (s >= DIVE_AIR) {
					if (blobRef.current) blobRef.current.style.opacity = "0";
					if (!DIVE.entered) {
						DIVE.entered = true;
						const root = rootRef.current;
						if (root) {
							const r = root.getBoundingClientRect();
							const k = r.width / root.offsetWidth;
							DIVE.onEntry?.({ x: r.left + (p.x + BLOB_W / 2) * k, y: r.top + DIVE_ENTRY_Y * k, w: BLOB_W * k });
						}
					}
				}
			}
		};

		const render = (t: number) => {
			const me = meAt(t);
			coinRound(t, me);
			const dog = dogAt(t, me);
			const blob = blobAt(t);
			if (DIVE.at) diveBlob(t0 + t - DIVE.at, blob);
			pose(meRef.current, meInner.current, { ...me, face: 1 });
			faceMe(meImg.current, me.face);
			pose(dogRef.current, dogInner.current, dog);
			pose(blobRef.current, blobInner.current, blob);
			leash(me, dog);
			holeAndDebris(t);
		};

		if (reduce) {
			render(COIN_START);
			return;
		}
		const tick = (now: number) => {
			render(now - t0);
			frame = requestAnimationFrame(tick);
		};
		render(0);
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, []);

	return (
		<div ref={rootRef} className="cast pointer-events-none absolute inset-0 z-10 max-md:-translate-x-2">
			{/* the hole in the wall */}
			<svg
				ref={holeRef}
				width={11 * HOLE_CELL}
				height={9 * HOLE_CELL}
				shapeRendering="crispEdges"
				aria-hidden="true"
				className="absolute"
				style={{ left: HOLE_CX - 5.5 * HOLE_CELL, top: HOLE_CY - 4.5 * HOLE_CELL, opacity: 0 }}
			>
				{HOLE_CELLS.map((c) => (
					<rect
						key={`${c.x}-${c.y}`}
						x={c.x}
						y={c.y}
						width={HOLE_CELL}
						height={HOLE_CELL}
						fill={c.kind === "sky" ? "var(--color-surface)" : c.kind === "rim" ? "var(--color-ink)" : "var(--color-wall-lo)"}
					/>
				))}
				<rect x={36} y={36} width={4} height={4} fill="var(--color-star)" />
				<rect x={84} y={60} width={4} height={4} fill="var(--color-star)" />
			</svg>

			{DEBRIS.map((d, i) => (
				<div
					key={i}
					ref={(el) => {
						debrisRefs.current[i] = el;
					}}
					className="absolute left-0 top-0"
					style={{
						width: d.w,
						height: 12,
						opacity: 0,
						background: d.hi ? "var(--color-wall-hi)" : "var(--color-wall)",
						boxShadow: "0 0 0 3px var(--color-ink)",
					}}
				/>
			))}

			{/* the leash, drawn under the figures */}
			<svg className="absolute left-0 top-0 h-full w-full overflow-visible" aria-hidden="true">
				<path ref={leashInk} fill="none" stroke="var(--color-ink)" strokeWidth={8} />
				<path ref={leashRef} fill="none" stroke="var(--color-danger)" strokeWidth={4} />
			</svg>

			<div ref={blobRef} className="absolute left-0 top-0" style={{ width: BLOB_W }}>
				<div ref={blobInner} style={{ transformOrigin: "50% 100%" }}>
					<div className="blob-squish relative">
						<BlobSprite width={BLOB_W} />
						<svg
							className="blob-blink absolute inset-0"
							width="100%"
							height="100%"
							viewBox="0 0 32 27"
							shapeRendering="crispEdges"
							aria-hidden="true"
						>
							<rect x="10" y="9" width="4" height="6" fill="var(--color-accent)" />
							<rect x="19" y="9" width="4" height="6" fill="var(--color-accent)" />
							<rect x="10" y="12" width="4" height="1" fill="var(--color-ink)" />
							<rect x="19" y="12" width="4" height="1" fill="var(--color-ink)" />
						</svg>
						<div ref={gearRef} className="absolute inset-0" style={{ opacity: 0 }}>
							<DivingGear />
						</div>
					</div>
				</div>
			</div>

			<div ref={meRef} className="absolute left-0 top-0" style={{ width: ME_W, willChange: "transform" }}>
				<div ref={meInner} style={{ transformOrigin: "50% 100%", willChange: "transform" }}>
					<MeSprite width={ME_W} imgRef={meImg} alt={t("bent2685 的头像", "bent2685 avatar")} />
				</div>
			</div>

			<div ref={dogRef} className="absolute left-0 top-0" style={{ width: DOG_W }}>
				<div style={spriteInk}>
					<div ref={dogInner} style={{ transformOrigin: "50% 100%" }}>
						<div className="rabbit-hop">
							<div className="rabbit-look relative">
								<TransokSprite width={DOG_W} label={t("transok 的小狗", "transok dog")} />
								<svg
									className="rabbit-blink absolute inset-0"
									width="100%"
									height="100%"
									viewBox="0 0 751 585"
									aria-hidden="true"
								>
									<rect x="551.163" y="195.507" width="54.0764" height="93.5938" fill="var(--color-primary)" />
									<rect x="531" y="250" width="94" height="22" fill="var(--color-ink)" />
								</svg>
							</div>
						</div>
					</div>
				</div>
			</div>

			{COINS.map((c, i) => (
				<div key={c.x} className="absolute" style={{ left: c.x, top: c.y }}>
					<div
						ref={(el) => {
							coinRefs.current[i] = el;
						}}
					>
						<CoinSprite size={COIN} />
					</div>
				</div>
			))}
			{COINS.map((c, i) => (
				<p
					key={`plus-${c.x}`}
					ref={(el) => {
						plusRefs.current[i] = el;
					}}
					className="absolute z-20 font-game text-[16px] text-gold"
					style={{ left: c.x - 2, top: c.y - 6, opacity: 0, ...onWall }}
				>
					+1
				</p>
			))}
		</div>
	);
}

/* The name card: BENT drops in letter by letter and bounces like blocks
   landing; 2685 rolls like a score counter and locks digit by digit. Once
   settled, BENT flashes gold once and keeps a blue + ink double shadow, while
   2685 steps back to the sky blue — the name leads, the number follows. */
const TITLE_CSS = `
@keyframes title-drop {
	0% { transform: translateY(-260px); opacity: 0; }
	1% { opacity: 1; }
	55% { transform: none; }
	70% { transform: translateY(-22px); }
	85% { transform: none; }
	92% { transform: translateY(-6px); }
	100% { transform: none; opacity: 1; }
}
@keyframes title-power {
	0% { color: var(--color-primary); text-shadow: 8px 8px 0 var(--color-ink); }
	30% { color: var(--color-gold); text-shadow: 8px 8px 0 var(--color-ink); }
	60% { color: var(--color-primary); text-shadow: 5px 5px 0 var(--color-accent), 10px 10px 0 var(--color-ink); }
	100% { color: var(--color-primary); text-shadow: 5px 5px 0 var(--color-accent), 10px 10px 0 var(--color-ink); }
}
@keyframes title-settle {
	from { color: var(--color-primary); }
	to { color: var(--color-blue-light); }
}
.title-letter { display: inline-block; animation: title-drop 620ms steps(10, end) var(--d) both; }
.title-bent { animation: title-power 600ms steps(3, end) 2700ms both; }
.title-num { animation: title-settle 300ms steps(2, end) 2700ms both; }
@media (prefers-reduced-motion: reduce) {
	.title-letter { animation: none; }
	.title-bent { animation-duration: 1ms; animation-delay: 0ms; }
	.title-num { animation-duration: 1ms; animation-delay: 0ms; }
}
`;

const NUM = "2685";

function TitleCard() {
	const [digits, setDigits] = useState(["", "", "", ""]);

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setDigits(NUM.split(""));
			return;
		}
		const t0 = performance.now();
		const id = window.setInterval(() => {
			const t = performance.now() - t0;
			const next = NUM.split("").map((d, i) => {
				const start = 1250 + i * 90;
				const lock = 1650 + i * 220;
				if (t < start) return "";
				if (t >= lock) return d;
				return String(Math.floor(Math.random() * 10));
			});
			setDigits(next);
			if (t > 1650 + 3 * 220) window.clearInterval(id);
		}, 60);
		return () => window.clearInterval(id);
	}, []);

	return (
		<h1 className="mt-4 font-game text-[80px] leading-[1.08]" aria-label="BENT 2685">
			<style>{TITLE_CSS}</style>
			<span className="title-bent block text-primary" style={onWallBig} aria-hidden="true">
				{"BENT".split("").map((ch, i) => (
					<span key={ch} className="title-letter" style={{ "--d": `${450 + i * 130}ms` } as React.CSSProperties}>
						{ch}
					</span>
				))}
			</span>
			<span className="title-num block text-primary" style={onWallBig} aria-hidden="true">
				{digits.map((d, i) => (
					<span key={i} className="inline-block w-[1em] text-center">
						{d || "\u00a0"}
					</span>
				))}
			</span>
		</h1>
	);
}

/* The first screen always fills the viewport. The 900px stage keeps its own
   coordinates and is scaled down only when the viewport is too short to leave
   a pool of water under the floor; any extra height becomes deeper water.
   Scrolling stays locked until the intro has played, then a dive hint shows. */
const STAGE_H = 900;
const WATER_MIN = 140;
const MAX_VIEW = 1200;
const UNLOCK_AT = 5900;

function measureFit() {
	if (typeof window === "undefined") return { s: 1, w: 1440, h: STAGE_H + WATER_MIN };
	const vh = Math.min(window.innerHeight, MAX_VIEW);
	const w = document.documentElement.clientWidth;
	const s = Math.min(1, (vh - WATER_MIN) / STAGE_H, w / (w < 768 ? 640 : 1440));
	return { s, w, h: Math.max(vh, STAGE_H * s + WATER_MIN) };
}

/* Scroll stays locked through the intro. After it, the first push down —
   wheel, swipe, key or the hint — starts the dive once; the page is moved
   by the dive itself and handed back when Vetta reaches its spot below. */
function useDiveGate() {
	const [open, setOpen] = useState(false);
	const [entry, setEntry] = useState<{ x: number; y: number; w: number } | null>(null);
	const trigger = useRef<() => void>(() => {});
	const release = useRef<() => void>(() => {});

	useEffect(() => {
		const root = document.documentElement;
		DIVE.at = 0;
		DIVE.entered = false;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			root.dataset.dove = "1";
			setOpen(true);
			return;
		}
		root.dataset.dove = "0";
		if ("scrollRestoration" in history) history.scrollRestoration = "manual";
		window.scrollTo(0, 0);
		const prev = root.style.overflow;
		root.style.overflow = "hidden";
		let ready = false;
		let touchY = 0;

		release.current = () => {
			root.dataset.dove = "1";
			root.style.overflow = prev;
		};
		trigger.current = () => {
			if (!ready || DIVE.at || window.scrollY > 50) return;
			DIVE.at = performance.now();
		};
		DIVE.onEntry = (p) => setEntry(p);

		const onWheel = (e: WheelEvent) => {
			if (e.deltaY > 0) trigger.current();
		};
		const onKey = (e: KeyboardEvent) => {
			if (["ArrowDown", "PageDown", " ", "End"].includes(e.key)) trigger.current();
		};
		const onTouchStart = (e: TouchEvent) => {
			touchY = e.touches[0]?.clientY ?? 0;
		};
		const onTouchMove = (e: TouchEvent) => {
			if (touchY - (e.touches[0]?.clientY ?? touchY) > 16) trigger.current();
		};
		/* an anchor jump that skips the dive still leaves the page usable */
		const onScroll = () => {
			if (!DIVE.at && window.scrollY > 200) release.current();
		};
		window.addEventListener("wheel", onWheel, { passive: true });
		window.addEventListener("keydown", onKey);
		window.addEventListener("touchstart", onTouchStart, { passive: true });
		window.addEventListener("touchmove", onTouchMove, { passive: true });
		window.addEventListener("scroll", onScroll, { passive: true });
		const id = window.setTimeout(() => {
			ready = true;
			setOpen(true);
		}, UNLOCK_AT);
		return () => {
			window.clearTimeout(id);
			window.removeEventListener("wheel", onWheel);
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("touchstart", onTouchStart);
			window.removeEventListener("touchmove", onTouchMove);
			window.removeEventListener("scroll", onScroll);
			DIVE.onEntry = null;
			root.style.overflow = prev;
		};
	}, []);

	return { open, entry, trigger, release };
}

/* The splash where Vetta goes in: a ring of foam spreading on the surface,
   a column thrown up, and droplets falling back under gravity. */
const DROPS = Array.from({ length: 18 }, (_, i) => ({
	vx: (hash(i, 31) - 0.5) * 560,
	vy: -260 - hash(i, 37) * 520,
	size: hash(i, 41) > 0.6 ? 12 : 8,
	foam: hash(i, 43) > 0.4,
}));

function Splash({ x, top }: { x: number; top: number }) {
	const dropRefs = useRef<(HTMLSpanElement | null)[]>([]);
	const ringRefs = useRef<(HTMLSpanElement | null)[]>([]);
	const colRef = useRef<HTMLSpanElement>(null);
	useLayoutEffect(() => {
		const t0 = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			const s = (now - t0) / 1000;
			DROPS.forEach((d, i) => {
				const el = dropRefs.current[i];
				if (!el) return;
				const y = d.vy * s + 1300 * s * s;
				el.style.opacity = y > 12 ? "0" : "1";
				el.style.transform = `translate(${snap(d.vx * s)}px, ${snap(y)}px)`;
			});
			const q = Math.min(1, s / 0.9);
			ringRefs.current.forEach((el, i) => {
				if (!el) return;
				const w = snap(40 + (i ? 300 : 200) * easeOut(q));
				el.style.width = `${w}px`;
				el.style.transform = `translateX(${-w / 2}px)`;
				el.style.opacity = q < 0.6 ? "1" : q < 1 ? "0.5" : "0";
			});
			if (colRef.current) {
				const h = snap(Math.max(0, 120 * Math.sin(Math.min(1, s / 0.55) * Math.PI)));
				colRef.current.style.height = `${h}px`;
				colRef.current.style.transform = `translate(-50%, ${-h}px)`;
			}
			if (s < 1.4) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, []);
	return (
		<div className="pointer-events-none absolute z-30" style={{ left: x, top }} aria-hidden="true">
			<span ref={colRef} className="absolute left-0 top-0 w-[36px] bg-foam" style={{ boxShadow: "0 0 0 3px var(--color-ink)" }} />
			{[0, 1].map((i) => (
				<span
					key={i}
					ref={(el) => {
						ringRefs.current[i] = el;
					}}
					className="absolute left-0 h-[8px] bg-foam"
					style={{ top: i ? 14 : 2 }}
				/>
			))}
			{DROPS.map((d, i) => (
				<span
					key={i}
					ref={(el) => {
						dropRefs.current[i] = el;
					}}
					className="absolute left-0 top-0"
					style={{
						width: d.size,
						height: d.size,
						background: d.foam ? "var(--color-foam)" : "var(--color-blue-light)",
					}}
				/>
			))}
		</div>
	);
}

/* After the splash the camera follows Vetta down: the page glides to the
   Open Vetta level while the diver sinks head-first, rights itself, and
   settles exactly where that level's own Vetta waits. */
const SWIM = 2300;

function SwimDown({ entry, onDone }: { entry: { x: number; y: number; w: number }; onDone: () => void }) {
	const ref = useRef<HTMLDivElement>(null);
	const innerRef = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const target = document.querySelector<HTMLElement>(".dive-target");
		const section = document.getElementById("vetta");
		if (!target || !section) {
			onDone();
			return;
		}
		const y0 = window.scrollY;
		const vh = window.innerHeight;
		const tr = target.getBoundingClientRect();
		/* the camera stops where the whole diver (and the MODEL plate under it)
		   is on screen; on tall windows that is simply the section's top */
		const sectionTop = section.getBoundingClientRect().top + y0;
		const maxScroll = document.documentElement.scrollHeight - vh;
		const goal = Math.min(maxScroll, Math.max(sectionTop, tr.bottom + y0 + 130 - vh));
		/* positions are the diver's centre, in page coordinates */
		const endW = tr.width;
		const end = { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 + y0 };
		const startW = entry.w;
		const half = (startW * 27) / 32 / 2;
		const start = { x: entry.x, y: entry.y + y0 };
		/* how far it may sink under the surface before the camera follows,
		   without its bottom leaving the window (a short pool on wide screens) */
		const sinkMax = Math.max(0, Math.min(90, vh - 12 - entry.y - half));
		const t0 = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			const t = now - t0;
			const p = Math.min(1, t / SWIM);
			const cam = easeInOut(Math.min(1, Math.max(0, (t - 120) / (SWIM - 120))));
			window.scrollTo(0, y0 + (goal - y0) * cam);
			const e = easeInOut(p);
			const sink = sinkMax * easeOut(Math.min(1, t / 500)) * (1 - e);
			const w = startW + (endW - startW) * e;
			const x = start.x + (end.x - start.x) * e + Math.sin(t / 240) * 22 * (1 - e);
			const y = start.y + (end.y - start.y) * e + sink - window.scrollY;
			const rot = 180 * (1 - easeOut(Math.min(1, t / 1100)));
			if (ref.current) ref.current.style.transform = `translate(${snap(x)}px, ${snap(y)}px)`;
			if (innerRef.current) innerRef.current.style.transform = `translate(-120px, -101.25px) scale(${w / 240}) rotate(${rot}deg)`;
			if (p < 1) frame = requestAnimationFrame(tick);
			else onDone();
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, []);
	return (
		<div ref={ref} className="pointer-events-none fixed left-0 top-0 z-50" aria-hidden="true">
			<div ref={innerRef} style={{ transformOrigin: "50% 50%", width: 240 }}>
				<DiverBlob width={240} />
			</div>
		</div>
	);
}

function Pool({ top, open, onDive }: { top: number; open: boolean; onDive: () => void }) {
	const t = useT();
	return (
		<div
			className="absolute inset-x-0 bottom-0 overflow-hidden"
			style={{
				top,
				background: "linear-gradient(to bottom, var(--color-sea-top) 0 40px, var(--color-sea) 40px)",
			}}
		>
			<WaveRow />
			<Glints count={9} seed={5} />
			<Bubbles count={10} rise={160} seed={2} />
			{open ? (
				<a
					href="#vetta"
					onClick={(e) => {
						e.preventDefault();
						onDive();
					}}
					className="absolute bottom-[28px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-gold"
					style={{ animation: "hero-reveal 400ms steps(4, end) both" }}
				>
					<span className="font-pixel text-[24px] leading-none" style={onWall}>
						{t("往下潜", "DIVE IN")}
					</span>
					<span className="hint-bob icon-[lucide--chevrons-down] size-8" />
				</a>
			) : null}
		</div>
	);
}

export function Hero() {
	const t = useT();
	const [fit, setFit] = useState(measureFit);
	const { open, entry, trigger, release } = useDiveGate();
	const [swimming, setSwimming] = useState(true);
	useLayoutEffect(() => {
		const onResize = () => setFit(measureFit());
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	return (
		<section className="relative w-full overflow-hidden bg-surface" style={{ height: fit.h }}>
			<style>{WATER_CSS}</style>
			<Pool top={STAGE_H * fit.s} open={open && !entry} onDive={() => trigger.current()} />
			{entry ? <Splash x={entry.x} top={STAGE_H * fit.s} /> : null}
			{entry && swimming ? (
				<SwimDown
					entry={entry}
					onDone={() => {
						setSwimming(false);
						release.current();
					}}
				/>
			) : null}
			<div
				className="absolute left-0 top-0 h-[900px] overflow-hidden"
				style={{ width: fit.w / fit.s, transform: `scale(${fit.s})`, transformOrigin: "0 0" }}
			>
			<style>{CAST_CSS}</style>
			<style>{`@keyframes hero-reveal { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }`}</style>
			<DissolvingWall />

			<SkyStar left={660} top={64} />
			<SkyStar left={880} top={48} />
			<SkyStar left={1050} top={72} />
			<SkyStar left={1240} top={58} />
			<SkyStar left={700} top={790} />
			<SkyStar left={1010} top={800} />
			<SkyStar left={1300} top={770} />

			{/* nav: type only, no bar behind it */}
			<nav className="absolute left-10 right-10 top-7 z-20 flex items-center justify-between">
				<span className="flex items-center gap-3">
					<StarSprite size={18} />
					<span className="font-game text-[14px] text-primary" style={onWall}>
						BENT2685
					</span>
				</span>
				<div className="flex items-center gap-8 font-game text-[13px] text-primary max-md:hidden" style={onWall}>
					<a href="#vetta" className="hover:text-gold">
						VETTA
					</a>
					<a href="#transok" className="hover:text-gold">
						TRANSOK
					</a>
					<a href="#folita" className="hover:text-gold">
						FOLITA
					</a>
					<a href="#about" className="hover:text-gold">
						ABOUT
					</a>
				</div>
				<div className="flex items-center gap-5">
					<div className="flex items-center gap-2 max-md:hidden">
						<HeartSprite size={18} />
						<HeartSprite size={18} />
						<HeartSprite size={18} />
					</div>
					<a
						href="https://github.com/bent2685"
						target="_blank"
						rel="noreferrer"
						className="flex items-center gap-2 bg-gold px-3.5 py-2.5 font-game text-[13px] leading-none text-primary-foreground shadow-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
					>
						<span className="icon-[simple-icons--github] size-4" />
						GITHUB
					</a>
					<LangSwitch />
				</div>
			</nav>

			{/* the title card, on the wall */}
			<div className="absolute left-10 top-[108px] z-10">
				<p className="font-pixel text-[24px] text-gold" style={onWall}>
					{t("个人开发者", "Indie developer")}
				</p>
				<TitleCard />
			</div>

			{/* three facts about me, coin-led; kept clear of the cast below */}
			<ul className="absolute left-10 top-[374px] z-10 grid gap-[20px] font-pixel text-[24px] leading-none" style={onWall}>
				<li className="flex items-center gap-3">
					<CoinSprite size={32} />
					<span className="text-gold">{t("公开写代码 5 年", "5 years coding in public")}</span>
				</li>
				<li className="flex items-center gap-3">
					<CoinSprite size={32} />
					<span className="text-primary">TS · Go · Swift</span>
				</li>
				<li className="flex items-center gap-3">
					<CoinSprite size={32} />
					<span className="text-primary">{t("全栈开发 · 开源作者", "Full-stack · Open source")}</span>
				</li>
			</ul>

			{/* the cast: me and the dog on a leash, Vetta through the wall, the coins */}
			<Cast />

			{/* the gold floor, full width */}
			<div className="absolute bottom-0 left-0 w-full">
				<GoldFloor />
			</div>


			{/* the reading side */}
			<div className="absolute left-[748px] top-[176px] z-10 w-[652px] max-md:hidden" style={{ animation: "hero-reveal 500ms steps(5, end) 2100ms both" }}>
				<p className="font-game text-[13px] uppercase text-gold">PLAYER 1</p>
				<p className="mt-4 font-pixel text-[32px] leading-[1.45] text-surface-foreground">
					Open Vetta. transok. folita.
					<br />
					{t("一个 Agent，一个传输工具，一个剪贴板。", "An agent, a file mover, a clipboard.")}
				</p>
				<p className="mt-3.5 max-w-[640px] text-[17px] leading-[1.6] text-surface-foreground">
					{t(
						"open-vetta 是一个硬核开源 Harness 平台；transok 让同一 Wi-Fi 下的两台机器直接传文件；folita 是一个纯 Swift 写的剪贴板面板。三个仓库都开源，都不要注册。",
						"open-vetta is a hardcore open-source Harness platform; transok moves files straight between two machines on the same Wi-Fi; folita is a clipboard panel in pure Swift. All three are open source, no sign-up.",
					)}
				</p>
				<div className="mt-6 flex items-center gap-7">
					<GoldButton href="https://github.com/bent2685" icon="icon-[simple-icons--github]">
						{t("我的 GitHub", "My GitHub")}
					</GoldButton>
					<QuietLink href="https://github.com/openvetta">{t("去 openvetta", "Visit openvetta")}</QuietLink>
				</div>

				<div className="mt-8">
					<Label en={t("我的作品", "MY WORK")} />
				</div>
				<ul className="mt-4 grid gap-4">
					<li className="flex items-center gap-4">
						<Creature kind="vetta" size={44} alt={t("open-vetta 的形象", "open-vetta mascot")} />
						<div className="flex flex-1 items-baseline justify-between gap-4">
							<div>
								<h3 className="font-pixel text-[24px] leading-[1.2] text-primary">open-vetta</h3>
								<p className="mt-1 text-[15px] leading-[1.5] text-muted">
									{t("硬核开源 Harness 平台", "Hardcore open-source Harness")}
								</p>
							</div>
						</div>
					</li>
					<li className="flex items-center gap-4">
						<Creature kind="transok" size={44} alt={t("transok 的形象", "transok mascot")} />
						<div className="flex flex-1 items-baseline justify-between gap-4">
							<div>
								<h3 className="font-pixel text-[24px] leading-[1.2] text-primary">transok</h3>
								<p className="mt-1 text-[15px] leading-[1.5] text-muted">
									{t("局域网直连传文件，纯 Go 单二进制", "LAN file transfer, one pure-Go binary")}
								</p>
							</div>
						</div>
					</li>
					<li className="flex items-center gap-4">
						<Creature kind="folita" size={44} alt={t("folita 的形象", "folita mascot")} />
						<div className="flex flex-1 items-baseline justify-between gap-4">
							<div>
								<h3 className="font-pixel text-[24px] leading-[1.2] text-primary">folita</h3>
								<p className="mt-1 text-[15px] leading-[1.5] text-muted">
									{t("macOS 剪贴板面板，纯 Swift", "macOS clipboard panel, pure Swift")}
								</p>
							</div>
						</div>
					</li>
				</ul>
			</div>
			</div>
		</section>
	);
}
