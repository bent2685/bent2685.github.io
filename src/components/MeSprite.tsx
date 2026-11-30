/* Me, with the ink outline and hard shadow baked into the picture instead of
   drawn by a CSS drop-shadow filter. A filter on a figure that moves every
   frame leaves trails in some browsers; a plain image never does. Two
   pictures, one per facing, so the shadow always falls bottom-right. */
import type { Ref } from "react";
import inkL from "../assets/avatar-ink-l.png";
import inkR from "../assets/avatar-ink-r.png";

/* the baked files: the 130 x 151 art at 4x, padded 9px for the outline on
   every side plus 22px more right and below for the shadow */
const ART_W = 520;
const ART_H = 604;
const OUT_W = 560;
const OUT_H = 644;
const PAD = 9;

export const ME_SRC = { 1: inkR, [-1]: inkL } as const;

/* Swap the picture when the facing changes (call from animation loops). */
export function faceMe(img: HTMLImageElement | null, face: number) {
	if (!img) return;
	const src = face < 0 ? inkL : inkR;
	if (img.dataset.face !== String(Math.sign(face) || 1)) {
		img.src = src;
		img.dataset.face = String(Math.sign(face) || 1);
	}
}

export function MeSprite({
	width,
	alt = "",
	face = 1,
	imgRef,
}: {
	width: number;
	alt?: string;
	face?: 1 | -1;
	imgRef?: Ref<HTMLImageElement>;
}) {
	const k = width / ART_W;
	const height = ART_H * k;
	return (
		<div className="relative" style={{ width, height }}>
			<img
				ref={imgRef}
				src={face < 0 ? inkL : inkR}
				data-face={face}
				alt={alt}
				width={Math.round(OUT_W * k)}
				height={Math.round(OUT_H * k)}
				draggable={false}
				className="pointer-events-none absolute block max-w-none select-none"
				style={{ left: -PAD * k, top: -PAD * k, width: OUT_W * k, height: OUT_H * k }}
			/>
		</div>
	);
}
