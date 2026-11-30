/* folita: a pixel Mac at sunset. The cat is the user — it hops onto three
   giant keys, ⌘ ⇧ V, and the glass clipboard panel drops from the menu bar
   over the wallpaper (so you can see it is glass). The highlight steps along
   the clips, the cat stamps once for Enter, the chosen clip pops, the panel
   slides away and a toast says it went back to the window. Then again, with
   a different clip. Everything runs on one clock once the level is in view. */
import type React from "react";
import { useEffect, useRef } from "react";
import { Creature } from "./Creature";
import { FolitaSprite } from "./FolitaSprite";
import { Block, GoldButton, inkText, spriteInk, useStageWidth } from "./Pixel";
import { GoldFloor } from "./PixelSprites";
import { pick as pickLang, useT } from "./i18n";

const clips = [
	{ kind: ["链接", "Link"] as const, icon: "icon-[lucide--link]", body: "github.com/openvetta/folita" },
	{ kind: ["命令", "Command"] as const, icon: "icon-[lucide--terminal]", body: "git push origin main" },
	{ kind: ["文字", "Text"] as const, icon: "icon-[lucide--type]", body: "周五下午三点，老地方见", bodyEn: "Friday 3pm, usual place" },
	{ kind: ["颜色", "Color"] as const, icon: "icon-[lucide--palette]", body: "#F5C531" },
	{ kind: ["代码", "Code"] as const, icon: "icon-[lucide--code]", body: "func paste(_ item: Clip)" },
];

const themes = ["bg-gold", "bg-accent", "bg-danger", "bg-blue-light", "bg-primary"];

const specs = [
	{ label: ["技术栈", "Stack"] as const, value: ["原生 Swift", "Native Swift"] as const, note: ["没有 Electron，没有第三方依赖", "No Electron, no third-party deps"] as const },
	{ label: ["材质", "Material"] as const, value: ["Liquid Glass", "Liquid Glass"] as const, note: ["玻璃质感跟着系统走", "Glass that follows the system"] as const },
	{ label: ["个性化", "Style"] as const, value: ["随你换", "Yours"] as const, note: ["主题色和十二个动物图标", "Theme colors and 12 animal icons"] as const },
	{ label: ["驻留", "Lives in"] as const, value: ["只在菜单栏", "Menu bar"] as const, note: ["不占 Dock，不打扰", "No Dock icon, no noise"] as const },
];

const titleShadow = {
	textShadow: "6px 6px 0 var(--color-danger), 12px 12px 0 var(--color-ink)",
};

/* ---- the stage, in px; x is measured from the stage's centre line */
const STAGE_H = 780;
const FLOOR = STAGE_H - 48;
const KEY = 120;
const KEY_GAP = 36;
const KEYS_X = [-(KEY + KEY_GAP), 0, KEY + KEY_GAP];
const KEY_TOP = FLOOR - KEY;
const CAT_W = 120;
const CAT_H = 120; /* the sprite is square: CAT_W x CAT_H */
const CAT_FLOOR = FLOOR - CAT_H;
const CAT_KEY = KEY_TOP - CAT_H;
const HOME = -420;
const PANEL_TOP = 84;
const PANEL_HIDE = -520;
const INTRO = 1400;
const LOOP = 9800;
const PICKS = [1, 3, 2, 4, 0];

const JUMPS = [
	{ at: 400, dur: 560, from: HOME, to: KEYS_X[0], y0: CAT_FLOOR, y1: CAT_KEY, h: 120 },
	{ at: 1150, dur: 440, from: KEYS_X[0], to: KEYS_X[1], y0: CAT_KEY, y1: CAT_KEY, h: 90 },
	{ at: 1800, dur: 440, from: KEYS_X[1], to: KEYS_X[2], y0: CAT_KEY, y1: CAT_KEY, h: 90 },
	{ at: 4560, dur: 300, from: KEYS_X[2], to: KEYS_X[2], y0: CAT_KEY, y1: CAT_KEY, h: 46 },
	{ at: 6000, dur: 820, from: KEYS_X[2], to: HOME, y0: CAT_KEY, y1: CAT_FLOOR, h: 190 },
];
const PRESS = [960, 1590, 2240];
const DROP = 2300;
const SEL_AT = 3150;
const ENTER = 4860;
const AWAY = 5350;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const easeIn = (p: number) => p * p * p;
const snap = (v: number) => Math.round(v / 3) * 3;
function bounce(p: number) {
	const n = 7.5625;
	const d = 2.75;
	if (p < 1 / d) return n * p * p;
	if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
	if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
	return n * (p -= 2.625 / d) * p + 0.984375;
}

