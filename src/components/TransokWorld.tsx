/* transok: a two-player level. Each computer stands on its own ledge, the
   6-digit code is the bridge between them, and the dog carries the file
   across it, high above a sea of clouds. The cloud overhead is struck out — nothing goes through it. */
import type React from "react";
import { useEffect, useRef } from "react";
import { Block, BrickField, GoldButton, PixelCloud, inkText, spriteInk, useStageWidth } from "./Pixel";
import { PixelComputer, SkyStar } from "./PixelSprites";
import { TransokSprite } from "./TransokSprite";
import { useT } from "./i18n";

const code = ["4", "8", "2", "0", "5", "7"];

const specs = [
	{ label: ["安装包", "Package"] as const, value: ["极小", "Tiny"] as const, note: ["单个二进制，无运行时", "One binary, no runtime"] as const },
	{ label: ["启动", "Startup"] as const, value: ["毫秒级", "Instant"] as const, note: ["双击即开，不等加载", "Opens in milliseconds"] as const },
	{ label: ["内存", "Memory"] as const, value: ["低占用", "Light"] as const, note: ["常驻后台也不吃资源", "Barely there in the background"] as const },
	{ label: ["接收方", "Receiver"] as const, value: ["免下载", "No install"] as const, note: ["不用装任何客户端", "No client to download"] as const },
];

const titleShadow = {
	textShadow: "6px 6px 0 var(--color-gold-deep), 12px 12px 0 var(--color-ink)",
};

function Player({ tag, label }: { tag: string; label: string }) {
	return (
		<div className="mb-5 flex items-center justify-center gap-3">
			<Block tone="gold" className="px-3 pb-3 pt-2 font-game text-[16px] leading-none text-primary-foreground">
				{tag}
			</Block>
			<span className="font-pixel text-[24px] leading-none text-primary" style={inkText}>
				{label}
			</span>
		</div>
	);
}

/* A brick pillar with a gold cap: the same bond as the Vetta level, so the two
   machines stand on built ground rather than on flat slabs. */
function Ledge({ id }: { id: string }) {
	return (
		<div className="mt-2 w-full" style={{ boxShadow: "0 0 0 4px var(--color-ink), 8px 8px 0 4px var(--color-ink)" }}>
			<Block tone="gold" className="flex h-[32px] w-full items-center justify-around px-6">
				{[0, 1, 2, 3, 4].map((i) => (
					<span key={i} className="size-[8px] bg-gold-deep" />
				))}
			</Block>
			<div className="relative mt-[4px] h-[164px] w-full overflow-hidden bg-mortar">
				<BrickField id={id} />
				<div className="absolute inset-x-0 bottom-0 h-[24px] bg-ink/40" />
			</div>
		</div>
	);
}

/* Above the clouds. When the level scrolls into view the code bricks drop in
   one by one to build the bridge, then the dog runs over from player one's
   ledge with the file on its head and settles in the middle: a small bob,
   a blink, a look back now and then, and the odd file toss. */
const SKY_CSS = `
@keyframes cloud-drift { from { transform: none; } to { transform: translateX(-256px); } }
@keyframes cloud-far { from { transform: none; } to { transform: translateX(var(--far)); } }
@keyframes brick-drop {
	0% { transform: translateY(-220px); opacity: 0; }
	1% { opacity: 1; }
	60% { transform: none; }
	75% { transform: translateY(-14px); }
	90%, 100% { transform: none; opacity: 1; }
}
@keyframes dog-run { from { transform: translateX(-560px); } to { transform: none; } }
@keyframes dog-bob { from { transform: none; } to { transform: translateY(-12px); } }
@keyframes dog-land {
	0%, 100% { transform: none; }
	35% { transform: translateY(-40px); }
	70% { transform: scale(1.1, 0.88); }
}
@keyframes dog-idle { 0%, 100% { transform: none; } 50% { transform: translateY(-5px); } }
@keyframes dog-look { 0%, 60%, 74%, 100% { transform: none; } 62%, 72% { transform: scaleX(-1); } }
@keyframes dog-blink { 0%, 92%, 100% { opacity: 0; } 94%, 97% { opacity: 1; } }
@keyframes file-toss {
	0%, 78%, 100% { transform: none; }
	84% { transform: translateY(-72px) rotate(-12deg); }
	90% { transform: translateY(-72px) rotate(12deg); }
	96% { transform: none; }
}
.cloud-drift { animation: cloud-drift var(--dur) linear infinite; }
.cloud-far { animation: cloud-far var(--dur) steps(40, end) infinite alternate; }
.sky-scene.armed .code-brick { opacity: 0; }
.sky-scene.armed .dog-run { opacity: 0; }
.sky-scene.is-in .code-brick { animation: brick-drop 520ms steps(8, end) var(--d) both; }
.sky-scene.is-in .dog-run { opacity: 1; animation: dog-run 1500ms cubic-bezier(0.3, 0.7, 0.4, 1) 900ms both; }
.sky-scene.is-in .dog-bob { animation: dog-bob 150ms ease-in-out 900ms 10 alternate; }
.sky-scene.is-in .dog-land { animation: dog-land 520ms steps(6, end) 2400ms both; }
.sky-scene.is-in .dog-idle { animation: dog-idle 1200ms steps(2, end) 2950ms infinite; }
.sky-scene.is-in .dog-look { animation: dog-look 7000ms steps(1, end) 4200ms infinite; }
.sky-scene.is-in .dog-blink { animation: dog-blink 3400ms steps(1, end) 3200ms infinite; }
.sky-scene.is-in .file-toss { animation: file-toss 5200ms steps(14, end) 5600ms infinite; }
.dog-blink { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
	.cloud-drift, .cloud-far, .sky-scene * { animation: none !important; }
	.sky-scene.armed .code-brick, .sky-scene.armed .dog-run { opacity: 1; }
}
`;

