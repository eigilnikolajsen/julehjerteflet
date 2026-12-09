import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { HALF_HEART_PATH, SIZE } from "@/lib/const";
import { heartPath } from "@/lib/path-tools";
import type { HeartInfo } from "@/lib/types";

const HANDLE_HEIGHT = 0.35;
const HANDLE_WIDTH = 0.08;

const Preview: VoidComponent<Omit<HeartInfo, "heartIndex">> = (props) => {
	const leftLines = createMemo(() => props.heart.lines.filter((l) => !l.right));
	const rightLines = createMemo(() => props.heart.lines.filter((l) => l.right));

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox={`0 0 ${SIZE} ${SIZE}`}
			style={{ overflow: "visible" }}
			data-id={props.heart.id}
		>
			{/* Handle */}
			<rect
				x={(SIZE - HANDLE_WIDTH * SIZE) * 0.5}
				y={0}
				width={HANDLE_WIDTH * SIZE}
				height={HANDLE_HEIGHT * SIZE}
				fill={props.heart.colorLeft}
			/>

			{/* Main heart */}
			<g
				style={{
					"transform-origin": "center",
					transform: "scale(0.5) translateY(29.25%) rotate(-45deg)",
				}}
			>
				{/* Second half */}
				<path
					style={{ "transform-origin": "center", transform: "rotate(90deg)" }}
					d={HALF_HEART_PATH}
					fill={props.heart.colorRight}
				/>

				{/* First half */}
				<path
					d={heartPath(leftLines(), props.heart.asymmetrical ? rightLines() : leftLines(), {
						invert: props.heart.invert,
						flipRight: props.heart.asymmetrical ? false : props.heart.flipRight,
					})}
					fill={props.heart.colorLeft}
				/>
			</g>
		</svg>
	);
};

export { Preview };
