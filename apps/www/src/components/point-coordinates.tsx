import type { JSX } from "@solidjs/web";
import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { uiScale } from "../lib/hooks";

interface Props extends JSX.ElementAttributes<SVGGElement> {
	x: number;
	y: number;
}

const PointCoordinates: VoidComponent<Props> = (props) => {
	const content = createMemo(() => `${props.x}, ${props.y}`);
	const width = createMemo(() => (content().length + 2) * 0.8 * uiScale());

	return (
		<g class="no-interaction" {...props}>
			<rect
				x={props.x - width() * 0.5}
				y={props.y - 4.25 * uiScale()}
				rx={1.1 * uiScale()}
				ry={1.1 * uiScale()}
				width={width()}
				height={2.25 * uiScale()}
				class="fill-dark-green"
			/>

			<text
				x={props.x}
				y={props.y - 3 * uiScale()}
				font-size={`${1.5 * uiScale()}`}
				text-anchor="middle"
				dominant-baseline="middle"
				font-family="Strater"
				class="fill-white font-features-['tnum']"
			>
				{content()}
			</text>
		</g>
	);
};

export { PointCoordinates };
