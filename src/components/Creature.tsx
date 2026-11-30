/* One creature per project, drawn the same way: a bare pixel figure, no app
   plate, no border. The list and the section headers both use this. */
import { BlobSprite } from "./BlobSprite";
import { FolitaSprite } from "./FolitaSprite";
import { TransokSprite } from "./TransokSprite";

export type CreatureKind = "vetta" | "transok" | "folita";

const ratios: Record<CreatureKind, number> = {
	// drawn width : drawn height
	vetta: 32 / 27,
	transok: 751 / 585,
	folita: 1,
};

export function Creature({ kind, size = 40, alt = "" }: { kind: CreatureKind; size?: number; alt?: string }) {
	const ratio = ratios[kind];
	const width = ratio >= 1 ? size : size * ratio;
	const height = ratio >= 1 ? size / ratio : size;

	return (
		<div className="flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
			{kind === "vetta" ? <BlobSprite width={width} label={alt || "Open Vetta 的像素主角"} outline={false} /> : null}
			{kind === "transok" ? <TransokSprite width={width} label={alt || "transok 的兔子"} /> : null}
			{kind === "folita" ? <FolitaSprite width={width} label={alt || "folita 的猫"} /> : null}
		</div>
	);
}
