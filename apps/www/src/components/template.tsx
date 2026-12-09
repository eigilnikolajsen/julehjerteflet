import type { VoidComponent } from "solid-js";
import { For, Show } from "solid-js";

import { HALF_HEART_PATH, SIZE } from "@/lib/const";
import { uiScale } from "@/lib/hooks";
import type { HeartInfo } from "@/lib/types";

import { Line } from "./line";

const Template: VoidComponent<HeartInfo> = (props) => (
	<div class="flex gap-50">
		<div class="w-200">
			<svg
				viewBox={`0 0 ${SIZE} ${SIZE}`}
				class="h-full w-full overflow-visible"
				data-ref="template-svg"
			>
				{/* Outer border */}
				<path
					d={HALF_HEART_PATH}
					stroke="white"
					stroke-width={uiScale()}
					stroke-linecap="round"
					stroke-linejoin="round"
					fill="transparent"
					data-template-outline
				/>

				<For each={props.heart.lines}>
					{(line, index) => (
						<Show when={!line.right}>
							<Line line={line} heart={props.heart} commandIndex={index()} />
						</Show>
					)}
				</For>
			</svg>
		</div>

		<Show when={props.heart.asymmetrical}>
			<div class="w-200">
				<svg
					viewBox={`0 0 ${SIZE} ${SIZE}`}
					class="h-full w-full overflow-visible"
					data-ref="template-svg"
					data-right
				>
					{/* Outer border */}
					<path
						d={HALF_HEART_PATH}
						stroke="white"
						stroke-width={uiScale()}
						stroke-linecap="round"
						stroke-linejoin="round"
						fill="transparent"
						data-template-outline
					/>

					<For each={props.heart.lines}>
						{(line, index) => (
							<Show when={line.right}>
								<Line line={line} heart={props.heart} commandIndex={index()} />
							</Show>
						)}
					</For>
				</svg>
			</div>
		</Show>
	</div>
);

export { Template };
