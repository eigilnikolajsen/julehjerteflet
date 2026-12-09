import type { VoidComponent } from "solid-js";

import bg from "../assets/xmas-2.webp";

const Background: VoidComponent = () => (
	<div class="no-interaction absolute -inset-12 blur-lg">
		<img
			src={bg}
			alt="Julehjerte"
			class="absolute top-0 left-0 h-full w-full max-w-none object-cover"
			loading="eager"
			fetchpriority="high"
		/>

		<div class="absolute inset-0 bg-black/10" />
	</div>
);

export { Background };
