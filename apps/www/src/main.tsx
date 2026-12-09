import { render } from "@solidjs/web";
import { flush } from "solid-js";

import { App } from "./components/app";
import { addHeart } from "./components/tools/heart/utils";

import "./global.css";
import { hearts } from "./lib/stores";

const rootElement = document.querySelector("#root");
if (!rootElement) {
	throw new Error("Root element not found");
}

flush();
if (hearts.length === 0) {
	addHeart();
}

render(() => <App />, rootElement);
