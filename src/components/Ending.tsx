/* Level clear, the comic way: I run in, trip over an actual bug, faceplant,
   see stars, get up and raise a flag with that bug printed on it. Then I
   idle — breathing, while the bug wanders the floor and I stamp at it in
   vain every few seconds. One clock, started when the ending scrolls in. */
import { useEffect, useRef } from "react";
import avatarCut from "../assets/avatar-cut.png";
import { GoldButton, TextLink, inkText, useCompact } from "./Pixel";
import { GoldFloor, SkyStar, StarSprite } from "./PixelSprites";
import { pick as pickLang, useT } from "./i18n";

const STAGE_H = 520;
const ME_W = 155;
const ME_H = 180;
const POLE_H = 400;
const FLAG_W = 160;
const FLAG_H = 100;
const BUG_W = 60;
const BUG_H = 42;

const FLAG_CSS = `
@keyframes flag-a { 0%, 49.9% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes flag-b { 0%, 49.9% { opacity: 0; } 50%, 100% { opacity: 1; } }
.flag-a { animation: flag-a 700ms steps(1, end) infinite; }
.flag-b { animation: flag-b 700ms steps(1, end) infinite; }
@media (prefers-reduced-motion: reduce) { .flag-a, .flag-b { animation: none; } .flag-b { opacity: 0; } }
`;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const snap = (v: number) => Math.round(v / 3) * 3;
const hop = (p: number, h: number) => -4 * h * p * (1 - p);

/* a little beetle: red shell, black spots, legs that alternate */
function BugSprite() {
	return (
		<svg width={BUG_W} height={BUG_H} viewBox="0 0 10 7" shapeRendering="crispEdges" aria-hidden="true">
			<path fill="var(--color-ink)" d="M2 0h1v1h-1zM7 0h1v1h-1zM3 1h4v1h-4zM1 2h1v4h-1zM8 2h1v4h-1zM2 6h6v1h-6z" />
			<path fill="var(--color-danger)" d="M2 2h6v4h-6z" />
			<path fill="var(--color-ink)" d="M5 2h0.6v4h-0.6zM3 3h1v1h-1zM6 4h1v1h-1zM3 5h1v1h-1z" />
			<path fill="var(--color-primary)" d="M2 2h1v1h-1z" />
			<g className="flag-a">
				<path fill="var(--color-ink)" d="M0 3h1v1h-1zM9 4h1v1h-1zM0 5h1v1h-1z" />
			</g>
			<g className="flag-b">
				<path fill="var(--color-ink)" d="M0 4h1v1h-1zM9 3h1v1h-1zM9 5h1v1h-1z" />
			</g>
		</svg>
	);
}

/* the flag in two wave frames, the bug printed in the middle */
function FlagCloth() {
	return (
		<div className="relative" style={{ width: FLAG_W, height: FLAG_H }}>
			{[0, 1].map((f) => (
				<svg
					key={f}
					className={`absolute inset-0 ${f ? "flag-b" : "flag-a"}`}
					width={FLAG_W}
					height={FLAG_H}
					viewBox="0 0 16 10"
					shapeRendering="crispEdges"
					aria-hidden="true"
				>
					<path fill="var(--color-ink)" d={f ? "M0 0h15v1h1v8h-1v1h-15z" : "M0 0h16v2h-1v6h1v2h-16z"} />
					<path fill="var(--color-gold)" d={f ? "M0 1h15v8h-15z" : "M0 1h15v1h0v6h0v1h-15z"} />
					<path fill="var(--color-gold-deep)" d={f ? "M0 8h15v1h-15z" : "M0 8h15v1h-15z"} />
					<path fill="var(--color-primary)" d={f ? "M0 1h15v1h-15z" : "M0 1h15v1h-15z"} />
					<g transform={f ? "translate(5 3)" : "translate(5 3.5)"}>
						<path fill="var(--color-ink)" d="M1 0h4v1h-4zM0 1h1v3h-1zM5 1h1v3h-1zM1 4h4v1h-4z" />
						<path fill="var(--color-danger)" d="M1 1h4v3h-4z" />
						<path fill="var(--color-ink)" d="M2.75 1h0.5v3h-0.5zM1.5 2h0.5v0.5h-0.5zM4 2.5h0.5v0.5h-0.5z" />
					</g>
				</svg>
			))}
		</div>
	);
}

