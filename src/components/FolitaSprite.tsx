/* folita's cat, redrawn cell for cell from the 12 x 12 icon art so it has no
   stray half-transparent pixels (an outline filter turned those into smears). */
export function FolitaSprite({ width = 120, label = "folita 的猫" }: { width?: number; label?: string }) {
	return (
		<svg width={width} height={width} viewBox="0 0 12 12" shapeRendering="crispEdges" role="img" aria-label={label}>
			<path fill="#d9cff1" d="M1 0h1v1h-1zM10 0h1v1h-1zM1 1h1v1h-1zM10 1h1v1h-1zM1 2h1v1h-1zM10 2h1v1h-1zM1 3h3v1h-3zM10 3h1v1h-1zM1 4h10v1h-10zM1 5h2v1h-2zM4 5h4v1h-4zM9 5h2v1h-2zM1 6h2v1h-2zM4 6h4v1h-4zM9 6h2v1h-2zM2 7h3v1h-3zM7 7h3v1h-3zM1 8h4v1h-4zM7 8h4v1h-4z" />
			<path fill="#fe9fbf" d="M2 0h1v1h-1zM9 0h1v1h-1zM2 1h1v1h-1zM9 1h1v1h-1zM2 2h1v1h-1zM9 2h1v1h-1z" />
			<path fill="#ecedf2" d="M4 0h3v1h-3zM4 1h1v1h-1zM3 2h1v1h-1z" />
			<path fill="#80848e" d="M7 0h1v1h-1zM7 1h1v1h-1zM8 2h1v1h-1z" />
			<path fill="#b8bcc4" d="M4 2h4v1h-4z" />
			<path fill="#ebe6fb" d="M0 3h1v1h-1zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1z" />
			<path fill="#b7aad7" d="M4 3h6v1h-6z" />
			<path fill="#b3a6d6" d="M11 3h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM11 7h1v1h-1zM11 8h1v1h-1z" />
			<path fill="#2a1a12" d="M3 5h1v1h-1zM8 5h1v1h-1z" />
			<path fill="#7a4a2a" d="M3 6h1v1h-1zM8 6h1v1h-1z" />
			<path fill="#f8b0aa" d="M1 7h1v1h-1zM10 7h1v1h-1z" />
			<path fill="#e7607b" d="M5 7h2v1h-2z" />
			<path fill="#ffffff" d="M5 8h2v1h-2z" />
			<path fill="#fff5e5" d="M0 9h11v1h-11z" />
			<path fill="#e6d0b7" d="M11 9h1v1h-1zM0 10h12v1h-12z" />
			<path fill="#8a5a36" d="M1 11h10v1h-10z" />
		</svg>
	);
}