/* Pixel grain for the cloud body: scattered light and shaded 4px cells. */
const GRAIN = Array.from({ length: 30 }, (_, i) => {
	const r = (a: number) => {
		const x = Math.sin(i * 127.1 + a * 311.7) * 43758.5453;
		return x - Math.floor(x);
	};
	return { x: Math.floor(r(1) * 30) * 4, y: Math.floor(r(2) * 24) * 4, w: r(3) > 0.6 ? 8 : 4, hi: r(4) > 0.5 };
});

function CloudGrain({ id }: { id: string }) {
	return (
		<pattern id={id} width="128" height="96" patternUnits="userSpaceOnUse">
			<rect width="128" height="96" fill="var(--color-cloud)" />
			{GRAIN.map((g, i) => (
				<rect key={i} x={g.x} y={g.y} width={g.w} height="4" fill={g.hi ? "var(--color-cloud-hi)" : "var(--color-cloud-lo)"} />
			))}
		</pattern>
	);
}

/* One 256px stretch of cloud tops, tiled and drifting. */
function CloudSea({
	id,
	fill,
	shade,
	top,
	dur,
	grain = false,
}: {
	id: string;
	fill: string;
	shade: string;
	top: number;
	dur: number;
	grain?: boolean;
}) {
	return (
		<div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top }} aria-hidden="true">
			<svg
				className="cloud-drift block h-full"
				style={{ width: "calc(100% + 256px)", "--dur": `${dur}ms` } as React.CSSProperties}
				shapeRendering="crispEdges"
			>
				<defs>
					<pattern id={id} width="256" height="64" patternUnits="userSpaceOnUse">
						<path
							fill={fill}
							d="M0 32h16v-8h16v-8h32v8h16v8h24v-16h16v-8h40v8h16v16h24v-8h32v8h24v32H0z"
						/>
						<path fill={shade} d="M16 24h16v8h-16zM64 16h16v8h-16zM120 8h16v8h-16zM176 16h16v8h-16zM216 24h16v8h-16z" />
					</pattern>
					{grain ? <CloudGrain id={`${id}-grain`} /> : null}
				</defs>
				<rect width="100%" height="64" fill={`url(#${id})`} />
				<rect y="64" width="100%" height="100%" fill={grain ? `url(#${id}-grain)` : fill} />
			</svg>
		</div>
	);
}

function FarCloud({ left, top, width, dur, far }: { left: string; top: number; width: number; dur: number; far: number }) {
	return (
		<div
			className="cloud-far pointer-events-none absolute max-md:hidden"
			style={{ left, top, "--dur": `${dur}ms`, "--far": `${far}px` } as React.CSSProperties}
			aria-hidden="true"
		>
			<PixelCloud width={width} fill="var(--color-wall-hi)" />
		</div>
	);
}

const steps = [
	{ tag: ["1P", "1P"] as const, title: ["开一个房间", "Open a room"] as const, body: ["选好文件或文件夹，房间就在本机建起来，不起服务器，不注册账号。", "Pick files or a folder and the room opens on this machine. No server, no account."] as const },
	{ tag: ["6 位码", "6-digit code"] as const, title: ["输码，搭起桥", "Enter code, build the bridge"] as const, body: ["同一个 Wi-Fi 下自动发现，也可以扫二维码或手输连接码接上。", "Found automatically on the same Wi-Fi, or scan the QR code or type the code."] as const },
	{ tag: ["2P", "2P"] as const, title: ["不装客户端，直接收", "No client, just receive"] as const, body: ["接收方不用下载任何客户端，接上就能收；点对点传输，断点可以续。", "The receiver installs nothing: connect and receive. Peer-to-peer, with resume."] as const },
];

