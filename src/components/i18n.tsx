/* Two languages. The first visit follows the browser: any Chinese locale gets
   Chinese, everything else English. A choice made with the switch is kept. */
import { useSyncExternalStore } from "react";

export type Lang = "zh" | "en";

const KEY = "bent2685-lang";

function detect(): Lang {
	try {
		const saved = window.localStorage.getItem(KEY);
		if (saved === "zh" || saved === "en") return saved;
	} catch {
		/* storage blocked: fall through to the browser language */
	}
	const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
	return (langs[0] ?? "").toLowerCase().startsWith("zh") ? "zh" : "en";
}

let current: Lang = typeof window === "undefined" ? "zh" : detect();
const listeners = new Set<() => void>();

function apply() {
	if (typeof document !== "undefined") document.documentElement.lang = current === "zh" ? "zh-CN" : "en";
}
apply();

export function getLang() {
	return current;
}

export function setLang(next: Lang) {
	if (next === current) return;
	current = next;
	try {
		window.localStorage.setItem(KEY, next);
	} catch {
		/* ignore */
	}
	apply();
	listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

export function useLang() {
	return useSyncExternalStore(subscribe, getLang, () => "zh" as Lang);
}

/* t("中文", "English") — picks the string for the current language. */
export function useT() {
	const lang = useLang();
	return (...pair: readonly string[]): string => (lang === "zh" ? pair[0] : pair[1]);
}

/* Read-only pick for code outside render (animation loops). */
export function pick(...pair: readonly string[]): string {
	return current === "zh" ? pair[0] : pair[1];
}

/* The pixel switch in the nav: two keys, the active one lit gold. */
export function LangSwitch() {
	const lang = useLang();
	const key = (value: Lang, label: string) => (
		<button
			type="button"
			onClick={() => setLang(value)}
			aria-pressed={lang === value}
			className={`px-2.5 py-2.5 text-[13px] leading-none ${value === "zh" ? "font-pixel text-[16px]" : "font-game"} ${
				lang === value ? "bg-gold text-primary-foreground" : "text-primary hover:text-gold"
			}`}
		>
			{label}
		</button>
	);
	return (
		<div
			role="group"
			aria-label="Language / 语言"
			className="flex items-center bg-surface"
			style={{ boxShadow: "0 0 0 3px var(--color-ink), 4px 4px 0 3px var(--color-ink)" }}
		>
			{key("zh", "中")}
			{key("en", "EN")}
		</div>
	);
}