const COMPACT_CSS = `
@keyframes me-breathe { 0%, 100% { transform: none; } 50% { transform: translateY(-3px); } }
@keyframes me-hop {
	0%, 80%, 100% { transform: none; }
	86% { transform: translateY(-28px); }
	92% { transform: none; }
	95% { transform: scale(1.08, 0.9); }
}
.me-breathe { animation: me-breathe 1200ms steps(2, end) infinite; }
.me-hop { transform-origin: 50% 100%; animation: me-hop 4200ms steps(16, end) infinite; }
@media (prefers-reduced-motion: reduce) { .me-breathe, .me-hop { animation: none; } }
`;

/* Phones: a smaller flag and me idling beside it, nothing to play. */
function CompactStage() {
	return (
		<div className="pointer-events-none absolute inset-x-0 bottom-[48px] z-20 h-[200px] select-none" aria-hidden="true">
			<style>{COMPACT_CSS}</style>
			<div className="absolute bottom-0 right-[130px] h-[190px] w-[12px] border-x-[3px] border-ink bg-primary" />
			<div className="absolute bottom-[180px] right-[124px] size-[24px] border-[3px] border-ink bg-gold" />
			<div className="absolute right-[34px] top-[20px] h-[60px] w-[96px]">
				<div className="origin-top-left scale-[0.6]">
					<FlagCloth />
				</div>
			</div>
			<div className="absolute bottom-0 right-[118px] h-[14px] w-[36px] bg-wall" style={{ boxShadow: "0 0 0 3px var(--color-ink)" }} />
			<div
				className="absolute bottom-0 right-[164px]"
				style={{
					filter:
						"drop-shadow(2px 0 0 var(--color-ink)) drop-shadow(-2px 0 0 var(--color-ink)) drop-shadow(0 2px 0 var(--color-ink)) drop-shadow(0 -2px 0 var(--color-ink)) drop-shadow(5px 5px 0 var(--color-ink))",
				}}
			>
				<div className="me-hop">
					<div className="me-breathe">
						<img src={avatarCut} alt="" width={96} height={111} className="block" style={{ imageRendering: "pixelated", transform: "scaleX(-1)" }} />
					</div>
				</div>
			</div>
		</div>
	);
}

