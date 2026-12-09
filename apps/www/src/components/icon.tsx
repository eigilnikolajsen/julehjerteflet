import type { JSX } from "@solidjs/web";
import alertCircle from "@tabler/icons/outline/alert-circle.svg?raw";
import arrowBackUp from "@tabler/icons/outline/arrow-back-up.svg?raw";
import arrowBack from "@tabler/icons/outline/arrow-back.svg?raw";
import arrowForwardUp from "@tabler/icons/outline/arrow-forward-up.svg?raw";
import arrowLeft from "@tabler/icons/outline/arrow-left.svg?raw";
import arrowNarrowDown from "@tabler/icons/outline/arrow-narrow-down.svg?raw";
import arrowNarrowLeft from "@tabler/icons/outline/arrow-narrow-left.svg?raw";
import arrowNarrowRight from "@tabler/icons/outline/arrow-narrow-right.svg?raw";
import arrowNarrowUp from "@tabler/icons/outline/arrow-narrow-up.svg?raw";
import arrowRight from "@tabler/icons/outline/arrow-right.svg?raw";
import bookmark from "@tabler/icons/outline/bookmark.svg?raw";
import check from "@tabler/icons/outline/check.svg?raw";
import circlesRelation from "@tabler/icons/outline/circles-relation.svg?raw";
import clockHour4 from "@tabler/icons/outline/clock-hour-4.svg?raw";
import duplicate from "@tabler/icons/outline/duplicate.svg?raw";
import eye from "@tabler/icons/outline/eye.svg?raw";
import fileVector from "@tabler/icons/outline/file-vector.svg?raw";
import flipHorizontal from "@tabler/icons/outline/flip-horizontal.svg?raw";
import flipVertical from "@tabler/icons/outline/flip-vertical.svg?raw";
import focusCentered from "@tabler/icons/outline/focus-centered.svg?raw";
import heartHandshake from "@tabler/icons/outline/heart-handshake.svg?raw";
import heart from "@tabler/icons/outline/heart.svg?raw";
import infoCircle from "@tabler/icons/outline/info-circle.svg?raw";
import layoutAlignBottom from "@tabler/icons/outline/layout-align-bottom.svg?raw";
import layoutAlignCenter from "@tabler/icons/outline/layout-align-center.svg?raw";
import layoutAlignLeft from "@tabler/icons/outline/layout-align-left.svg?raw";
import layoutAlignMiddle from "@tabler/icons/outline/layout-align-middle.svg?raw";
import layoutAlignRight from "@tabler/icons/outline/layout-align-right.svg?raw";
import layoutAlignTop from "@tabler/icons/outline/layout-align-top.svg?raw";
import loader2 from "@tabler/icons/outline/loader-2.svg?raw";
import login from "@tabler/icons/outline/login.svg?raw";
import photo from "@tabler/icons/outline/photo.svg?raw";
import plus from "@tabler/icons/outline/plus.svg?raw";
import printer from "@tabler/icons/outline/printer.svg?raw";
import refresh from "@tabler/icons/outline/refresh.svg?raw";
import trash from "@tabler/icons/outline/trash.svg?raw";
import vectorBezier2 from "@tabler/icons/outline/vector-bezier-2.svg?raw";
import world from "@tabler/icons/outline/world.svg?raw";
import type { VoidComponent } from "solid-js";
import { omit } from "solid-js";

type SVGAttributes = JSX.SvgSVGAttributes<SVGSVGElement>;

const svgBody = (svg: string): string => svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));

const icons = {
	"alert-circle": svgBody(alertCircle),
	"arrow-back": svgBody(arrowBack),
	"arrow-back-up": svgBody(arrowBackUp),
	"arrow-forward-up": svgBody(arrowForwardUp),
	"arrow-left": svgBody(arrowLeft),
	"arrow-narrow-down": svgBody(arrowNarrowDown),
	"arrow-narrow-left": svgBody(arrowNarrowLeft),
	"arrow-narrow-right": svgBody(arrowNarrowRight),
	"arrow-narrow-up": svgBody(arrowNarrowUp),
	"arrow-right": svgBody(arrowRight),
	bookmark: svgBody(bookmark),
	check: svgBody(check),
	"circles-relation": svgBody(circlesRelation),
	"clock-hour-4": svgBody(clockHour4),
	duplicate: svgBody(duplicate),
	eye: svgBody(eye),
	"file-vector": svgBody(fileVector),
	"flip-horizontal": svgBody(flipHorizontal),
	"flip-vertical": svgBody(flipVertical),
	"focus-centered": svgBody(focusCentered),
	heart: svgBody(heart),
	"heart-handshake": svgBody(heartHandshake),
	"info-circle": svgBody(infoCircle),
	"layout-align-bottom": svgBody(layoutAlignBottom),
	"layout-align-center": svgBody(layoutAlignCenter),
	"layout-align-left": svgBody(layoutAlignLeft),
	"layout-align-middle": svgBody(layoutAlignMiddle),
	"layout-align-right": svgBody(layoutAlignRight),
	"layout-align-top": svgBody(layoutAlignTop),
	"loader-2": svgBody(loader2),
	login: svgBody(login),
	photo: svgBody(photo),
	plus: svgBody(plus),
	printer: svgBody(printer),
	refresh: svgBody(refresh),
	trash: svgBody(trash),
	"vector-bezier-2": svgBody(vectorBezier2),
	world: svgBody(world),
};

type IconName = keyof typeof icons;

const commonAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
} satisfies SVGAttributes;
const outlineAttributes = {
	...commonAttributes,
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round",
} satisfies SVGAttributes;

interface OutlineProps extends SVGAttributes {
	name: IconName;
	size?: string | number;
	title?: string;
}

const escapeText = (value: string): string =>
	value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const OutlineIcon: VoidComponent<OutlineProps> = (props) => {
	const rest = omit(props, "name", "size", "stroke", "title");

	return (
		<svg
			{...outlineAttributes}
			{...rest}
			width={props.size ?? outlineAttributes.width}
			height={props.size ?? outlineAttributes.height}
			stroke={props.stroke ?? outlineAttributes.stroke}
			innerHTML={`<title>${escapeText(props.title ?? props.name)}</title>${icons[props.name]}`}
		/>
	);
};

export { OutlineIcon };
