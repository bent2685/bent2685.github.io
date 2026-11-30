/* The stage's hero: a pixel blob on a 32-cell grid, ink outline, three blues
   with a stepped light-to-shade diagonal, solid eyes. Scaled by whole
   multiples only. */
export function BlobSprite({
	width = 288,
	label = "Open Vetta 的像素主角",
	outline = true,
}: {
	width?: number;
	label?: string;
	outline?: boolean;
}) {
	return (
		<svg
			width={width}
			height={(width * 27) / 32}
			viewBox="0 0 32 27"
			shapeRendering="crispEdges"
			role="img"
			aria-label={label}
		>
			{outline ? (
				<path
					fill="var(--color-ink)"
					d="M12 0h6v1h-6zM9 1h3v1h-3zM18 1h3v1h-3zM7 2h2v1h-2zM21 2h3v1h-3zM6 3h1v1h-1zM24 3h1v1h-1zM5 4h1v1h-1zM25 4h1v1h-1zM4 5h1v1h-1zM26 5h1v1h-1zM4 6h1v1h-1zM27 6h1v1h-1zM3 7h1v1h-1zM28 7h1v1h-1zM2 8h1v1h-1z
M10 8h4v1h-4zM19 8h4v1h-4zM28 8h1v1h-1zM2 9h1v1h-1zM9 9h1v1h-1zM14 9h1v1h-1zM18 9h1v1h-1zM23 9h1v1h-1zM29 9h1v1h-1zM2 10h1v1h-1zM9 10h1v1h-1zM14 10h1v1h-1zM18 10h1v1h-1zM23 10h1v1h-1zM29 10h1v1h-1z
M1 11h1v1h-1zM9 11h1v1h-1zM14 11h1v1h-1zM18 11h1v1h-1zM23 11h1v1h-1zM30 11h1v1h-1zM1 12h1v1h-1zM9 12h1v1h-1zM14 12h1v1h-1zM18 12h1v1h-1zM23 12h1v1h-1zM30 12h1v1h-1zM1 13h1v1h-1zM9 13h1v1h-1z
M14 13h1v1h-1zM18 13h1v1h-1zM23 13h1v1h-1zM30 13h1v1h-1zM1 14h1v1h-1zM9 14h1v1h-1zM14 14h1v1h-1zM18 14h1v1h-1zM23 14h1v1h-1zM30 14h1v1h-1zM1 15h1v1h-1zM9 15h1v1h-1zM14 15h1v1h-1zM18 15h1v1h-1z
M23 15h1v1h-1zM30 15h1v1h-1zM1 16h1v1h-1zM9 16h1v1h-1zM14 16h1v1h-1zM18 16h1v1h-1zM23 16h1v1h-1zM30 16h1v1h-1zM1 17h1v1h-1zM10 17h4v1h-4zM19 17h4v1h-4zM30 17h1v1h-1zM1 18h1v1h-1zM30 18h1v1h-1z
M2 19h1v1h-1zM29 19h1v1h-1zM2 20h1v1h-1zM29 20h1v1h-1zM3 21h1v1h-1zM28 21h1v1h-1zM3 22h1v1h-1zM27 22h1v1h-1zM4 23h2v1h-2zM26 23h2v1h-2zM6 24h2v1h-2zM25 24h1v1h-1zM8 25h3v1h-3zM22 25h3v1h-3z
M11 26h11v1h-11z"
				/>
			) : null}
			<path
				fill="var(--color-blue-light)"
				d="M12 1h6v1h-6zM9 2h9v1h-9zM19 2h1v1h-1zM10 3h1v1h-1zM13 3h4v1h-4zM18 3h1v1h-1zM8 4h8v1h-8zM17 4h1v1h-1zM6 5h7v1h-7zM14 5h1v1h-1zM16 5h1v1h-1zM6 6h6v1h-6zM13 6h1v1h-1zM4 7h7v1h-7zM12 7h1v1h-1z
M3 8h5v1h-5zM9 8h1v1h-1zM3 9h4v1h-4zM8 9h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM7 10h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM6 11h1v1h-1zM3 12h1v1h-1zM2 13h1v1h-1z"
			/>
			<path
				fill="var(--color-accent)"
				d="M18 2h1v1h-1zM20 2h1v1h-1zM17 3h1v1h-1zM19 3h5v1h-5zM16 4h1v1h-1zM18 4h7v1h-7zM13 5h1v1h-1zM15 5h1v1h-1zM17 5h9v1h-9zM12 6h1v1h-1zM14 6h13v1h-13zM11 7h1v1h-1zM13 7h15v1h-15zM8 8h1v1h-1zM14 8h5v1h-5z
M23 8h5v1h-5zM7 9h1v1h-1zM15 9h3v1h-3zM24 9h5v1h-5zM4 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM15 10h3v1h-3zM24 10h5v1h-5zM3 11h1v1h-1zM5 11h1v1h-1zM7 11h2v1h-2zM11 11h2v1h-2zM15 11h3v1h-3zM20 11h2v1h-2z
M24 11h6v1h-6zM2 12h1v1h-1zM4 12h5v1h-5zM11 12h2v1h-2zM15 12h3v1h-3zM20 12h2v1h-2zM24 12h6v1h-6zM3 13h6v1h-6zM11 13h2v1h-2zM15 13h3v1h-3zM20 13h2v1h-2zM24 13h4v1h-4zM29 13h1v1h-1zM2 14h7v1h-7z
M11 14h2v1h-2zM15 14h3v1h-3zM20 14h2v1h-2zM24 14h3v1h-3zM28 14h1v1h-1zM2 15h7v1h-7zM15 15h3v1h-3zM24 15h2v1h-2zM27 15h1v1h-1zM29 15h1v1h-1zM2 16h7v1h-7zM15 16h3v1h-3zM24 16h1v1h-1zM26 16h1v1h-1z
M2 17h8v1h-8zM14 17h5v1h-5zM23 17h1v1h-1zM25 17h1v1h-1zM2 18h19v1h-19zM22 18h1v1h-1zM24 18h1v1h-1zM3 19h15v1h-15zM19 19h1v1h-1zM21 19h1v1h-1zM3 20h14v1h-14zM18 20h1v1h-1zM20 20h1v1h-1zM4 21h10v1h-10z
M15 21h1v1h-1zM17 21h1v1h-1zM4 22h9v1h-9zM14 22h1v1h-1zM16 22h1v1h-1zM6 23h6v1h-6zM13 23h1v1h-1zM15 23h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM11 25h1v1h-1z"
			/>
			<path
				fill="var(--color-primary)"
				d="M7 3h3v1h-3zM11 3h2v1h-2zM6 4h2v1h-2zM5 5h1v1h-1zM5 6h1v1h-1zM10 9h4v1h-4zM19 9h4v1h-4zM10 10h4v1h-4zM19 10h4v1h-4zM10 11h1v1h-1zM13 11h1v1h-1zM19 11h1v1h-1zM22 11h1v1h-1zM10 12h1v1h-1zM13 12h1v1h-1z
M19 12h1v1h-1zM22 12h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1zM19 13h1v1h-1zM22 13h1v1h-1zM10 14h1v1h-1zM13 14h1v1h-1zM19 14h1v1h-1zM22 14h1v1h-1zM10 15h4v1h-4zM19 15h4v1h-4zM10 16h4v1h-4zM19 16h4v1h-4z"
			/>
			<path
				fill="var(--color-blue-deep)"
				d="M28 13h1v1h-1zM27 14h1v1h-1zM29 14h1v1h-1zM26 15h1v1h-1zM28 15h1v1h-1zM25 16h1v1h-1zM27 16h3v1h-3zM24 17h1v1h-1zM26 17h4v1h-4zM21 18h1v1h-1zM23 18h1v1h-1zM25 18h5v1h-5zM18 19h1v1h-1zM20 19h1v1h-1z
M22 19h7v1h-7zM17 20h1v1h-1zM19 20h1v1h-1zM21 20h8v1h-8zM14 21h1v1h-1zM16 21h1v1h-1zM18 21h10v1h-10zM13 22h1v1h-1zM15 22h1v1h-1zM17 22h10v1h-10zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h10v1h-10z
M9 24h1v1h-1zM11 24h1v1h-1zM13 24h12v1h-12zM12 25h10v1h-10z"
			/>
		</svg>
	);
}