function FileSheet() {
	return (
		<Block tone="paper" className="flex h-[68px] w-[58px] flex-col justify-center gap-2 px-3">
			<span className="h-1 w-full bg-accent" />
			<span className="h-1 w-full bg-accent" />
			<span className="h-1 w-1/2 bg-accent" />
		</Block>
	);
}

export function TransokWorld() {
	const t = useT();
	const sceneRef = useRef<HTMLDivElement>(null);
	/* the level is drawn at a design width and scaled to fit; phones get a
	   tighter version so the two machines and the bridge stay in frame */
	const fit = useStageWidth();
	const compact = fit.w < 768;
	const inner = Math.max(fit.w, compact ? 980 : 1400);
	const scale = fit.w / inner;
	const ledgeW = compact ? 260 : 340;
	const ledgeGap = compact ? 232 : 333;
	const pcW = compact ? 180 : 232;
	useEffect(() => {
		const el = sceneRef.current;
		if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		el.classList.add("armed");
		const io = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					el.classList.add("is-in");
					io.disconnect();
				}
			},
			{ threshold: 0.45 },
		);
		io.observe(el);
		return () => io.disconnect();
	}, []);

	return (
		<section
			id="transok"
			className="relative w-full overflow-hidden pt-[80px] md:pt-[120px]"
			style={{
				background:
					"linear-gradient(to bottom, var(--color-surface) 0 22%, var(--color-surface-raised) 22% 46%, var(--color-wall-lo) 46% 64%, var(--color-wall) 64%)",
			}}
		>
			<style>{SKY_CSS}</style>
			<SkyStar left={120} top={140} />
			<SkyStar left={1180} top={90} />
			<SkyStar left={900} top={60} />
			<FarCloud left="6%" top={360} width={168} dur={26000} far={60} />
			<FarCloud left="78%" top={250} width={120} dur={32000} far={-48} />
			<FarCloud left="64%" top={980} width={200} dur={28000} far={72} />
			<FarCloud left="12%" top={1060} width={144} dur={34000} far={-56} />

			{/* the title card */}
			<div className="relative z-10 px-5 text-center md:px-12">
				<h2>
					<span className="block font-game text-[40px] leading-none text-primary sm:text-[64px] lg:text-[112px]" style={titleShadow}>
						TRANSOK
					</span>
					<span
						className="mt-6 block font-pixel text-[28px] leading-[1.25] text-gold sm:text-[40px] lg:mt-10 lg:text-[56px]"
						style={{ textShadow: "5px 5px 0 var(--color-ink)" }}
					>
						{t("两台电脑，直接对话", "Two computers, talking directly")}
					</span>
				</h2>
				<p className="mx-auto mt-8 max-w-[720px] text-[15px] leading-[1.7] md:text-[17px]">
					{t(
						"同一个房间传一个 800MB 的安装包，不该绕一圈云盘。transok 让两台机器点对点收发，纯 Golang 编写，接收方什么都不用装。",
						"An 800MB installer across the same room shouldn't detour through the cloud. transok sends it peer-to-peer, written in pure Go, and the receiver installs nothing.",
					)}
				</p>
			</div>

			{/* the stat screen: hard numbers before the level starts */}
			<dl className="relative z-10 mx-auto mt-10 grid max-w-[1200px] grid-cols-2 gap-5 px-5 md:mt-14 md:grid-cols-4 md:gap-8 md:px-12">
				{specs.map((spec) => (
					<Block key={t(...spec.label)} tone="night" className="flex flex-col items-center px-4 pb-7 pt-6 text-center">
						<dt className="font-pixel text-[18px] leading-none text-primary md:text-[22px]">{t(...spec.label)}</dt>
						<dd className="mt-4 font-pixel text-[30px] leading-none text-gold md:mt-5 md:text-[48px]" style={{ textShadow: "4px 4px 0 var(--color-ink)" }}>
							{t(...spec.value)}
						</dd>
						<dd className="mt-3 text-[13px] leading-[1.5] text-muted md:mt-4 md:text-[15px]">{t(...spec.note)}</dd>
					</Block>
				))}
			</dl>

			{/* the level: two ledges, a bridge of code, a rabbit carrying the file */}
			<div ref={fit.ref} className="relative mt-16 overflow-hidden" style={{ height: 600 * scale }}>
			<div
				ref={sceneRef}
				className="sky-scene absolute left-0 top-0 h-[600px] overflow-hidden"
				style={{ width: inner, transform: `scale(${scale})`, transformOrigin: "0 0" }}
			>
				{/* the cloud sea the pillars rise out of: a far layer and a near one */}
				<CloudSea id="sea-far" fill="var(--color-blue-light)" shade="var(--color-foam)" top={430} dur={22000} />
				<div className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center">
					<div className="relative">
						<PixelCloud width={220} />
						<span className="icon-[lucide--x] absolute left-[78px] top-[12px] size-[64px] text-danger" />
					</div>
					<p className="mt-2 font-pixel text-[24px] text-muted">{t("不绕云盘", "No cloud detour")}</p>
				</div>

				{/* left ledge: player one opens the room */}
				<div className="absolute bottom-0 flex flex-col items-center" style={{ width: ledgeW, right: `calc(50% + ${ledgeGap}px)` }}>
					<Player tag="1P" label={t("开房间", "Host")} />
					<PixelComputer width={pcW} label={t("发送端电脑", "Sending computer")} />
					<Ledge id="ledge-left" />
				</div>

				{/* right ledge: player two receives */}
				<div className="absolute bottom-0 flex flex-col items-center" style={{ width: ledgeW, left: `calc(50% + ${ledgeGap}px)` }}>
					<Player tag="2P" label={t("免安装接收", "Receive, no install")} />
					<PixelComputer width={pcW} label={t("接收端电脑", "Receiving computer")} />
					<Ledge id="ledge-right" />
				</div>

				{/* the bridge is the connection code */}
				<ol
					className="absolute left-1/2 flex -translate-x-1/2"
					style={{ bottom: compact ? 140 : 128, gap: compact ? 10 : 18 }}
					aria-label={t("示例连接码 482057", "Example code 482057")}
				>
					{code.map((digit, i) => (
						<li key={i} className="code-brick" style={{ "--d": `${i * 110}ms` } as React.CSSProperties}>
							<Block
								tone="gold"
								className="flex items-center justify-center font-game text-primary-foreground"
								style={{ width: compact ? 68 : 96, height: compact ? 60 : 72, fontSize: compact ? 26 : 32 }}
							>
								{digit}
							</Block>
						</li>
					))}
				</ol>
				<CloudSea id="sea-near" fill="var(--color-cloud)" shade="var(--color-cloud-lo)" top={500} dur={14000} grain />
				<p className="absolute bottom-[40px] left-1/2 z-10 -translate-x-1/2 font-pixel text-[24px] text-primary-foreground">
					{t("6 位码，就是这座桥", "The 6-digit code is the bridge")}
				</p>

				{/* the dog runs over from 1P with the file on its head, then idles */}
				<div className="absolute bottom-[200px] left-1/2 -translate-x-1/2">
					<div className="dog-run">
						<div className="dog-bob">
							<div className="dog-land" style={{ transformOrigin: "50% 100%" }}>
								<div className="dog-idle flex flex-col items-center">
									<div className="file-toss">
										<FileSheet />
									</div>
									<div className="dog-look relative mt-3" style={spriteInk}>
										<TransokSprite width={150} label={t("transok 的小狗", "transok dog")} />
										<svg
											className="dog-blink absolute inset-0"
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
				</div>
			</div>
			</div>

			{/* inside the cloud: the three steps as cards resting on the cloud body */}
			<div className="relative -mt-[6px] overflow-hidden pb-[80px] pt-[40px] md:pb-[104px] md:pt-[30px]">
				<svg
					className="cloud-drift pointer-events-none absolute inset-y-0 left-0 h-full"
					style={{ width: "calc(100% + 256px)", "--dur": "14000ms" } as React.CSSProperties}
					aria-hidden="true"
				>
					<defs>
						<CloudGrain id="cloud-body-grain" />
					</defs>
					<rect width="100%" height="100%" fill="url(#cloud-body-grain)" />
				</svg>
				<ol className="relative mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 md:grid-cols-3 md:px-12">
					{steps.map((step) => (
						<li key={t(...step.tag)}>
							<Block tone="night" className="relative h-full px-7 pb-8 pt-12">
								<Block
									tone="gold"
									className="absolute -top-[22px] left-7 px-4 pb-3 pt-2 font-pixel text-[22px] leading-none text-primary-foreground"
								>
									{t(...step.tag)}
								</Block>
								<h3 className="font-pixel text-[28px] leading-[1.3] text-gold" style={inkText}>
									{t(...step.title)}
								</h3>
								<p className="mt-3 text-[16px] leading-[1.7] text-surface-foreground">{t(...step.body)}</p>
							</Block>
						</li>
					))}
				</ol>
				<div className="relative mt-14 flex justify-center">
					<GoldButton href="https://github.com/bent2685/transok">{t("看 transok 仓库", "View transok repo")}</GoldButton>
				</div>
			</div>
		</section>
	);
}
