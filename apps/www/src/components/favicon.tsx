import type { Heart } from "@julehjerte/api/schemas";
import { createFavicon } from "@solid-primitives/favicon";
import type { VoidComponent } from "solid-js";
import { createEffect, createSignal } from "solid-js";

const encodeSvg = (svg: string): string =>
	svg
		.replace("<svg", svg.includes("xmlns") ? "<svg" : '<svg xmlns="http://www.w3.org/2000/svg"')
		.replaceAll('"', "'")
		.replaceAll("%", "%25")
		.replaceAll("#", "%23")
		.replaceAll("{", "%7B")
		.replaceAll("}", "%7D")
		.replaceAll("<", "%3C")
		.replaceAll(">", "%3E")
		.replaceAll(/\s+/gu, " ");

interface Props {
	heart: Heart;
}

const Favicon: VoidComponent<Props> = (props) => {
	const [faviconSvg, setFaviconSvg] = createSignal("");

	createEffect(
		() => [props.heart],
		() => {
			const svg = document.querySelector("[data-ref='preview'] svg");
			if (!(svg instanceof SVGSVGElement)) {
				return;
			}
			setFaviconSvg(`data:image/svg+xml,${encodeSvg(svg.innerHTML)}`);
		},
	);

	createFavicon(faviconSvg);

	return null;
};

export { Favicon };
