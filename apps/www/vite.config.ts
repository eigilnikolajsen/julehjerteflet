import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
	// build: { rolldownOptions: { plugins: [visualizer({ emitFile: true })] } },
	plugins: [solid(), tailwindcss()],
	resolve: { tsconfigPaths: true },
	server: { port: 3535, host: true },
	preview: { port: 3535 },
});
