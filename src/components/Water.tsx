/* Water shared by the first screen (the pool under the floor) and the Open
   Vetta level (the deep it leads into). Everything moves in whole pixel steps. */
import type React from "react";
import { BlobSprite } from "./BlobSprite";
import { spriteInk } from "./Pixel";
import { useT } from "./i18n";

export const WATER_CSS = `
@keyframes wave-drift { from { transform: none; } to { transform: translateX(-32px); } }
@keyframes bubble-rise {
	0% { transform: translateY(0); opacity: 0; }
	8% { opacity: 1; }
	50% { transform: translate(6px, calc(var(--rise) * -0.5)); }
	92% { opacity: 1; }
	100% { transform: translate(0, calc(var(--rise) * -1)); opacity: 0; }
}
@keyframes glint { 0%, 70%, 100% { opacity: 0; } 76%, 90% { opacity: 1; } }
@keyframes diver-float { 0%, 100% { transform: none; } 50% { transform: translateY(-14px); } }
@keyframes hint-bob { 0%, 100% { transform: none; } 50% { transform: translateY(8px); } }
.wave-row { animation: wave-drift 1400ms steps(4, end) infinite; }
.bubble { animation: bubble-rise var(--dur) steps(14, end) var(--delay) infinite; }
.glint { animation: glint var(--dur) steps(1, end) var(--delay) infinite; }
.diver-float { animation: diver-float 2600ms steps(6, end) infinite; }
.hint-bob { animation: hint-bob 900ms steps(2, end) infinite; }
html[data-dove="0"] .dive-target { visibility: hidden; }
@media (prefers-reduced-motion: reduce) {
	.wave-row, .bubble, .glint, .diver-float, .hint-bob { animation: none; }
	.bubble { opacity: 0; }
}
`;

function hash(a: number, b: number) {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
}

/* The surface: a row of pixel crests in foam over the top band of water. */
export function WaveRow() {
	return (
		<div className="pointer-events-none absolute inset-x-0 top-0 h-[16px] overflow-hidden" aria-hidden="true">
			<svg className="wave-row block h-[16px]" style={{ width: "calc(100% + 32px)" }} shapeRendering="crispEdges">
				<defs>
					<pattern id="wave-crest" width="32" height="16" patternUnits="userSpaceOnUse">
						<rect width="32" height="16" fill="var(--color-sea-top)" />
						<rect x="0" y="0" width="12" height="4" fill="var(--color-foam)" />
						<rect x="4" y="4" width="16" height="4" fill="var(--color-foam)" />
						<rect x="20" y="4" width="8" height="4" fill="var(--color-sea-top)" />
						<rect x="12" y="8" width="12" height="4" fill="var(--color-sea-top)" />
						<rect x="24" y="0" width="8" height="4" fill="var(--color-sea-top)" />
						<rect x="0" y="8" width="4" height="4" fill="var(--color-blue-light)" />
					</pattern>
				</defs>
				<rect width="100%" height="16" fill="url(#wave-crest)" />
			</svg>
		</div>
	);
}

/* Rising bubbles: hollow pixel squares spread across the width. */
export function Bubbles({
	count = 14,
	rise = 400,
	seed = 1,
	clip = true,
}: {
	count?: number;
	rise?: number;
	seed?: number;
	clip?: boolean;
}) {
	return (
		<div className={`pointer-events-none absolute inset-0 ${clip ? "overflow-hidden" : ""}`} aria-hidden="true">
			{Array.from({ length: count }, (_, i) => {
				const size = hash(i, seed) > 0.6 ? 16 : 8;
				const style = {
					left: `${Math.round(hash(i + 3, seed * 7) * 96 + 2)}%`,
					bottom: `${Math.round(hash(i + 9, seed) * 30)}px`,
					width: size,
					height: size,
					"--rise": `${rise}px`,
					"--dur": `${Math.round(2600 + hash(i, seed + 5) * 3200)}ms`,
					"--delay": `${-Math.round(hash(i + 1, seed + 2) * 5000)}ms`,
					boxShadow: "inset 0 0 0 3px var(--color-foam)",
				} as React.CSSProperties;
				return <span key={i} className="bubble absolute" style={style} />;
			})}
		</div>
	);
}

