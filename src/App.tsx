
import { Ending } from "./components/Ending";
import { FolitaWorld } from "./components/FolitaWorld";
import { Hero } from "./components/Hero";
import { TransokWorld } from "./components/TransokWorld";
import { VettaWorld } from "./components/VettaWorld";

export default function Home() {
	return (
		<div className="h-full w-full overflow-x-clip bg-surface font-body text-surface-foreground">
			<Hero />
			<VettaWorld />
			<TransokWorld />
			<FolitaWorld />
			<Ending />
		</div>
	);
}