const blockFace = (face: string, hi: string, lo: string, lift = 8) =>
	({
		background: face,
		boxShadow: `inset 0 4px 0 ${hi}, inset 0 -6px 0 ${lo}, 0 0 0 4px var(--color-ink), ${lift}px ${lift}px 0 4px var(--color-ink)`,
	}) as React.CSSProperties;

const CARD_BLUE = blockFace("var(--color-accent)", "var(--color-blue-light)", "var(--color-blue-deep)");
const CARD_GOLD = blockFace("var(--color-gold)", "var(--color-primary)", "var(--color-gold-deep)");
const KEY_UP = blockFace("var(--color-primary)", "var(--color-primary)", "var(--color-muted)", 8);
const KEY_DOWN = blockFace("var(--color-gold)", "var(--color-primary)", "var(--color-gold-deep)", 2);

/* A pixel sunset for the desktop: stepped bands, a sun, dark hills. */
function Wallpaper() {
	const sun = [
		[40, 0, 80],
		[20, 8, 120],
		[8, 16, 144],
		[0, 32, 160],
	];
	return (
		<div
			className="pointer-events-none absolute inset-0"
			aria-hidden="true"
			style={{
				background:
					"linear-gradient(to bottom, var(--color-blue-deep) 0 26%, var(--color-accent) 26% 44%, var(--color-blue-light) 44% 56%, var(--color-danger) 56% 68%, var(--color-gold-deep) 68% 78%, var(--color-gold) 78%)",
			}}
		>
			<svg className="absolute bottom-[200px] right-[14%]" width="160" height="96" shapeRendering="crispEdges">
				{sun.map(([x, y, w]) => (
					<rect key={y} x={x} y={y} width={w} height={96 - y} fill="var(--color-primary)" />
				))}
			</svg>
			<svg className="absolute inset-x-0 bottom-[48px] block h-[200px] w-full" shapeRendering="crispEdges">
				<defs>
					<pattern id="folita-hills" width="480" height="200" patternUnits="userSpaceOnUse">
						<path
							fill="var(--color-blue-deep)"
							d="M0 120h40v-16h40v-24h48v-24h56v24h40v16h48v-32h48v-24h56v24h40v32h40v24h24v104H0z"
						/>
						<path
							fill="var(--color-mortar)"
							d="M0 160h56v-16h64v-16h72v16h48v-24h64v24h56v16h48v-16h72v32H0z"
						/>
					</pattern>
				</defs>
				<rect width="100%" height="200" fill="url(#folita-hills)" />
			</svg>
		</div>
	);
}

function Key({ keyRef, children }: { keyRef: (el: HTMLDivElement | null) => void; children: React.ReactNode }) {
	return (
		<div
			ref={keyRef}
			className="flex items-center justify-center text-primary-foreground"
			style={{ width: KEY, height: KEY, ...KEY_UP }}
		>
			{children}
		</div>
	);
}

