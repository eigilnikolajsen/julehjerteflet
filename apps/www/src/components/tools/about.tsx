import type { VoidComponent } from "solid-js";

import eigilnikolajsenSvg from "@/assets/eigilnikolajsen.svg?no-inline";

import { OutlineIcon } from "../icon";
import { useModal } from "../modal";

const About: VoidComponent = () => (
	<button
		type="button"
		class="mbs-1 flex w-full justify-center gap-1 px-1 py-1 text-small text-white opacity-70"
		onClick={() => {
			useModal({
				title: "Julehjerteflet",
				body: () => (
					<p class="text-white/70">
						Et personligt projekt af{" "}
						<a
							href="https://eigilnikolajsen.dk/"
							target="_blank"
							rel="noopener noreferrer"
							class="text-white"
						>
							<img
								src={eigilnikolajsenSvg}
								class="mbe-1 inline size-4 align-middle"
								alt="Eigil Nikolajsen avatar"
							/>{" "}
							Eigil Nikolajsen
						</a>
						<br />
						Kildekoden er tilgængelig på{" "}
						<a
							href="https://github.com/eigilnikolajsen/julehjerteflet"
							target="_blank"
							rel="noopener noreferrer"
							class="text-white"
						>
							GitHub
						</a>
					</p>
				),
				cancelProps: () => ({
					class: "interactive-button flex items-center gap-1 px-2 py-1 text-white",
					children: (
						<>
							<OutlineIcon name="arrow-back" size={16} />

							<span class="px-0.5">Tilbage</span>
						</>
					),
				}),
				confirmProps: () => ({
					children: (
						<a
							href="https://buymeacoffee.com/eigilnikolajsen"
							target="_blank"
							rel="noopener noreferrer"
							class="interactive-button flex items-center gap-1 px-2 py-1 text-blue-cta"
						>
							<OutlineIcon name="heart-handshake" size={16} />

							<span class="px-0.5">Støt projektet</span>
						</a>
					),
				}),
			}).catch(console.error);
		}}
	>
		<OutlineIcon name="info-circle" size={12} />
		Om julehjerteflet.dk
	</button>
);

export { About };
