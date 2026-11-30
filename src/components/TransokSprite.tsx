/* transok 的兔子，取自项目图标里的那块形状，但没有图标底板：
   paper 的身体、ink 的眼睛、muted 的脚、blue-deep 的鼻子，硬影让它站在墙上。 */
export function TransokSprite({ width = 140, label = "transok 的兔子" }: { width?: number; label?: string }) {
	return (
		<svg
			width={width}
			height={(width * 585) / 751}
			viewBox="0 0 751 585"
			role="img"
			aria-label={label}
		>
			<rect x="351.496" y="0" width="93.5938" height="388.934" fill="var(--color-primary)" />
			<rect x="511.646" y="0" width="93.5938" height="388.934" fill="var(--color-primary)" />
			<rect x="351.496" y="112.313" width="305.74" height="378.535" fill="var(--color-primary)" />
			<rect x="511.646" y="334.858" width="145.59" height="249.583" fill="var(--color-primary)" />
			<rect x="93.5928" y="334.858" width="112.313" height="249.583" fill="var(--color-primary)" />
			<rect x="93.5928" y="334.858" width="563.643" height="155.99" fill="var(--color-primary)" />
			<rect y="241.264" width="93.5938" height="93.5938" fill="var(--color-primary)" />
			<rect y="334.858" width="93.5938" height="93.5938" fill="var(--color-primary)" />
			<rect x="657.236" y="241.264" width="93.5938" height="93.5938" fill="var(--color-muted)" />
			<rect x="205.906" y="490.848" width="93.5938" height="93.5938" fill="var(--color-muted)" />
			<rect x="418.053" y="490.848" width="93.5938" height="93.5938" fill="var(--color-muted)" />
			<rect x="657.236" y="334.858" width="93.5938" height="54.0764" fill="var(--color-blue-deep)" />
			<rect x="551.163" y="195.507" width="54.0764" height="93.5938" fill="var(--color-ink)" />
		</svg>
	);
}