export function Ending() {
	const t = useT();
	const compact = useCompact();
	const stageRef = useRef<HTMLDivElement>(null);
	const footerRef = useRef<HTMLElement>(null);
	const meRef = useRef<HTMLDivElement>(null);
	const meInner = useRef<HTMLDivElement>(null);
	const bugRef = useRef<HTMLDivElement>(null);
	const bugInner = useRef<HTMLDivElement>(null);
	const flagRef = useRef<HTMLDivElement>(null);
	const starRefs = useRef<(HTMLDivElement | null)[]>([]);
	const dustRefs = useRef<(HTMLSpanElement | null)[]>([]);
	const angryRef = useRef<HTMLSpanElement>(null);
	const scoreRef = useRef<HTMLSpanElement>(null);
	const hintRef = useRef<HTMLDivElement>(null);
	const popRef = useRef<HTMLSpanElement>(null);
	const tapRef = useRef(false);

	useEffect(() => {
		const stage = stageRef.current;
		if (!stage) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const ground = STAGE_H;
		/* the stage spans the whole footer; I settle 500px in from its right edge */
		const RUN_MS = 2200;
		let W = stage.clientWidth;
		let home = W - 500;
		const onResize = () => {
			W = stage.clientWidth;
			home = W - 500;
		};
		window.addEventListener("resize", onResize);
		let frame = 0;
		let t0 = 0;

		const render = (tRaw: number) => {
			/* the run-in is stretched to RUN_MS; everything after keeps its timing */
			const t = tRaw < RUN_MS ? (tRaw * 1000) / RUN_MS : tRaw - (RUN_MS - 1000);
			/* ---- me */
			let x = home;
			let y = 0;
			let rot = 0;
			let face = 1;
			let sx = 1;
			let sy = 1;
			let dizzy = false;
			let angry = false;
			if (t < 1000) {
				const p = seg(t, 0, 1000);
				x = lerp(-ME_W - 40, home - 130, p);
				y = -Math.abs(Math.sin(tRaw / 90)) * 10;
				face = -1;
				rot = 6;
			} else if (t < 1450) {
				/* the trip: pitch forward over the bug and land flat */
				const p = seg(t, 1000, 1450);
				x = lerp(home - 130, home, easeOut(p));
				y = hop(p, 70) - (ME_H - ME_W) / 2 * p;
				rot = 90 * easeInOut(p);
				face = -1;
			} else if (t < 2300) {
				x = home;
				y = -(ME_H - ME_W) / 2;
				rot = 90 + (t < 1550 ? 6 * Math.sin((t - 1450) / 16) : 0);
				face = -1;
				dizzy = t > 1550;
			} else if (t < 2650) {
				const p = seg(t, 2300, 2650);
				x = home;
				y = lerp(-(ME_H - ME_W) / 2, 0, p) + hop(p, 80);
				rot = 90 * (1 - easeOut(p)) - 360 * easeInOut(p);
				face = -1;
			} else if (t < 3800) {
				/* tug the rope: little hops while the flag climbs */
				const k = (t - 2650) % 380;
				y = hop(k / 380, 14);
				sy = k < 60 ? 0.92 : 1;
				face = -1;
			} else if (t < 4300) {
				const p = seg(t, 3800, 4300);
				y = hop(p, 90);
				rot = -360 * easeInOut(p);
				face = -1;
			} else {
				/* idle: breathe; every 6s spot the bug and stamp at it */
				const lt = (t - 4300) % 6000;
				y = Math.floor(lt / 600) % 2 ? -3 : 0;
				face = -1;
				if (lt >= 3000 && lt < 4300) {
					face = 1;
					if (lt >= 3300 && lt < 3900) {
						const k = (lt - 3300) % 300;
						y = hop(k / 300, 30);
						sy = k > 260 ? 0.88 : 1;
						sx = k > 260 ? 1.08 : 1;
						angry = true;
					} else if (lt >= 3900) {
						rot = 8 * Math.sin((lt - 3900) / 50) * (1 - seg(lt, 3900, 4300));
					}
				}
			}
			if (meRef.current) meRef.current.style.transform = `translate(${snap(x)}px, ${snap(ground - ME_H + y)}px)`;
			if (meInner.current) meInner.current.style.transform = `rotate(${rot}deg) scale(${face * sx}, ${sy})`;

			/* ---- dizzy stars orbit the head while I lie there */
			starRefs.current.forEach((el, i) => {
				if (!el) return;
				el.style.opacity = dizzy ? "1" : "0";
				if (!dizzy) return;
				const a = t / 220 + (i * Math.PI * 2) / 3;
				el.style.transform = `translate(${snap(x + ME_W * 0.85 + Math.cos(a) * 40)}px, ${snap(ground - 150 + Math.sin(a) * 14)}px)`;
			});

			/* ---- dust when I hit the floor */
			dustRefs.current.forEach((el, i) => {
				if (!el) return;
				const q = seg(t, 1450, 1900);
				el.style.opacity = q > 0 && q < 1 ? (q < 0.6 ? "1" : "0.5") : "0";
				const dir = i % 2 ? 1 : -1;
				const spread = 30 + (i >> 1) * 26;
				el.style.transform = `translate(${snap(home + ME_W / 2 + dir * spread * easeOut(q))}px, ${snap(ground - 20 - (i % 3) * 14 * easeOut(q))}px)`;
			});

			/* ---- the angry mark while I stamp */
			if (angryRef.current) {
				angryRef.current.style.opacity = angry ? "1" : "0";
				angryRef.current.style.transform = `translate(${snap(x + 10)}px, ${snap(ground - ME_H - 30 + y)}px)`;
			}

			/* ---- the bug: waits, gets kicked over, scurries off, then patrols */
			let bx = home - 40;
			let bflip = 1;
			let brot = 0;
			let by = 0;
			if (t >= 1000 && t < 1500) {
				const p = seg(t, 1000, 1500);
				bx = lerp(home - 40, home - 150, p);
				by = hop(p, 50);
				brot = 180 * p;
				bflip = -1;
			} else if (t >= 1500 && t < 1900) {
				bx = home - 150;
				brot = 180;
				by = Math.floor(t / 70) % 2 ? -3 : 0;
			} else if (t >= 1900) {
				const span = 200;
				const speed = 0.07;
				const d = ((t - 1900) * speed) % (span * 2);
				bx = home - 470 + (d < span ? d : span * 2 - d);
				bflip = d < span ? 1 : -1;
				by = Math.floor(t / 120) % 2 ? -2 : 0;
				if (t < 2100) brot = 180 * (1 - seg(t, 1900, 2100));
			}
			if (bugRef.current) bugRef.current.style.transform = `translate(${snap(bx)}px, ${snap(ground - BUG_H + by)}px)`;
			if (bugInner.current) bugInner.current.style.transform = `rotate(${brot}deg) scaleX(${bflip})`;

			/* ---- the flag climbs the pole */
			if (flagRef.current) {
				const q = easeOut(seg(t, 2700, 3800));
				flagRef.current.style.transform = `translateY(${snap(lerp(POLE_H - FLAG_H - 24, 24, q))}px)`;
			}
		};

		/* ---- after the intro: a tiny platformer. ← → walk, ↑ / space jump.
		   Land on the bug to squash it (it comes back faster); walk into it
		   and you get knocked off the stage, then drop back in, blinking. */
		const G = 2600;
		const JV = Math.sqrt(2 * G * 190);
		const RUN = 380;
		const GAME_AT = 4300 + RUN_MS - 1000;
		const g = {
			on: false, x: 270, y: 0, vy: 0, face: -1, ground: true, land: 0, dead: 0, inv: 0,
			bx: 188, bdir: 1, bspeed: 80, squash: 0, drop: 0,
			score: 0, best: 0, shown: "", pop: 0, popX: 0, last: 0, jump: false,
		};
		const keys = new Set<string>();

		const step = (now: number) => {
			const dt = Math.min(0.05, (now - g.last) / 1000);
			g.last = now;
			let rot = 0;
			let sx = 1;
			let sy = 1;
			let bob = 0;
			if (g.dead) {
				g.vy += G * dt;
				g.y += g.vy * dt;
				rot = (now - g.dead) * 0.8;
				if (now - g.dead > 1400) {
					g.dead = 0;
					g.x = home;
					g.y = -560;
					g.vy = 0;
					g.ground = false;
					g.inv = now + 1400;
					g.score = 0;
				}
			} else {
				const dir = (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0);
				g.x = Math.min(W - ME_W, Math.max(0, g.x + dir * RUN * dt));
				if (dir) g.face = dir > 0 ? -1 : 1;
				if ((g.jump || tapRef.current) && g.ground) {
					g.vy = -JV;
					g.ground = false;
				}
				const prev = g.y;
				g.vy += G * dt;
				g.y += g.vy * dt;
				if (g.y >= 0) {
					if (!g.ground) g.land = now;
					g.y = 0;
					g.vy = 0;
					g.ground = true;
				}
				if (g.ground && dir) bob = -Math.abs(Math.sin(now / 80)) * 8;
				if (now - g.land < 110) {
					sx = 1.1;
					sy = 0.88;
				} else if (!g.ground) {
					sx = 0.95;
					sy = 1.06;
				}
				const alive = !g.squash && now > g.drop + 450;
				const overlap = g.x + ME_W - 38 > g.bx + 6 && g.x + 38 < g.bx + BUG_W - 6;
				if (alive && now > g.inv && overlap && g.y > -BUG_H + 6) {
					if (g.vy > 0 && prev <= -BUG_H + 18) {
						g.squash = now;
						g.score += 1;
						g.best = Math.max(g.best, g.score);
						g.bspeed = Math.min(300, g.bspeed + 30);
						g.vy = -JV * 0.75;
						g.y = -BUG_H;
						g.ground = false;
						g.pop = now;
						g.popX = g.bx;
					} else {
						g.dead = now;
						g.vy = -1000;
						g.ground = false;
						g.bspeed = 80;
					}
				}
			}
			g.jump = false;
			tapRef.current = false;

			/* the bug: patrols, gets flattened, drops back in on the far side */
			let bsq = 1;
			let by = 0;
			let bop = 1;
			if (g.squash) {
				bsq = 0.3;
				bop = now - g.squash < 500 ? 1 : 0;
				if (now - g.squash > 800) {
					g.squash = 0;
					g.drop = now;
					g.bx = g.x < W / 2 ? (W - BUG_W) : 0;
					g.bdir = g.bx ? -1 : 1;
				}
			} else if (now < g.drop + 450) {
				const p = seg(now, g.drop, g.drop + 450);
				by = -360 * (1 - p * p);
			} else {
				g.bx += g.bdir * g.bspeed * dt;
				if (g.bx < 0) {
					g.bx = 0;
					g.bdir = 1;
				}
				if (g.bx > (W - BUG_W)) {
					g.bx = (W - BUG_W);
					g.bdir = -1;
				}
				by = Math.floor(now / 120) % 2 ? -2 : 0;
			}

			if (meRef.current) {
				meRef.current.style.transform = `translate(${snap(g.x)}px, ${snap(ground - ME_H + g.y + bob)}px)`;
				meRef.current.style.opacity = now < g.inv && Math.floor(now / 90) % 2 ? "0.25" : "1";
			}
			if (meInner.current) meInner.current.style.transform = `rotate(${rot}deg) scale(${g.face * sx}, ${sy})`;
			if (bugRef.current) {
				bugRef.current.style.transform = `translate(${snap(g.bx)}px, ${snap(ground - BUG_H + by)}px)`;
				bugRef.current.style.opacity = String(bop);
			}
			if (bugInner.current) bugInner.current.style.transform = `translateY(${bsq < 1 ? 14 : 0}px) scale(${g.bdir}, ${bsq})`;
			if (angryRef.current) {
				angryRef.current.style.opacity = g.dead ? "1" : "0";
				angryRef.current.style.transform = `translate(${snap(g.x + 40)}px, ${snap(ground - ME_H - 40 + g.y)}px)`;
			}
			if (popRef.current) {
				const q = seg(now, g.pop, g.pop + 700);
				popRef.current.style.opacity = g.pop && q < 1 ? "1" : "0";
				popRef.current.style.transform = `translate(${snap(g.popX)}px, ${snap(ground - BUG_H - 40 - 50 * easeOut(q))}px)`;
			}
			const label = pickLang(`踩扁 ${g.score} · 最高 ${g.best}`, `Squashed ${g.score} · Best ${g.best}`);
			if (label !== g.shown && scoreRef.current) {
				scoreRef.current.textContent = label;
				g.shown = label;
			}
		};

		const onKeyDown = (e: KeyboardEvent) => {
			if (!g.on) return;
			const r = stage.getBoundingClientRect();
			if (r.bottom < 0 || r.top > window.innerHeight) return;
			if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				e.preventDefault();
				keys.add(e.key);
			} else if (e.key === "ArrowUp" || e.key === " ") {
				e.preventDefault();
				if (!e.repeat) g.jump = true;
			}
		};
		const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key);
		const onBlur = () => keys.clear();
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("blur", onBlur);

		const tick = (now: number) => {
			const t = now - t0;
			if (t < GAME_AT) render(t);
			else {
				if (!g.on) {
					render(GAME_AT);
					g.on = true;
					g.x = home;
					g.bx = home - 302;
					g.bdir = 1;
					g.last = now;
					if (hintRef.current) hintRef.current.style.opacity = "1";
					/* take keyboard focus so the arrows work without a click first
					   (the page may sit in a frame, or focus may be on a link) */
					window.focus();
					footerRef.current?.focus({ preventScroll: true });
				}
				step(now);
			}
			frame = requestAnimationFrame(tick);
		};

		render(reduce ? GAME_AT : 0);
		const io = new IntersectionObserver(
			([e]) => {
				if (e.intersectionRatio < 0.5 || t0) return;
				t0 = performance.now() - (reduce ? GAME_AT : 0);
				frame = requestAnimationFrame(tick);
			},
			{ threshold: [0, 0.3, 0.5] },
		);
		io.observe(stage);
		return () => {
			io.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("blur", onBlur);
			window.removeEventListener("resize", onResize);
		};
	}, [compact]);

	return (
		<footer
			ref={footerRef}
			tabIndex={-1}
			id="about"
			className="relative w-full touch-manipulation overflow-hidden bg-surface outline-none"
			onPointerDown={(e) => {
				if (!(e.target as HTMLElement).closest("a")) tapRef.current = true;
			}}
		>
			<style>{FLAG_CSS}</style>
			<SkyStar left={820} top={80} />
			<SkyStar left={1340} top={130} />
			<SkyStar left={760} top={420} />
			<div className="relative z-10 px-5 pb-[260px] pt-[80px] md:px-12 md:pb-[340px] md:pt-[120px]">
				<div>
					<h2 className="font-pixel text-[40px] leading-[1.2] text-primary md:text-[64px]" style={inkText}>
						{t("我是 bent2685", "I'm bent2685")}
					</h2>
					<p className="mt-4 font-pixel text-[26px] leading-[1.3] text-gold md:mt-6 md:text-[40px]" style={{ textShadow: "4px 4px 0 var(--color-ink)" }}>
						{t("一个专业的 BUG 制造机", "A professional BUG factory")}
					</p>
					<div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 md:mt-12">
						<GoldButton href="https://github.com/bent2685" icon="icon-[simple-icons--github]">
							{t("我的 GitHub", "My GitHub")}
						</GoldButton>
						<TextLink href="https://github.com/openvetta">{t("去 openvetta", "Visit openvetta")}</TextLink>
					</div>
					<div
						ref={hintRef}
						className="mt-10 flex flex-col gap-3 font-pixel text-[20px] leading-none max-md:hidden"
						style={{ opacity: 0 }}
					>
						<span className="text-primary" style={inkText}>
							{t("← → 走 · ↑ / 空格 跳 · 踩扁 BUG", "← → walk · ↑ / Space jump · squash BUGs")}
						</span>
						<span ref={scoreRef} className="text-gold" style={inkText}>
							{t("踩扁 0 · 最高 0", "Squashed 0 · Best 0")}
						</span>
					</div>
				</div>

				</div>

			{/* the stage: the whole floor — pole, flag, me, the bug */}
			{compact ? (
				<CompactStage />
			) : (
				<div
				ref={stageRef}
				className="pointer-events-none absolute inset-x-0 bottom-[48px] z-20 select-none"
				style={{ height: STAGE_H }}
			>
					<span
						ref={popRef}
						className="absolute left-0 top-0 z-20 font-game text-[20px] text-gold"
						style={{ opacity: 0, textShadow: "3px 3px 0 var(--color-ink)" }}
						aria-hidden="true"
					>
						+1
					</span>
					<div
						className="absolute bottom-0 border-x-4 border-ink bg-primary"
						style={{ left: "calc(100% - 300px)", width: 16, height: POLE_H }}
					/>
					<div className="absolute" style={{ left: "calc(100% - 310px)", bottom: POLE_H - 6 }}>
						<svg width="36" height="36" viewBox="0 0 6 6" shapeRendering="crispEdges" aria-hidden="true">
							<path fill="var(--color-ink)" d="M1 0h4v1h-4zM0 1h1v4h-1zM5 1h1v4h-1zM1 5h4v1h-4z" />
							<path fill="var(--color-gold)" d="M1 1h4v4h-4z" />
							<path fill="var(--color-primary)" d="M1 1h1v1h-1z" />
							<path fill="var(--color-gold-deep)" d="M4 3h1v2h-1zM2 4h2v1h-2z" />
						</svg>
					</div>
					<div className="absolute" style={{ left: "calc(100% - 284px)", top: STAGE_H - POLE_H }}>
						<div ref={flagRef} style={{ transform: `translateY(${POLE_H - FLAG_H - 24}px)` }}>
							<FlagCloth />
						</div>
					</div>
					<div className="absolute bottom-0 h-[24px] w-[64px] bg-wall" style={{ left: "calc(100% - 324px)", boxShadow: "0 0 0 4px var(--color-ink)" }} />

					{[0, 1, 2, 3, 4, 5].map((i) => (
						<span
							key={i}
							ref={(el) => {
								dustRefs.current[i] = el;
							}}
							className="absolute left-0 top-0 size-[12px] bg-muted"
							style={{ opacity: 0 }}
						/>
					))}

					<div ref={bugRef} className="absolute left-0 top-0" style={{ width: BUG_W }}>
						<div ref={bugInner} style={{ transformOrigin: "50% 50%" }}>
							<BugSprite />
						</div>
					</div>

					<div
						ref={meRef}
						className="absolute left-0 top-0"
						style={{
							width: ME_W,
							filter:
								"drop-shadow(3px 0 0 var(--color-ink)) drop-shadow(-3px 0 0 var(--color-ink)) drop-shadow(0 3px 0 var(--color-ink)) drop-shadow(0 -3px 0 var(--color-ink)) drop-shadow(7px 7px 0 var(--color-ink))",
						}}
					>
						<div ref={meInner} style={{ transformOrigin: "50% 50%" }}>
							<img
								src={avatarCut}
								alt={t("bent2685 的像素形象", "bent2685 pixel avatar")}
								width={ME_W}
								height={ME_H}
								className="block"
								style={{ width: ME_W, height: ME_H, imageRendering: "pixelated" }}
							/>
						</div>
					</div>

					<span
						ref={angryRef}
						className="absolute left-0 top-0 font-game text-[28px] leading-none text-danger"
						style={{ opacity: 0, textShadow: "3px 3px 0 var(--color-ink)" }}
						aria-hidden="true"
					>
						#!
					</span>

					{[0, 1, 2].map((i) => (
						<div
							key={i}
							ref={(el) => {
								starRefs.current[i] = el;
							}}
							className="absolute left-0 top-0"
							style={{ opacity: 0 }}
						>
							<StarSprite size={24} />
						</div>
					))}
				</div>
			)}
			<GoldFloor />
		</footer>
	);
}
