/* Every piece below is drawn in whole cells of a small pixel grid, with an ink
   outline and the three sprite blues. Nothing here is a smooth shape. */

export function PixelComputer({ width = 270, label = "一台跑在局域网里的机器" }: { width?: number; label?: string }) {
	return (
		<svg
			width={width}
			height={(width * 24) / 30}
			viewBox="0 0 30 24"
			shapeRendering="crispEdges"
			role="img"
			aria-label={label}
		>
			{/* body */}
			<rect x="2" y="2" width="26" height="18" fill="var(--color-ink)" />
			<rect x="3" y="3" width="24" height="16" fill="var(--color-accent)" />
			<rect x="3" y="3" width="24" height="2" fill="var(--color-blue-light)" />
			<rect x="3" y="17" width="24" height="2" fill="var(--color-blue-deep)" />
			<rect x="3" y="5" width="2" height="12" fill="var(--color-blue-light)" />
			<rect x="25" y="5" width="2" height="12" fill="var(--color-blue-deep)" />
			{/* screen */}
			<rect x="7" y="5" width="16" height="11" fill="var(--color-ink)" />
			<rect x="9" y="8" width="1" height="1" fill="var(--color-gold)" />
			<rect x="10" y="9" width="1" height="1" fill="var(--color-gold)" />
			<rect x="9" y="10" width="1" height="1" fill="var(--color-gold)" />
			<rect x="12" y="8" width="3" height="2" fill="var(--color-gold)" />
			<rect x="9" y="13" width="6" height="1" fill="var(--color-gold-deep)" />
			<rect x="9" y="15" width="10" height="1" fill="var(--color-gold-deep)" />
			{/* chin */}
			<rect x="8" y="17" width="2" height="1" fill="var(--color-gold)" />
			<rect x="11" y="17" width="2" height="1" fill="var(--color-blue-light)" />
			{/* stand */}
			<rect x="12" y="20" width="6" height="1" fill="var(--color-ink)" />
			<rect x="13" y="21" width="4" height="1" fill="var(--color-accent)" />
			<rect x="8" y="22" width="14" height="2" fill="var(--color-ink)" />
			<rect x="9" y="22" width="12" height="1" fill="var(--color-accent)" />
		</svg>
	);
}

export function CoinSprite({ size = 40, className }: { size?: number; className?: string }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 8 8"
			shapeRendering="crispEdges"
			className={className}
			aria-hidden="true"
		>
			<path
				fill="var(--color-ink)"
				d="M2 0h4v1h-4zM1 1h1v1h-1zM6 1h1v1h-1zM0 2h1v1h-1zM7 2h1v1h-1zM0 3h1v1h-1zM7 3h1v1h-1zM0 4h1v1h-1zM7 4h1v1h-1zM0 5h1v1h-1zM7 5h1v1h-1zM1 6h1v1h-1zM6 6h1v1h-1zM2 7h4v1h-4z"
			/>
			<path
				fill="var(--color-gold)"
				d="M2 1h4v1h-4zM1 2h2v1h-2zM4 2h2v1h-2zM1 3h2v1h-2zM4 3h2v1h-2zM1 4h2v1h-2zM4 4h2v1h-2zM1 5h5v1h-5z"
			/>
			<path fill="var(--color-primary)" d="M3 2h1v1h-1zM3 3h1v1h-1zM3 4h1v1h-1z" />
			<path fill="var(--color-gold-deep)" d="M6 2h1v1h-1zM6 3h1v1h-1zM6 4h1v1h-1zM6 5h1v1h-1zM2 6h4v1h-4z" />
		</svg>
	);
}

export function HeartSprite({ size = 21 }: { size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
			<path
				fill="var(--color-ink)"
				d="M1 0h2v1h-2zM4 0h2v1h-2zM0 1h1v1h-1zM3 1h1v1h-1zM6 1h1v1h-1zM0 2h1v1h-1zM6 2h1v1h-1zM0 3h1v1h-1zM6 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM2 5h1v1h-1zM4 5h1v1h-1zM3 6h1v1h-1z"
			/>
			<path
				fill="var(--color-danger)"
				d="M1 1h2v1h-2zM4 1h2v1h-2zM1 2h1v1h-1zM3 2h3v1h-3zM1 3h5v1h-5zM2 4h3v1h-3zM3 5h1v1h-1z"
			/>
			<path fill="var(--color-primary)" d="M2 2h1v1h-1z" />
		</svg>
	);
}

export function StarSprite({ size = 14 }: { size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
			<path
				fill="var(--color-ink)"
				d="M3 0h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM0 2h3v1h-3zM4 2h3v1h-3zM0 3h1v1h-1zM6 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM0 5h1v1h-1zM2 5h1v1h-1zM4 5h1v1h-1zM6 5h1v1h-1zM0 6h2v1h-2zM5 6h2v1h-2z"
			/>
			<path
				fill="var(--color-gold)"
				d="M3 1h1v1h-1zM3 2h1v1h-1zM1 3h5v1h-5zM2 4h3v1h-3zM1 5h1v1h-1zM5 5h1v1h-1z"
			/>
		</svg>
	);
}

export function SkyStar({ left, top }: { left: number; top: number }) {
	return (
		<i
			aria-hidden="true"
			style={{
				position: "absolute",
				left: `${left}px`,
				top: `${top}px`,
				width: "4px",
				height: "4px",
				background: "var(--color-star)",
				pointerEvents: "none",
			}}
		/>
	);
}

/* A 64x32 brick bond on mortar, each brick with a 4px lit top and shaded
   bottom, then twelve columns of Bayer dither squares that fade the wall into
   the night sky with no hard edge. */
