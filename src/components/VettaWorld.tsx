/* open-vetta: a title card, then a character screen. The blob is the model;
   the Harness is its loadout — three rows of equipment slots it carries. */
import { Block, GoldButton, Note, TextLink, inkText } from "./Pixel";
import { GoldFloor } from "./PixelSprites";
import { Bubbles, DiverBlob, Glints, WATER_CSS } from "./Water";
import { CoinSprite, StarSprite } from "./PixelSprites";
import { useT } from "./i18n";

const loadout = [
	{ title: ["全域触达", "Reach"], items: [["桌面端", "Desktop"], ["CLI", "CLI"], ["IM 网关", "IM gateway"], ["Webhook", "Webhook"]], tone: "blue" },
	{ title: ["无限扩展", "Extend"], items: [["插件系统", "Plugins"], ["主题", "Themes"], ["能力市场", "Marketplace"], ["SDK / RPC", "SDK / RPC"]], tone: "blue" },
	{ title: ["硬核生产力", "Produce"], items: [["知识库", "Knowledge"], ["批量任务", "Batch jobs"], ["定时自动化", "Schedules"], ["专业级产物", "Pro output"]], tone: "gold" },
] as const;

const crafts = [
	{
		title: ["编程：可组合的 Agent Runtime", "Code: a composable Agent Runtime"] as const,
		body: ["分层 Runtime，一条 Agent Loop 贯穿 Desktop、CLI 与 IM。", "Layered runtime, one Agent Loop across Desktop, CLI and IM."] as const,
		tags: ["Agent Loop", "Sub-Agent", "Context Compaction"],
	},
	{
		title: ["设计：设计稿即代码", "Design: the mockup is the code"] as const,
		body: ["设计稿即 React 工程，Token 驱动，定稿即交付。", "Mockups are React projects, token-driven, shipped as-is."] as const,
		tags: ["Design-to-Code", "Design Token", "Frame = Route"],
	},
];

const titleShadow = {
	textShadow: "6px 6px 0 var(--color-accent), 12px 12px 0 var(--color-ink)",
};