/* Short foam dashes that flash on and off under the surface. */
export function Glints({ count = 10, seed = 3 }: { count?: number; seed?: number }) {
	return (
		<div className="pointer-events-none absolute inset-0" aria-hidden="true">
			{Array.from({ length: count }, (_, i) => {
				const style = {
					left: `${Math.round(hash(i, seed) * 94 + 3)}%`,
					top: `${Math.round(hash(i + 4, seed) * 50 + 30)}px`,
					width: hash(i + 2, seed) > 0.5 ? 24 : 12,
					height: 4,
					"--dur": `${Math.round(1800 + hash(i, seed + 1) * 2400)}ms`,
					"--delay": `${-Math.round(hash(i + 6, seed) * 3000)}ms`,
				} as React.CSSProperties;
				return <span key={i} className="glint absolute bg-foam" style={style} />;
			})}
		</div>
	);
}

/* The diving kit alone — goggles, strap, snorkel — on the blob's 32 x 27
   grid, so it can be laid over any blob of any size. */
export function DivingGear({ gearRef }: { gearRef?: React.Ref<SVGSVGElement> }) {
	return (
			<svg
				ref={gearRef}
				className="absolute inset-0 overflow-visible"
				width="100%"
				height="100%"
				viewBox="0 0 32 27"
				shapeRendering="crispEdges"
				aria-hidden="true"
			>
				{/* strap */}
				<rect x="1" y="11" width="8" height="2" fill="var(--color-ink)" />
				<rect x="24" y="11" width="7" height="2" fill="var(--color-ink)" />
				{/* goggle frames and bridge */}
				<path
					fill="var(--color-ink)"
					d="M8 7h8v1h-8zM8 16h8v1h-8zM8 8h1v8h-1zM15 8h1v8h-1zM17 7h8v1h-8zM17 16h8v1h-8zM17 8h1v8h-1zM24 8h1v8h-1zM16 11h1v2h-1z"
				/>
				{/* tinted lenses with a glare pixel each */}
				<rect x="9" y="8" width="6" height="8" fill="var(--color-blue-light)" opacity="0.35" />
				<rect x="18" y="8" width="6" height="8" fill="var(--color-blue-light)" opacity="0.35" />
				<rect x="9" y="8" width="2" height="1" fill="var(--color-primary)" />
				<rect x="18" y="8" width="2" height="1" fill="var(--color-primary)" />
				{/* snorkel */}
				<rect x="26" y="-8" width="3" height="20" fill="var(--color-ink)" />
				<rect x="27" y="-7" width="1" height="18" fill="var(--color-gold)" />
				<rect x="26" y="-9" width="5" height="2" fill="var(--color-ink)" />
				<rect x="27" y="-8" width="3" height="1" fill="var(--color-danger)" />
				<rect x="23" y="11" width="4" height="3" fill="var(--color-ink)" />
			</svg>
	);
}

/* Vetta in diving gear: goggles over both eyes, a strap round the body and a
   gold snorkel, drawn on the same 32 x 27 grid as the blob itself. */
export function DiverBlob({ width = 240 }: { width?: number }) {
	const t = useT();
	return (
		<div className="diver-float relative" style={{ width, height: (width * 27) / 32 }}>
			<div style={spriteInk}>
				<BlobSprite width={width} outline={false} label={t("戴着潜水镜的 Vetta", "Vetta in diving goggles")} />
			</div>
			<DivingGear />
			<div className="absolute -top-[40px] right-[6px] h-[60px] w-[60px]">
				<Bubbles count={4} rise={180} seed={11} clip={false} />
			</div>
		</div>
	);
}
