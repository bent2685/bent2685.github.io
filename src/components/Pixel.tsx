/* Shared Brick Stage pieces: bevelled blocks, brick fields, ground, clouds. */
import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";

/* Live width of a container, for stages that are drawn at a fixed design
   width and scaled down to fit narrow screens. */
export function useStageWidth() {
	const ref = useRef<HTMLDivElement>(null);
	const [w, setW] = useState(1440);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const measure = () => setW(el.clientWidth);
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	return { ref, w };
}

/* True on phone-width screens. */
export function useCompact() {
	const query = "(max-width: 767px)";
	const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
	useLayoutEffect(() => {
		const m = window.matchMedia(query);
		const update = () => setCompact(m.matches);
		update();
		m.addEventListener("change", update);
		return () => m.removeEventListener("change", update);
	}, []);
	return compact;
}

export const inkText: CSSProperties = { textShadow: "3px 3px 0 var(--color-ink)" };

export const spriteInk: CSSProperties = {
	filter:
		"drop-shadow(3px 0 0 var(--color-ink)) drop-shadow(-3px 0 0 var(--color-ink)) drop-shadow(0 3px 0 var(--color-ink)) drop-shadow(0 -3px 0 var(--color-ink)) drop-shadow(7px 7px 0 var(--color-ink))",
};

const tones = {
	gold: ["var(--color-gold)", "var(--color-primary)", "var(--color-gold-deep)"],
	blue: ["var(--color-accent)", "var(--color-blue-light)", "var(--color-blue-deep)"],
	wall: ["var(--color-wall)", "var(--color-wall-hi)", "var(--color-mortar)"],
	night: ["var(--color-surface-raised)", "var(--color-wall-hi)", "var(--color-mortar)"],
	paper: ["var(--color-primary)", "var(--color-primary)", "var(--color-muted)"],
} as const;

export function Block({
	tone = "blue",
	className = "",
	style,
	children,
}: {
	tone?: keyof typeof tones;
	className?: string;
	style?: CSSProperties;
	children?: ReactNode;
}) {
	const [face, hi, lo] = tones[tone];
	return (
		<div
			className={className}
			style={{
				background: face,
				boxShadow: `inset 0 4px 0 ${hi}, inset 0 -6px 0 ${lo}, 0 0 0 4px var(--color-ink), 8px 8px 0 4px var(--color-ink)`,
				...style,
			}}
		>
			{children}
		</div>
	);
}

export function BrickField({ id, className = "" }: { id: string; className?: string }) {
	return (
		<svg
			width="100%"
			height="100%"
			shapeRendering="crispEdges"
			aria-hidden="true"
			className={`pointer-events-none absolute inset-0 ${className}`}
		>
			<defs>
				<pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
					<rect width="64" height="64" fill="var(--color-mortar)" />
					<rect x="0" y="4" width="60" height="28" fill="var(--color-wall)" />
					<rect x="0" y="4" width="60" height="4" fill="var(--color-wall-hi)" />
					<rect x="0" y="36" width="28" height="28" fill="var(--color-wall)" />
					<rect x="0" y="36" width="28" height="4" fill="var(--color-wall-hi)" />
					<rect x="32" y="36" width="32" height="28" fill="var(--color-wall)" />
					<rect x="32" y="36" width="32" height="4" fill="var(--color-wall-hi)" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill={`url(#${id})`} />
		</svg>
	);
}

export function PixelCloud({ width = 240, fill = "var(--color-wall-hi)" }: { width?: number; fill?: string }) {
	return (
		<svg
			width={width}
			height={(width * 10) / 24}
			viewBox="0 0 24 10"
			shapeRendering="crispEdges"
			aria-hidden="true"
		>
			<path fill={fill} d="M8 0h6v2h3v2h4v2h3v3h-2v1H3V9H0V6h2V4h3V2h3z" />
		</svg>
	);
}

export function TextLink({ href, children }: { href: string; children: string }) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className="font-pixel text-[24px] text-primary underline decoration-gold decoration-2 underline-offset-[8px] hover:text-gold"
		>
			{children}
		</a>
	);
}

export function GoldButton({ href, icon, children }: { href: string; icon?: string; children: string }) {
	return (
		<a href={href} target="_blank" rel="noreferrer" className="inline-block active:translate-x-[2px] active:translate-y-[2px]">
			<Block tone="gold" className="flex items-center gap-3 px-7 pb-5 pt-4 font-pixel text-[24px] leading-none text-primary-foreground">
				{icon ? <span className={`${icon} size-6`} /> : null}
				{children}
			</Block>
		</a>
	);
}

export function Note({ title, children }: { title: string; children: string }) {
	return (
		<div>
			<h3 className="font-pixel text-[24px] leading-[1.3] text-gold" style={inkText}>
				{title}
			</h3>
			<p className="mt-2 text-[16px] leading-[1.65] text-surface-foreground">{children}</p>
		</div>
	);
}
