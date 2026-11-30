import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// A user site (bent2685.github.io) is served from the domain root.
export default defineConfig({
	base: "/",
	plugins: [react(), tailwindcss()],
});