export function BrickWallWithDither({ height = 852, width = 612 }: { height?: number; width?: number }) {
	const solid = width - 144;
	return (
		<svg
			width={width}
			height={height}
			shapeRendering="crispEdges"
			aria-hidden="true"
			className="pointer-events-none select-none"
		>
			<defs>
				<pattern id="bw-wall" width="64" height="64" patternUnits="userSpaceOnUse">
					<rect width="64" height="64" fill="var(--color-mortar)" />
					<rect x="0" y="4" width="60" height="28" fill="var(--color-wall)" />
					<rect x="0" y="4" width="60" height="4" fill="var(--color-wall-hi)" />
					<rect x="0" y="28" width="60" height="4" fill="var(--color-wall-lo)" />
					<rect x="0" y="36" width="28" height="28" fill="var(--color-wall)" />
					<rect x="0" y="36" width="28" height="4" fill="var(--color-wall-hi)" />
					<rect x="0" y="60" width="28" height="4" fill="var(--color-wall-lo)" />
					<rect x="32" y="36" width="32" height="28" fill="var(--color-wall)" />
					<rect x="32" y="36" width="32" height="4" fill="var(--color-wall-hi)" />
					<rect x="32" y="60" width="32" height="4" fill="var(--color-wall-lo)" />
					<rect x="12" y="16" width="4" height="4" fill="var(--color-wall-lo)" />
					<rect x="44" y="12" width="4" height="4" fill="var(--color-wall-hi)" />
					<rect x="48" y="48" width="4" height="4" fill="var(--color-wall-lo)" />
					<rect x="8" y="44" width="4" height="4" fill="var(--color-wall-hi)" />
				</pattern>
				<pattern id="bw-d15" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM36 0h12v12h-12zM0 12h12v12h-12zM12 12h12v12h-12zM24 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM12 24h12v12h-12zM24 24h12v12h-12zM36 24h12v12h-12zM12 36h12v12h-12zM24 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d14" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM36 0h12v12h-12zM0 12h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM12 24h12v12h-12zM24 24h12v12h-12zM36 24h12v12h-12zM12 36h12v12h-12zM24 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d13" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM36 0h12v12h-12zM0 12h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM12 24h12v12h-12zM24 24h12v12h-12zM36 24h12v12h-12zM12 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d11" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM36 0h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12zM36 24h12v12h-12zM12 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d10" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12zM36 24h12v12h-12zM12 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d9" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM12 0h12v12h-12zM24 0h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12zM12 36h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d7" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM24 0h12v12h-12zM12 12h12v12h-12zM36 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d6" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM24 0h12v12h-12zM12 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12zM36 36h12v12h-12z" />
				</pattern>
				<pattern id="bw-d5" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM24 0h12v12h-12zM12 12h12v12h-12zM0 24h12v12h-12zM24 24h12v12h-12z" />
				</pattern>
				<pattern id="bw-d3" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM24 0h12v12h-12zM24 24h12v12h-12z" />
				</pattern>
				<pattern id="bw-d2" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12zM24 24h12v12h-12z" />
				</pattern>
				<pattern id="bw-d1" width="48" height="48" patternUnits="userSpaceOnUse">
					<path fill="var(--color-wall)" d="M0 0h12v12h-12z" />
				</pattern>
			</defs>
			<rect width={solid} height={height} fill="url(#bw-wall)" />
			<rect x={solid} width="12" height={height} fill="url(#bw-d15)" />
			<rect x={solid + 12} width="12" height={height} fill="url(#bw-d14)" />
			<rect x={solid + 24} width="12" height={height} fill="url(#bw-d13)" />
			<rect x={solid + 36} width="12" height={height} fill="url(#bw-d11)" />
			<rect x={solid + 48} width="12" height={height} fill="url(#bw-d10)" />
			<rect x={solid + 60} width="12" height={height} fill="url(#bw-d9)" />
			<rect x={solid + 72} width="12" height={height} fill="url(#bw-d7)" />
			<rect x={solid + 84} width="12" height={height} fill="url(#bw-d6)" />
			<rect x={solid + 96} width="12" height={height} fill="url(#bw-d5)" />
			<rect x={solid + 108} width="12" height={height} fill="url(#bw-d3)" />
			<rect x={solid + 120} width="12" height={height} fill="url(#bw-d2)" />
			<rect x={solid + 132} width="12" height={height} fill="url(#bw-d1)" />
		</svg>
	);
}

/* Two staggered brick rows in gold and gold-deep with ink mortar, stretch to
   whatever width the container has. */
export function GoldFloor() {
	return (
		<svg
			width="100%"
			height="48"
			shapeRendering="crispEdges"
			aria-hidden="true"
			className="pointer-events-none block select-none"
		>
			<defs>
				<pattern id="bw-floor" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform="scale(8)">
					<path fill="var(--color-ink)" d="M0 0h8v1h-8zM7 1h1v1h-1zM7 2h1v1h-1zM0 3h8v1h-8zM3 4h1v1h-1zM3 5h1v1h-1z" />
					<path fill="var(--color-gold)" d="M0 1h6v1h-6zM0 2h1v1h-1zM4 4h4v1h-4zM4 5h1v1h-1z" />
					<path fill="var(--color-gold-deep)" d="M6 1h1v1h-1zM1 2h6v1h-6zM0 4h3v1h-3zM0 5h3v1h-3zM5 5h3v1h-3z" />
				</pattern>
			</defs>
			<rect width="100%" height="48" fill="url(#bw-floor)" />
		</svg>
	);
}