export function FolitaWorld() {
	const t = useT();
	const stageRef = useRef<HTMLDivElement>(null);
	/* the desktop is drawn at least 1000px wide and scaled down to fit */
	const fit = useStageWidth();
	const inner = Math.max(fit.w, 1000);
	const scale = fit.w / inner;
	const catRef = useRef<HTMLDivElement>(null);
	const catInner = useRef<HTMLDivElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const toastRef = useRef<HTMLDivElement>(null);
	const keyRefs = useRef<(HTMLDivElement | null)[]>([]);
	const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

	useEffect(() => {
		const stage = stageRef.current;
		if (!stage) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let frame = 0;
		let t0 = 0;

		const render = (t: number) => {
			const half = stage.clientWidth / 2;
			let x = HOME;
			let y = CAT_FLOOR;
			let face = 1;
			let sx = 1;
			let sy = 1;
			let lt = -1;
			let round = 0;

			if (t < INTRO) {
				const p = seg(t, 0, INTRO);
				x = lerp(-half - CAT_W, HOME, 1 - Math.pow(1 - p, 2));
				y = CAT_FLOOR - Math.abs(Math.sin(t / 110)) * 8 * (1 - p);
			} else {
				round = Math.floor((t - INTRO) / LOOP);
				lt = (t - INTRO) % LOOP;
				for (const j of JUMPS) {
					if (lt >= j.at + j.dur) {
						x = j.to;
						y = j.y1;
						if (lt < j.at + j.dur + 90) {
							sx = 1.12;
							sy = 0.88;
						} else {
							sx = 1;
							sy = 1;
						}
						continue;
					}
					if (lt >= j.at - 110 && lt < j.at) {
						sx = 1.1;
						sy = 0.9;
					} else if (lt >= j.at) {
						const p = (lt - j.at) / j.dur;
						x = lerp(j.from, j.to, p);
						y = lerp(j.y0, j.y1, p) - 4 * j.h * p * (1 - p);
						sx = 0.94;
						sy = 1.08;
					}
					break;
				}
				if (lt >= 6000) face = -1;
				if (lt < 400 || lt > 7000) y -= Math.floor(lt / 500) % 2 ? 3 : 0;
			}

			if (catRef.current) catRef.current.style.transform = `translate(${snap(half + x - CAT_W / 2)}px, ${snap(y)}px)`;
			if (catInner.current) catInner.current.style.transform = `scale(${face * sx}, ${sy})`;

			/* keys: lit and pushed down while held, re-stamped for Enter */
			keyRefs.current.forEach((el, i) => {
				if (!el) return;
				const held = lt >= PRESS[i] && lt < AWAY;
				const stamp = i === 2 && lt >= ENTER - 20 && lt < ENTER + 140;
				Object.assign(el.style, held ? KEY_DOWN : KEY_UP);
				el.style.transform = held ? `translate(${stamp ? 8 : 6}px, ${stamp ? 12 : 6}px)` : "none";
			});

			/* the panel drops with a bounce, holds, then slides back up */
			let py = PANEL_HIDE;
			if (lt >= DROP && lt < DROP + 760) py = lerp(PANEL_HIDE, 0, bounce(seg(lt, DROP, DROP + 760)));
			else if (lt >= DROP + 760 && lt < AWAY) py = 0;
			else if (lt >= AWAY && lt < AWAY + 460) py = lerp(0, PANEL_HIDE, easeIn(seg(lt, AWAY, AWAY + 460)));
			if (panelRef.current) panelRef.current.style.transform = `translate(-50%, ${snap(py)}px)`;

			/* the highlight walks right to this round's pick; Enter pops it */
			const pick = PICKS[round % PICKS.length];
			const sel = lt < SEL_AT ? 0 : Math.min(pick, Math.floor((lt - SEL_AT) / 330));
			cardRefs.current.forEach((el, i) => {
				if (!el) return;
				const on = i === sel;
				Object.assign(el.style, on ? CARD_GOLD : CARD_BLUE);
				el.style.color = on ? "var(--color-primary-foreground)" : "var(--color-primary)";
				let lift = on ? -12 : 0;
				let scale = 1;
				if (on && lt >= ENTER && lt < AWAY + 460) {
					const q = seg(lt, ENTER, ENTER + 260);
					lift = -12 - 34 * q;
					scale = 1 + 0.06 * q;
					if (Math.floor((lt - ENTER) / 90) % 2 && lt < ENTER + 360) el.style.background = "var(--color-primary)";
				}
				el.style.transform = `translateY(${snap(lift)}px) scale(${scale})`;
			});

			/* the toast */
			const toast = toastRef.current;
			if (toast) {
				const showing = lt >= AWAY + 80 && lt < AWAY + 1700;
				const q = seg(lt, AWAY + 80, AWAY + 240);
				toast.style.opacity = showing ? "1" : "0";
				toast.style.transform = `translate(-50%, ${snap(lerp(-24, 0, q))}px)`;
				const label = toast.querySelector("[data-clip]");
				if (label) label.textContent = pickLang(...clips[pick].kind);
			}
		};

		if (reduce) {
			render(INTRO + DROP + 900);
			return;
		}
		render(0);
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting || t0) return;
				t0 = performance.now();
				const tick = (now: number) => {
					render(now - t0);
					frame = requestAnimationFrame(tick);
				};
				frame = requestAnimationFrame(tick);
				io.disconnect();
			},
			{ threshold: 0.4 },
		);
		io.observe(stage);
		return () => {
			io.disconnect();
			cancelAnimationFrame(frame);
		};
	}, []);

	return (
		<section id="folita" className="relative w-full bg-surface-raised pb-[80px] pt-[80px] md:pb-[104px] md:pt-[120px]">
			{/* the title card */}
			<div className="px-5 text-center md:px-12">
				<h2>
					<span className="block font-game text-[40px] leading-none text-primary sm:text-[64px] lg:text-[112px]" style={titleShadow}>
						FOLITA
					</span>
					<span
						className="mt-6 block font-pixel text-[28px] leading-[1.25] text-gold sm:text-[40px] lg:mt-10 lg:text-[56px]"
						style={{ textShadow: "5px 5px 0 var(--color-ink)" }}
					>
						{t("原生 macOS 剪贴板工具", "Native macOS clipboard")}
					</span>
				</h2>
				<p className="mx-auto mt-8 max-w-[720px] text-[15px] leading-[1.7] md:text-[17px]">
					{t(
						"在任何 app 里按下 ⌘⇧V，一块精致的玻璃面板从屏幕上方落下。挑一条，回车，它就粘回你刚才那个窗口。",
						"Press ⌘⇧V in any app and a polished glass panel drops from the top of the screen. Pick one, hit Return, and it pastes back into the window you were in.",
					)}
				</p>
			</div>

			{/* the Mac at sunset */}
			<div ref={fit.ref} className="relative mt-16 w-full overflow-hidden" style={{ height: STAGE_H * scale }}>
			<div
				ref={stageRef}
				className="absolute left-0 top-0 overflow-hidden"
				style={{ width: inner, height: STAGE_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}
			>
				<Wallpaper />

				{/* the glass panel, hanging under the menu bar */}
				<div
					ref={panelRef}
					className="absolute left-1/2 z-10 w-[min(1180px,calc(100%-96px))] px-7 pb-8 pt-6"
					style={{
						top: PANEL_TOP,
						transform: `translate(-50%, ${PANEL_HIDE}px)`,
						background: "rgb(243 241 234 / 0.62)",
						backdropFilter: "blur(12px) saturate(1.4)",
						boxShadow:
							"inset 0 4px 0 rgb(255 255 255 / 0.9), inset 0 -4px 0 rgb(7 8 10 / 0.12), 0 0 0 4px var(--color-ink), 12px 12px 0 4px var(--color-ink)",
					}}
				>
					<div className="flex items-baseline justify-between font-pixel text-[24px] leading-none text-primary-foreground">
						<span>{t("剪贴板", "Clipboard")}</span>
						<span>{t("方向键挑，回车粘回原窗口", "Arrows to pick, Return to paste back")}</span>
					</div>
					<ul className="mt-7 grid grid-cols-5 gap-6">
						{clips.map((clip, i) => (
							<li key={clip.icon}>
								<div
									ref={(el) => {
										cardRefs.current[i] = el;
									}}
									className="flex h-[180px] flex-col justify-between p-5 text-primary"
									style={i === 0 ? CARD_GOLD : CARD_BLUE}
								>
									<span className="flex items-center gap-2 font-pixel text-[24px] leading-none">
										<span className={`${clip.icon} size-6`} />
										{t(...clip.kind)}
									</span>
									{clip.icon === "icon-[lucide--palette]" ? <span className="h-10 w-full border-4 border-ink bg-gold" /> : null}
									<span className="break-words pb-1 text-[15px] leading-[1.45]">{clip.bodyEn ? t(clip.body, clip.bodyEn) : clip.body}</span>
								</div>
							</li>
						))}
					</ul>
					<div className="mt-7 flex items-center justify-between">
						<div className="flex items-center gap-4">
							<span className="font-pixel text-[20px] leading-none text-primary-foreground">{t("主题色", "Theme")}</span>
							{themes.map((tone, i) => (
								<span
									key={tone}
									className={`size-[28px] ${tone}`}
									style={{
										boxShadow:
											i === 0
												? "0 0 0 3px var(--color-ink), 0 0 0 7px var(--color-gold-deep)"
												: "0 0 0 3px var(--color-ink)",
									}}
								/>
							))}
						</div>
						<span className="font-pixel text-[20px] leading-none text-primary-foreground">{t("⌘K 更多动作", "⌘K more actions")}</span>
					</div>
				</div>

				{/* the menu bar sits over the panel's hiding place */}
				<div className="absolute inset-x-0 top-0 z-20 flex h-[52px] items-center justify-end gap-8 bg-ink px-12">
					<span className="icon-[lucide--wifi] size-5 text-primary" />
					<span className="icon-[lucide--battery-full] size-6 text-primary" />
					<span className="flex size-[40px] items-center justify-center bg-gold" style={spriteInk}>
						<Creature kind="folita" size={30} alt={t("菜单栏里的 folita 图标", "folita in the menu bar")} />
					</span>
					<span className="font-pixel text-[22px] text-primary">{t("周一 21:30", "Mon 21:30")}</span>
				</div>

				{/* the toast */}
				<div ref={toastRef} className="absolute left-1/2 top-[76px] z-30" style={{ opacity: 0 }}>
					<Block tone="gold" className="flex items-center gap-3 px-5 pb-4 pt-3 font-pixel text-[22px] leading-none text-primary-foreground">
						<span className="icon-[lucide--check] size-6" />
						{t("已把「", "Pasted “")}
						<span data-clip>{t("命令", "Command")}</span>
						{t("」粘回原窗口", "” back")}
					</Block>
				</div>

				{/* the shortcut as three giant keys on the floor */}
				<div className="absolute left-1/2 z-10 flex -translate-x-1/2" style={{ top: KEY_TOP, gap: KEY_GAP }} aria-label={t("快捷键 Command Shift V", "Shortcut Command Shift V")}>
					{["icon-[lucide--command]", "icon-[lucide--arrow-big-up]", ""].map((icon, i) => (
						<Key
							key={i}
							keyRef={(el) => {
								keyRefs.current[i] = el;
							}}
						>
							{icon ? <span className={`${icon} size-14`} /> : <span className="font-game text-[44px]">V</span>}
						</Key>
					))}
				</div>
				<p
					className="absolute z-10 font-pixel text-[28px] leading-[1.4] text-primary max-md:hidden"
					style={{ left: "calc(50% + 260px)", top: KEY_TOP + 20, ...inkText }}
				>
					{t("任何 app 里，", "In any app,")}
					<br />
					{t("一键唤出", "one keystroke away")}
				</p>

				{/* the cat */}
				<div ref={catRef} className="absolute left-0 top-0 z-20" style={{ width: CAT_W, willChange: "transform", ...spriteInk }}>
					<div ref={catInner} style={{ transformOrigin: "50% 100%" }}>
						<FolitaSprite width={CAT_W} label={t("folita 的猫", "folita cat")} />
					</div>
				</div>

				<div className="absolute inset-x-0 bottom-0">
					<GoldFloor />
				</div>
			</div>
			</div>

			<dl className="mx-auto mt-12 grid max-w-[1200px] grid-cols-2 gap-5 px-5 md:mt-16 md:grid-cols-4 md:gap-8 md:px-12">
				{specs.map((spec) => (
					<Block key={t(...spec.label)} tone="night" className="flex flex-col items-center px-4 pb-7 pt-6 text-center">
						<dt className="font-pixel text-[18px] leading-none text-primary md:text-[22px]">{t(...spec.label)}</dt>
						<dd className="mt-4 font-pixel text-[24px] leading-none text-gold md:mt-5 md:text-[36px]" style={{ textShadow: "4px 4px 0 var(--color-ink)" }}>
							{t(...spec.value)}
						</dd>
						<dd className="mt-3 text-[13px] leading-[1.5] text-muted md:mt-4 md:text-[15px]">{t(...spec.note)}</dd>
					</Block>
				))}
			</dl>

			<div className="mt-12 flex justify-center px-5 md:mt-14 md:px-12">
				<GoldButton href="https://github.com/openvetta/folita">{t("看 folita 仓库", "View folita repo")}</GoldButton>
			</div>
		</section>
	);
}