export function VettaWorld() {
	const t = useT();
	return (
		<section
			id="vetta"
			className="relative w-full overflow-hidden"
			style={{
				background:
					"linear-gradient(to bottom, var(--color-sea) 0 34%, var(--color-sea-deep) 34% 70%, var(--color-sea-abyss) 70%)",
			}}
		>
			<style>{WATER_CSS}</style>
			<Glints count={8} seed={21} />
			<Bubbles count={26} rise={900} seed={4} />
			<div className="px-5 pb-[80px] pt-[80px] md:px-12 md:pb-[104px] md:pt-[120px]">
			<div className="relative mx-auto max-w-[1344px]">
				{/* the title card */}
				<div className="flex flex-col items-center text-center">
					<div className="flex items-center gap-4">
						<StarSprite size={21} />
						<StarSprite size={21} />
						<StarSprite size={21} />
					</div>
					<h2 className="mt-8">
						<span className="block font-game text-[30px] leading-none text-primary sm:text-[56px] lg:text-[112px]" style={titleShadow}>
							OPEN VETTA
						</span>
						<span
							className="mt-6 block font-pixel text-[28px] leading-[1.25] text-gold sm:text-[40px] lg:mt-10 lg:text-[56px]"
							style={{ textShadow: "5px 5px 0 var(--color-ink)" }}
						>
							{t("硬核开源 Harness 平台", "Hardcore open-source Harness")}
						</span>
					</h2>
				</div>

				{/* the character screen: the model on the left, its loadout on the right */}
				<div className="mt-14 grid grid-cols-1 items-end gap-10 lg:mt-24 lg:grid-cols-[440px_1fr] lg:gap-16">
					<div className="flex flex-col items-center">
						<Block tone="paper" className="relative w-full max-w-[400px] px-7 pb-6 pt-5">
							<p className="font-pixel text-[20px] leading-[1.45] text-primary-foreground md:text-[26px]">
								{t("模型负责思考，", "The model thinks,")}
								<br />
								{t("Harness 负责把事干成。", "the Harness gets it done.")}
							</p>
							<span className="absolute -bottom-[20px] left-[180px] size-[16px] bg-primary shadow-[0_0_0_4px_var(--color-ink)]" />
							<span className="absolute -bottom-[40px] left-[200px] size-[10px] bg-primary shadow-[0_0_0_4px_var(--color-ink)]" />
						</Block>
						<div className="mt-16 flex items-end gap-6">
							<CoinSprite size={28} className="mb-24" />
							<div className="dive-target">
								<DiverBlob width={240} />
							</div>
							<CoinSprite size={28} className="mb-32" />
						</div>
						<Block
							tone="gold"
							className="mt-2 flex h-[72px] w-[240px] md:h-[88px] md:w-[300px] items-center justify-center font-game text-[24px] text-primary-foreground"
						>
							MODEL
						</Block>
					</div>

					<Block tone="night" className="px-5 pb-8 pt-7 md:px-10 md:pb-10 md:pt-8">
						<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
							<h3 className="font-pixel text-[28px] leading-none text-primary md:text-[36px]" style={inkText}>
								{t("Harness 装备栏", "Harness loadout")}
							</h3>
							<p className="text-[16px] text-muted">{t("整套客户端开源，任你定制、扩展、接管", "Fully open client: customize, extend, take over")}</p>
						</div>
						<div className="mt-9 grid gap-6">
							{loadout.map((row) => (
								<div key={row.title[1]} className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[200px_1fr] sm:gap-0">
									<p className="font-pixel text-[24px] leading-none text-gold md:text-[30px]" style={inkText}>
										{t(...row.title)}
									</p>
									<ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:gap-5">
										{row.items.map((item) => (
											<li key={item[1]}>
												<Block
													tone={row.tone}
													className={`flex h-[64px] items-center justify-center px-1 text-center font-pixel text-[18px] md:h-[84px] md:text-[22px] leading-none ${
														row.tone === "gold" ? "text-primary-foreground" : "text-primary"
													}`}
												>
													{t(...item)}
												</Block>
											</li>
										))}
									</ul>
								</div>
							))}
						</div>
					</Block>
				</div>

				<div className="mt-12 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-2 lg:gap-10">
					{crafts.map((craft) => (
						<Block key={craft.title[1]} tone="night" className="px-5 pb-8 pt-7 md:px-10 md:pb-10 md:pt-8">
							<h3 className="font-pixel text-[26px] leading-[1.3] text-gold md:text-[36px]" style={inkText}>
								{t(...craft.title)}
							</h3>
							<p className="mt-4 xl:whitespace-nowrap text-[15px] leading-[1.7] md:text-[17px]">{t(...craft.body)}</p>
							<ul className="mt-7 flex flex-wrap gap-5">
								{craft.tags.map((tag) => (
									<li key={tag}>
										<Block tone="blue" className="px-4 pb-3 pt-2 font-pixel text-[20px] leading-none text-primary">
											{tag}
										</Block>
									</li>
								))}
							</ul>
						</Block>
					))}
				</div>

				<div className="mt-12 grid grid-cols-1 gap-8 md:mt-14 md:grid-cols-3 md:gap-16">
					<Note title={t("插件深度改造", "Plugins go deep")}>
						{t("插件可以扩展界面、文件、消息和工具，还能组成自己的能力市场分发给团队。", "Plugins extend the UI, files, messages and tools, and bundle into your own marketplace for the team.")}
					</Note>
					<Note title={t("一次跑通，批量开火", "Run once, fire in batches")}>
						{t("验证过的任务可以套到一批目录上执行，或排进定时自动化，让经验变成产能。", "Run a proven task across a batch of folders or on a schedule, and experience becomes output.")}
					</Note>
					<Note title={t("社区共同锻造", "Forged with the community")}>
						{t("open-vetta 以 Apache-2.0 授权开放，欢迎提 Issue 和 PR。", "open-vetta is Apache-2.0 licensed. Issues and PRs welcome.")}
					</Note>
				</div>

				<div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
					<GoldButton href="https://www.openvetta.com/download">{t("下载 Open Vetta", "Download Open Vetta")}</GoldButton>
					<TextLink href="https://github.com/openvetta/open-vetta">{t("看仓库", "Repo")}</TextLink>
					<TextLink href="https://www.openvetta.com">{t("官网", "Website")}</TextLink>
					<TextLink href="https://docs.openvetta.com">{t("文档", "Docs")}</TextLink>
				</div>
			</div>
			</div>
			<GoldFloor />
		</section>
	);
}
