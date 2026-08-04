/** @type {import('tailwindcss').Config} */
const config = {
	experimental: {
		optimizeUniversalDefaults: false,
	},
	darkMode: "class",
	content: [
		"!./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"!./src/app/admin/**/*.{js,ts,jsx,tsx,mdx}",
		"!./src/app/seller/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/home_components/**/*.{js,ts,jsx,tsx}",
		"./src/app/page.{js,ts,jsx,tsx}",
		"./src/app/layout.{js,ts,jsx,tsx}",
	],

	theme: {
		extend: {
			colors: {
				// --- Primary: Spanish Purple ---
				primary: {
					DEFAULT: "#5C0632", // base
					50: "#FDF0F5",
					100: "#FAD9E8",
					200: "#F5B3D1",
					300: "#EC7DB1",
					400: "#DF4088",
					500: "#CC1A62",
					600: "#A80D4A",
					700: "#8A0A3D",
					800: "#5C0632", // base
					900: "#3D0421",
					950: "#1F0210",
					hover: "#7A0843",
					light: "#8C0A50",
					muted: "#3D0421",
				},

				// --- Secondary: Slate Gray ---
				secondary: {
					DEFAULT: "#747F8A", // base
					50: "#F5F6F7",
					100: "#E8EAEC",
					200: "#D0D4D8",
					300: "#B0B7BD",
					400: "#A0A9B2",
					500: "#8A949E",
					600: "#747F8A", // base
					700: "#5A6470",
					800: "#424B55",
					900: "#2C333B",
					950: "#161B20",
					hover: "#8A949E",
					light: "#A0A9B2",
					muted: "#5A6470",
				},

				// --- UI Semantics ---
				accent: "#A80D4A", // deep rose — derived from primary-600
				background: "#F5F0F3", // faint purple-tinted white
				surface: "#FFFFFF",
				"surface-alt": "#FDF0F5", // primary-50 for subtle card tints

				"text-primary": "#1A0A12", // near-black with purple undertone
				"text-secondary": "#5A6470", // secondary-700
				"text-muted": "#8A949E", // secondary-500
				"text-on-primary": "#FFFFFF",

				border: "#D0D4D8", // secondary-200
				"border-focus": "#5C0632", // primary base

				error: "#C40000",
				warning: "#D97706",
				success: "#15803D",
				info: "#747F8A", // secondary base

				// --- Dark / Theme Tokens ---
				"theme-dark": "#1A0A12", // deep purple-black
				"theme-card": "#2C1020", // dark purple card
				"theme-muted": "#5A6470", // secondary-700
				"theme-gray": "#A0A9B2", // secondary-400
			},
			fontFamily: {
				amazon: ['"Amazon Ember"', "Arial", "sans-serif"],
				sans: ["Inter", "sans-serif"],
				vendor: ["IBM Plex Serif", "sans-serif"],
			},
		},
	},
	plugins: [require("@tailwindcss/container-queries")],
};

export default config;
