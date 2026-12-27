// ==UserScript==
// @name         AuraBox
// @namespace    http://tampermonkey.net/
// @version      v1.0.0
// @description  Theming Agent for SchoolBox
// @author       Cyclate
// @match        [YOUR-SCHOOLBOX-URL]/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
    "use strict";

    const VERSION = "v1.0.0";
    // Schema version matches the AuraBox version where the schema last changed.
    // Stored at the top level of saved/exported JSON only (not inside `theme`).
    //   1.0 = current semantic token schema (canvas, surface-*, text-*, accent-*)
    //   Older exports without `schemaVersion` (e.g. v0.3.1) are mapped via legacy keys.
    const SCHEMA_VERSION = "1.0";

    const VERSION_CHECK_URL =
        "https://raw.githubusercontent.com/Cyclate/AuraBox/main/latest-version.txt";
    const RELEASES_URL = "https://github.com/Cyclate/AuraBox/releases";

    const DEFAULT_TRANSPARENCY = "2b";
    const DEFAULT_WALLPAPER =
        "https://w.wallhaven.cc/full/po/wallhaven-po5x6e.jpg";

    // --- FONT PRESETS (webfonts + fun fonts + Schoolbox Default) ---

    const FONT_PRESETS = [
        { id: "", label: "Schoolbox Default", stack: "", gfont: "" },
        {
            id: "inter",
            label: "Inter (Sans)",
            stack: '"Inter", system-ui, sans-serif',
            gfont: "Inter:wght@400;500;600;700",
        },
        {
            id: "geist",
            label: "Geist (Sans)",
            stack: '"Geist", system-ui, sans-serif',
            gfont: "Geist:wght@400;500;600;700",
        },
        {
            id: "plus-jakarta-sans",
            label: "Plus Jakarta Sans",
            stack: '"Plus Jakarta Sans", system-ui, sans-serif',
            gfont: "Plus+Jakarta+Sans:wght@400;500;600;700",
        },
        {
            id: "dm-sans",
            label: "DM Sans",
            stack: '"DM Sans", system-ui, sans-serif',
            gfont: "DM+Sans:wght@400;500;600;700",
        },
        {
            id: "outfit",
            label: "Outfit",
            stack: '"Outfit", system-ui, sans-serif',
            gfont: "Outfit:wght@400;500;600;700",
        },
        {
            id: "space-grotesk",
            label: "Space Grotesk",
            stack: '"Space Grotesk", system-ui, sans-serif',
            gfont: "Space+Grotesk:wght@400;500;600;700",
        },
        {
            id: "bricolage-grotesque",
            label: "Bricolage Grotesque (Quirky)",
            stack: '"Bricolage Grotesque", system-ui, sans-serif',
            gfont: "Bricolage+Grotesque:wght@400;500;600;700",
        },
        {
            id: "manrope",
            label: "Manrope",
            stack: '"Manrope", system-ui, sans-serif',
            gfont: "Manrope:wght@400;500;600;700",
        },
        {
            id: "sora",
            label: "Sora",
            stack: '"Sora", system-ui, sans-serif',
            gfont: "Sora:wght@400;500;600;700",
        },
        {
            id: "syne",
            label: "Syne (Expressive)",
            stack: '"Syne", system-ui, sans-serif',
            gfont: "Syne:wght@400;500;600;700",
        },
        {
            id: "ibm-plex-sans",
            label: "IBM Plex Sans",
            stack: '"IBM Plex Sans", system-ui, sans-serif',
            gfont: "IBM+Plex+Sans:wght@400;500;600;700",
        },
        {
            id: "source-sans-3",
            label: "Source Sans 3",
            stack: '"Source Sans 3", system-ui, sans-serif',
            gfont: "Source+Sans+3:wght@400;500;600;700",
        },
        {
            id: "rubik",
            label: "Rubik",
            stack: '"Rubik", system-ui, sans-serif',
            gfont: "Rubik:wght@400;500;600;700",
        },
        {
            id: "nunito",
            label: "Nunito (Rounded)",
            stack: '"Nunito", system-ui, sans-serif',
            gfont: "Nunito:wght@400;500;600;700",
        },
        {
            id: "quicksand",
            label: "Quicksand (Rounded)",
            stack: '"Quicksand", system-ui, sans-serif',
            gfont: "Quicksand:wght@400;500;600;700",
        },
        {
            id: "atkinson",
            label: "Atkinson Hyperlegible",
            stack: '"Atkinson Hyperlegible", system-ui, sans-serif',
            gfont: "Atkinson+Hyperlegible:wght@400;700",
        },
        {
            id: "newsreader",
            label: "Newsreader (Serif)",
            stack: '"Newsreader", Georgia, serif',
            gfont: "Newsreader:wght@400;500;600;700",
        },
        {
            id: "lora",
            label: "Lora (Serif)",
            stack: '"Lora", Georgia, serif',
            gfont: "Lora:wght@400;500;600;700",
        },
        {
            id: "merriweather",
            label: "Merriweather (Serif)",
            stack: '"Merriweather", Georgia, serif',
            gfont: "Merriweather:wght@400;700",
        },
        {
            id: "playfair",
            label: "Playfair Display (Serif)",
            stack: '"Playfair Display", Georgia, serif',
            gfont: "Playfair+Display:wght@400;600;700",
        },
        {
            id: "jetbrains-mono",
            label: "JetBrains Mono",
            stack: '"JetBrains Mono", ui-monospace, monospace',
            gfont: "JetBrains+Mono:wght@400;500;600;700",
        },
        {
            id: "fira-code",
            label: "Fira Code (Mono)",
            stack: '"Fira Code", ui-monospace, monospace',
            gfont: "Fira+Code:wght@400;500;600;700",
        },
        {
            id: "ibm-plex-mono",
            label: "IBM Plex Mono",
            stack: '"IBM Plex Mono", ui-monospace, monospace',
            gfont: "IBM+Plex+Mono:wght@400;500;600;700",
        },
        {
            id: "space-mono",
            label: "Space Mono",
            stack: '"Space Mono", ui-monospace, monospace',
            gfont: "Space+Mono:wght@400;700",
        },
        {
            id: "fredoka",
            label: "Fredoka (Bubbly)",
            stack: '"Fredoka", system-ui, sans-serif',
            gfont: "Fredoka:wght@400;500;600;700",
        },
        {
            id: "comfortaa",
            label: "Comfortaa (Playful)",
            stack: '"Comfortaa", system-ui, sans-serif',
            gfont: "Comfortaa:wght@400;500;600;700",
        },
        {
            id: "baloo-2",
            label: "Baloo 2 (Bouncy)",
            stack: '"Baloo 2", system-ui, sans-serif',
            gfont: "Baloo+2:wght@400;500;600;700",
        },
        {
            id: "dynapuff",
            label: "DynaPuff (Puffy)",
            stack: '"DynaPuff", system-ui, sans-serif',
            gfont: "DynaPuff:wght@400;500;600;700",
        },
        {
            id: "righteous",
            label: "Righteous (Groovy)",
            stack: '"Righteous", system-ui, sans-serif',
            gfont: "Righteous:wght@400",
        },
        {
            id: "bungee",
            label: "Bungee (Chunky Display)",
            stack: '"Bungee", system-ui, sans-serif',
            gfont: "Bungee:wght@400",
        },
        {
            id: "pacifico",
            label: "Pacifico (Retro Script)",
            stack: '"Pacifico", cursive',
            gfont: "Pacifico:wght@400",
        },
        {
            id: "shantell-sans",
            label: "Shantell Sans (Marker)",
            stack: '"Shantell Sans", cursive',
            gfont: "Shantell+Sans:wght@400;500;600;700",
        },
        {
            id: "patrick-hand",
            label: "Patrick Hand (Handwriting)",
            stack: '"Patrick Hand", cursive',
            gfont: "Patrick+Hand:wght@400",
        },
        {
            id: "architects-daughter",
            label: "Architects Daughter (Doodle)",
            stack: '"Architects Daughter", cursive',
            gfont: "Architects+Daughter:wght@400",
        },
        {
            id: "caveat",
            label: "Caveat (Brush Script)",
            stack: '"Caveat", cursive',
            gfont: "Caveat:wght@400;500;600;700",
        },
        {
            id: "comic-neue",
            label: "Comic Neue (Comic)",
            stack: '"Comic Neue", cursive',
            gfont: "Comic+Neue:wght@400;700",
        },
        {
            id: "vt323",
            label: "VT323 (CRT Terminal)",
            stack: '"VT323", ui-monospace, monospace',
            gfont: "VT323:wght@400",
        },
        {
            id: "silkscreen",
            label: "Silkscreen (Pixel)",
            stack: '"Silkscreen", ui-monospace, monospace',
            gfont: "Silkscreen:wght@400;700",
        },
        {
            id: "press-start-2p",
            label: "Press Start 2P (8-Bit)",
            stack: '"Press Start 2P", ui-monospace, monospace',
            gfont: "Press+Start+2P:wght@400",
        },
    ];

    // --- THEME PRESETS (move `default: true` to change the fallback default theme) ---

    const BUILTIN_PRESETS = {
        "aurabox-v100": {
            label: "AuraBox v1.0.0",
            default: true,
            theme: {
                colorScheme: "dark",
                backgroundMode: "image",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: '"Nunito", system-ui, sans-serif',
                cornerRadius: 9,
                transparency: DEFAULT_TRANSPARENCY,
                blur: 10,
                timetableColorOpacity: 14,
                timetableHeadingMix: 59,
                canvas: "#0f1215",
                surface: "#151a1e",
                "surface-subtle": "#1d242a",
                "surface-elevated": "#293138",
                "surface-overlay": "#13171b",
                "surface-input": "#1c2126",
                "surface-disabled": "#111517",
                "border-subtle": "#293138",
                "text-heading": "#f3f5f7",
                "text-primary": "#e3e6e8",
                "text-secondary": "#abb3ba",
                "text-disabled": "#666666",
                accent: "#70a9db",
                "accent-subtle": "#213950",
                "accent-foreground": "#0f1215",
                selection: "#2969a3",
                "selection-foreground": "#ffffff",
                "scrollbar-track": "#171a1c",
                "scrollbar-thumb": "#3a4045",
                "scrollbar-thumb-hover": "#515a61",
                "scrollbar-thumb-active": "#68737d",
            },
            gradeTheme: [
                "#a6e3a1",
                "#94e2d5",
                "#74c7ec",
                "#89b4fa",
                "#f9e2af",
                "#fab387",
                "#eba0ac",
                "#f38ba8",
            ],
        },
        "aurabox-v031": {
            label: "AuraBox v0.3.1",
            theme: {
                colorScheme: "dark",
                backgroundMode: "image",
                backgroundImage:
                    "https://w.wallhaven.cc/full/ml/wallhaven-mlr9v8.jpg",
                fontFamily: "",
                cornerRadius: 0,
                transparency: "40",
                blur: 10,
                timetableColorOpacity: 11,
                timetableHeadingMix: 63,
                canvas: "#121113",
                surface: "#171519",
                "surface-subtle": "#201d23",
                "surface-elevated": "#2d2932",
                "surface-overlay": "#171519",
                "surface-input": "#211f23",
                "surface-disabled": "#141316",
                "border-subtle": "#2d2932",
                "text-heading": "#f5f3f7",
                "text-primary": "#e6e3e8",
                "text-secondary": "#b3abba",
                "text-disabled": "#666666",
                accent: "#a670db",
                "accent-subtle": "#382150",
                "accent-foreground": "#121113",
                selection: "#6629a3",
                "selection-foreground": "#ffffff",
                "scrollbar-track": "#1a191a",
                "scrollbar-thumb": "#403d42",
                "scrollbar-thumb-hover": "#59565d",
                "scrollbar-thumb-active": "#736f77",
            },
            gradeTheme: [
                "#a6e3a1",
                "#94e2d5",
                "#74c7ec",
                "#89b4fa",
                "#f9e2af",
                "#fab387",
                "#eba0ac",
                "#f38ba8",
            ],
        },
        "aurabox-v028": {
            label: "AuraBox v0.2.8",
            theme: {
                colorScheme: "dark",
                backgroundMode: "image",
                backgroundImage: "https://files.catbox.moe/hzkn8s.png",
                fontFamily: "",
                cornerRadius: 0,
                transparency: "40",
                blur: 10,
                timetableColorOpacity: 11,
                timetableHeadingMix: 63,
                canvas: "#0b0f14",
                surface: "#12161c",
                "surface-subtle": "#1a2029",
                "surface-elevated": "#2a313d",
                "surface-overlay": "#12161c",
                "surface-input": "#1c222b",
                "surface-disabled": "#12171d",
                "border-subtle": "#0b0f14",
                "text-heading": "#f0f4f8",
                "text-primary": "#d0d6e0",
                "text-secondary": "#a0a6b0",
                "text-disabled": "#5a6270",
                accent: "#82b3e8",
                "accent-subtle": "#1d3247",
                "accent-foreground": "#0b0f14",
                selection: "#3a7fc4",
                "selection-foreground": "#e6ecf2",
                "scrollbar-track": "#1f242c",
                "scrollbar-thumb": "#3b404c",
                "scrollbar-thumb-hover": "#424754",
                "scrollbar-thumb-active": "#494e5c",
            },
            gradeTheme: [
                "#82b3e8",
                "#5c91c0",
                "#3a6d99",
                "#325f87",
                "#2a5175",
                "#234463",
                "#1c3651",
                "#151f2f",
            ],
        },
        "aurabox-v024": {
            label: "AuraBox v0.2.4",
            theme: {
                colorScheme: "dark",
                backgroundMode: "image",
                backgroundImage: "https://files.catbox.moe/6td7jm.jpg",
                fontFamily: "",
                cornerRadius: 0,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 11,
                timetableHeadingMix: 63,
                canvas: "#0b0f14",
                surface: "#12161c",
                "surface-subtle": "#1a2029",
                "surface-elevated": "#2a313d",
                "surface-overlay": "#12161c",
                "surface-input": "#1c222b",
                "surface-disabled": "#12171d",
                "border-subtle": "#0b0f14",
                "text-heading": "#f0f4f8",
                "text-primary": "#d0d6e0",
                "text-secondary": "#a0a6b0",
                "text-disabled": "#5a6270",
                accent: "#82b3e8",
                "accent-subtle": "#1d3247",
                "accent-foreground": "#0b0f14",
                selection: "#3a7fc4",
                "selection-foreground": "#e6ecf2",
                "scrollbar-track": "#1f242c",
                "scrollbar-thumb": "#3b404c",
                "scrollbar-thumb-hover": "#424754",
                "scrollbar-thumb-active": "#494e5c",
            },
            gradeTheme: [
                "#82b3e8",
                "#5c91c0",
                "#3a6d99",
                "#325f87",
                "#2a5175",
                "#234463",
                "#1c3651",
                "#151f2f",
            ],
        },
        "catppuccin-latte": {
            label: "Catppuccin Latte (Light)",
            theme: {
                colorScheme: "light",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 10,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 16,
                timetableHeadingMix: 65,
                canvas: "#dce0e8",
                surface: "#eff1f5",
                "surface-subtle": "#e6e9ef",
                "surface-elevated": "#ccd0da",
                "surface-overlay": "#e6e9ef",
                "surface-input": "#ccd0da",
                "surface-disabled": "#dce0e8",
                "border-subtle": "#ccd0da",
                "text-heading": "#4c4f69",
                "text-primary": "#5c5f77",
                "text-secondary": "#6c6f85",
                "text-disabled": "#9ca0b0",
                accent: "#8839ef",
                "accent-subtle": "#bcc0cc",
                "accent-foreground": "#eff1f5",
                selection: "#acb0be",
                "selection-foreground": "#4c4f69",
                "scrollbar-track": "#e6e9ef",
                "scrollbar-thumb": "#ccd0da",
                "scrollbar-thumb-hover": "#bcc0cc",
                "scrollbar-thumb-active": "#acb0be",
            },
            gradeTheme: [
                "#40a02b",
                "#179299",
                "#209fb5",
                "#1e66f5",
                "#df8e1d",
                "#fe640b",
                "#e64553",
                "#d20f39",
            ],
        },
        "catppuccin-frappe": {
            label: "Catppuccin Frappé",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 10,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 16,
                timetableHeadingMix: 60,
                canvas: "#232634",
                surface: "#303446",
                "surface-subtle": "#292c3c",
                "surface-elevated": "#414559",
                "surface-overlay": "#292c3c",
                "surface-input": "#414559",
                "surface-disabled": "#232634",
                "border-subtle": "#414559",
                "text-heading": "#c6d0f5",
                "text-primary": "#b5bfe2",
                "text-secondary": "#a5adce",
                "text-disabled": "#737994",
                accent: "#ca9ee6",
                "accent-subtle": "#51576d",
                "accent-foreground": "#232634",
                selection: "#626880",
                "selection-foreground": "#c6d0f5",
                "scrollbar-track": "#292c3c",
                "scrollbar-thumb": "#414559",
                "scrollbar-thumb-hover": "#51576d",
                "scrollbar-thumb-active": "#626880",
            },
            gradeTheme: [
                "#a6d189",
                "#81c8be",
                "#85c1dc",
                "#8caaee",
                "#e5c890",
                "#ef9f76",
                "#ea999c",
                "#e78284",
            ],
        },
        "catppuccin-macchiato": {
            label: "Catppuccin Macchiato",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 10,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 16,
                timetableHeadingMix: 60,
                canvas: "#181926",
                surface: "#24273a",
                "surface-subtle": "#1e2030",
                "surface-elevated": "#363a4f",
                "surface-overlay": "#1e2030",
                "surface-input": "#363a4f",
                "surface-disabled": "#181926",
                "border-subtle": "#363a4f",
                "text-heading": "#cad3f5",
                "text-primary": "#b8c0e0",
                "text-secondary": "#a5adcb",
                "text-disabled": "#6e738d",
                accent: "#c6a0f6",
                "accent-subtle": "#494d64",
                "accent-foreground": "#181926",
                selection: "#5b6078",
                "selection-foreground": "#cad3f5",
                "scrollbar-track": "#1e2030",
                "scrollbar-thumb": "#363a4f",
                "scrollbar-thumb-hover": "#494d64",
                "scrollbar-thumb-active": "#5b6078",
            },
            gradeTheme: [
                "#a6da95",
                "#8bd5ca",
                "#7dc4e4",
                "#8aadf4",
                "#eed49f",
                "#f5a97f",
                "#ee99a0",
                "#ed8796",
            ],
        },
        "catppuccin-mocha": {
            label: "Catppuccin Mocha",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 10,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 16,
                timetableHeadingMix: 60,
                canvas: "#11111b",
                surface: "#1e1e2e",
                "surface-subtle": "#181825",
                "surface-elevated": "#313244",
                "surface-overlay": "#181825",
                "surface-input": "#313244",
                "surface-disabled": "#11111b",
                "border-subtle": "#313244",
                "text-heading": "#cdd6f4",
                "text-primary": "#bac2de",
                "text-secondary": "#a6adc8",
                "text-disabled": "#6c7086",
                accent: "#cba6f7",
                "accent-subtle": "#45475a",
                "accent-foreground": "#11111b",
                selection: "#585b70",
                "selection-foreground": "#cdd6f4",
                "scrollbar-track": "#181825",
                "scrollbar-thumb": "#313244",
                "scrollbar-thumb-hover": "#45475a",
                "scrollbar-thumb-active": "#585b70",
            },
            gradeTheme: [
                "#a6e3a1",
                "#94e2d5",
                "#74c7ec",
                "#89b4fa",
                "#f9e2af",
                "#fab387",
                "#eba0ac",
                "#f38ba8",
            ],
        },
        nord: {
            label: "Nord",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 8,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 18,
                timetableHeadingMix: 60,
                canvas: "#2e3440",
                surface: "#3b4252",
                "surface-subtle": "#434c5e",
                "surface-elevated": "#4c566a",
                "surface-overlay": "#2e3440",
                "surface-input": "#434c5e",
                "surface-disabled": "#2e3440",
                "border-subtle": "#4c566a",
                "text-heading": "#eceff4",
                "text-primary": "#e5e9f0",
                "text-secondary": "#d8dee9",
                "text-disabled": "#4c566a",
                accent: "#88c0d0",
                "accent-subtle": "#434c5e",
                "accent-foreground": "#2e3440",
                selection: "#4c566a",
                "selection-foreground": "#eceff4",
                "scrollbar-track": "#2e3440",
                "scrollbar-thumb": "#434c5e",
                "scrollbar-thumb-hover": "#4c566a",
                "scrollbar-thumb-active": "#5e81ac",
            },
            gradeTheme: [
                "#a3be8c",
                "#8fbcbb",
                "#88c0d0",
                "#81a1c1",
                "#ebcb8b",
                "#d08770",
                "#bf616a",
                "#bf616a",
            ],
        },
        "nord-light": {
            label: "Nord Light",
            theme: {
                colorScheme: "light",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 8,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 18,
                timetableHeadingMix: 65,
                canvas: "#d8dee9",
                surface: "#eceff4",
                "surface-subtle": "#e5e9f0",
                "surface-elevated": "#d8dee9",
                "surface-overlay": "#e5e9f0",
                "surface-input": "#d8dee9",
                "surface-disabled": "#d8dee9",
                "border-subtle": "#d8dee9",
                "text-heading": "#2e3440",
                "text-primary": "#3b4252",
                "text-secondary": "#4c566a",
                "text-disabled": "#9099aa",
                accent: "#5e81ac",
                "accent-subtle": "#d8dee9",
                "accent-foreground": "#eceff4",
                selection: "#d8dee9",
                "selection-foreground": "#2e3440",
                "scrollbar-track": "#e5e9f0",
                "scrollbar-thumb": "#d8dee9",
                "scrollbar-thumb-hover": "#c5cedc",
                "scrollbar-thumb-active": "#81a1c1",
            },
            gradeTheme: [
                "#a3be8c",
                "#8fbcbb",
                "#5e81ac",
                "#81a1c1",
                "#ebcb8b",
                "#d08770",
                "#bf616a",
                "#bf616a",
            ],
        },
        "kanagawa-wave": {
            label: "Kanagawa Wave",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 8,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 18,
                timetableHeadingMix: 60,
                canvas: "#16161d",
                surface: "#1f1f28",
                "surface-subtle": "#181820",
                "surface-elevated": "#2a2a37",
                "surface-overlay": "#181820",
                "surface-input": "#2a2a37",
                "surface-disabled": "#16161d",
                "border-subtle": "#363646",
                "text-heading": "#dcd7ba",
                "text-primary": "#c8c093",
                "text-secondary": "#a6a69c",
                "text-disabled": "#727169",
                accent: "#7e9cd8",
                "accent-subtle": "#2d4f67",
                "accent-foreground": "#16161d",
                selection: "#363646",
                "selection-foreground": "#dcd7ba",
                "scrollbar-track": "#181820",
                "scrollbar-thumb": "#2a2a37",
                "scrollbar-thumb-hover": "#363646",
                "scrollbar-thumb-active": "#54546d",
            },
            gradeTheme: [
                "#98bb6c",
                "#7aa89f",
                "#7fb4ca",
                "#7e9cd8",
                "#e6c384",
                "#ffa066",
                "#e46876",
                "#ff5d62",
            ],
        },
        "kanagawa-dragon": {
            label: "Kanagawa Dragon",
            theme: {
                colorScheme: "dark",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 8,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 18,
                timetableHeadingMix: 60,
                canvas: "#0d0c0c",
                surface: "#181616",
                "surface-subtle": "#12120f",
                "surface-elevated": "#282727",
                "surface-overlay": "#12120f",
                "surface-input": "#282727",
                "surface-disabled": "#0d0c0c",
                "border-subtle": "#393836",
                "text-heading": "#c5c9c5",
                "text-primary": "#a6a69c",
                "text-secondary": "#9e9b93",
                "text-disabled": "#625e5a",
                accent: "#8ba4b0",
                "accent-subtle": "#393836",
                "accent-foreground": "#0d0c0c",
                selection: "#393836",
                "selection-foreground": "#c5c9c5",
                "scrollbar-track": "#12120f",
                "scrollbar-thumb": "#282727",
                "scrollbar-thumb-hover": "#393836",
                "scrollbar-thumb-active": "#625e5a",
            },
            gradeTheme: [
                "#87a987",
                "#8ea4a2",
                "#8ba4b0",
                "#8992a7",
                "#c4b28a",
                "#b6927b",
                "#c4746e",
                "#c4746e",
            ],
        },
        "kanagawa-lotus": {
            label: "Kanagawa Lotus (Light)",
            theme: {
                colorScheme: "light",
                backgroundMode: "solid",
                backgroundImage: DEFAULT_WALLPAPER,
                fontFamily: "",
                cornerRadius: 8,
                transparency: "ff",
                blur: 0,
                timetableColorOpacity: 18,
                timetableHeadingMix: 65,
                canvas: "#e7dba0",
                surface: "#f2ecbc",
                "surface-subtle": "#e5ddb0",
                "surface-elevated": "#dcd5ac",
                "surface-overlay": "#e5ddb0",
                "surface-input": "#e5ddb0",
                "surface-disabled": "#e7dba0",
                "border-subtle": "#dcd5ac",
                "text-heading": "#545464",
                "text-primary": "#43436c",
                "text-secondary": "#716e61",
                "text-disabled": "#8a8980",
                accent: "#4d699b",
                "accent-subtle": "#d5cea3",
                "accent-foreground": "#f2ecbc",
                selection: "#d5cea3",
                "selection-foreground": "#545464",
                "scrollbar-track": "#e5ddb0",
                "scrollbar-thumb": "#dcd5ac",
                "scrollbar-thumb-hover": "#d5cea3",
                "scrollbar-thumb-active": "#b8b18a",
            },
            gradeTheme: [
                "#6f894e",
                "#597b75",
                "#4d699b",
                "#4d699b",
                "#77713f",
                "#cc6d00",
                "#c84053",
                "#c84053",
            ],
        },
    };

    function getDefaultPreset() {
        const entries = Object.values(BUILTIN_PRESETS);
        return entries.find((p) => p.default === true) || entries[0];
    }

    let theme = { ...getDefaultPreset().theme };
    let gradeTheme = [...getDefaultPreset().gradeTheme];

    const styleElement = document.createElement("style");
    styleElement.id = "aurabox-styles";
    const fontLinkElement = document.createElement("link");
    fontLinkElement.id = "aurabox-google-font";
    fontLinkElement.rel = "stylesheet";

    // --- FONT LOADER ---

    function syncGoogleFont(fontStack) {
        const clean = sanitizeFontFamily(fontStack).toLowerCase();
        const preset = FONT_PRESETS.find(
            (f) =>
                f.gfont &&
                clean.includes(
                    f.stack.split(",")[0].replace(/"/g, "").toLowerCase(),
                ),
        );
        if (preset) {
            const href = `https://fonts.googleapis.com/css2?family=${preset.gfont}&display=swap`;
            if (fontLinkElement.href !== href) fontLinkElement.href = href;
            if (!fontLinkElement.parentNode)
                (document.head || document.documentElement).appendChild(
                    fontLinkElement,
                );
        } else if (fontLinkElement.parentNode) {
            fontLinkElement.remove();
        }
    }

    // --- PAGE CONTEXT & DOM OBSERVER ---

    function detectPageContext() {
        const path = location.pathname.toLowerCase();
        let page = "other";
        if (path.startsWith("/learning/classes")) page = "classes";
        else if (path.startsWith("/learning/grades")) page = "grades";
        else if (path.startsWith("/eportfolio")) page = "eportfolio";
        else if (path.startsWith("/homepage")) page = "homepage";
        else if (path.startsWith("/timetable")) page = "timetable";
        else if (path.startsWith("/calendar")) page = "calendar";
        else if (path.startsWith("/news")) page = "news";

        const locked =
            page === "classes" ||
            page === "timetable" ||
            page === "calendar" ||
            page === "news";
        const isFullyTransparent =
            theme.backgroundMode !== "solid" &&
            normalizeAlpha(theme.transparency) === "00";
        const root = document.documentElement;
        root.setAttribute("data-aurabox-page", page);
        root.setAttribute(
            "data-aurabox-bg-mode",
            theme.backgroundMode === "solid" ? "solid" : "image",
        );
        root.setAttribute("data-aurabox-scheme", resolveColorScheme(theme));
        root.setAttribute(
            "data-aurabox-rounded",
            clampCornerRadius(theme.cornerRadius) > 0 ? "true" : "false",
        );
        root.setAttribute(
            "data-aurabox-transparent",
            isFullyTransparent ? "true" : "false",
        );
        if (locked) root.setAttribute("data-aurabox-locked", "true");
        else root.removeAttribute("data-aurabox-locked");
        return page;
    }

    const readyCallbacks = [];
    let readyListenerAttached = false;
    function onDomReady(fn) {
        if (document.readyState !== "loading") {
            fn();
            return;
        }
        readyCallbacks.push(fn);
        if (!readyListenerAttached) {
            readyListenerAttached = true;
            document.addEventListener(
                "DOMContentLoaded",
                () => {
                    while (readyCallbacks.length) readyCallbacks.shift()();
                },
                { once: true },
            );
        }
    }

    const domHandlers = [];
    let rootObserverStarted = false;
    function registerDomHandler(handler) {
        domHandlers.push(handler);
        if (rootObserverStarted) return;
        rootObserverStarted = true;
        new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.type === "childList") {
                    for (const n of m.addedNodes)
                        if (n instanceof HTMLElement)
                            for (const fn of domHandlers) fn(n);
                } else if (
                    m.type === "attributes" &&
                    m.target instanceof HTMLElement
                ) {
                    const t = m.target;
                    if (
                        (t.classList?.contains("fc-event") ||
                            t.classList?.contains("timetable-subject")) &&
                        t.style.backgroundColor &&
                        t.style.backgroundColor !== t.dataset.auraboxAppliedBg
                    ) {
                        for (const fn of domHandlers) fn(t);
                    }
                }
            }
        }).observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["style"],
        });
    }
    const runAllDomHandlers = (root = document) =>
        domHandlers.forEach((fn) => fn(root));

    // --- UPDATE CHECKER ---

    function parseVersionParts(v) {
        return String(v || "")
            .replace(/^v/i, "")
            .split(/[^0-9]+/)
            .filter(Boolean)
            .map(Number);
    }
    function isNewerVersion(cur, lat) {
        cur = String(cur || "").trim();
        lat = String(lat || "").trim();
        if (!lat || cur === lat) return false;
        const ca = /alpha/i.test(cur),
            la = /alpha/i.test(lat);
        if (ca && !la) return true;
        if (!ca && la) return false;
        const cp = parseVersionParts(cur),
            lp = parseVersionParts(lat);
        for (let i = 0; i < Math.max(cp.length, lp.length); i++) {
            const a = cp[i] || 0,
                b = lp[i] || 0;
            if (b > a) return true;
            if (b < a) return false;
        }
        return false;
    }
    function showUpdatePopup(latestVersion) {
        onDomReady(() => {
            if (
                !document.body ||
                document.getElementById("aurabox-update-overlay")
            )
                return;
            const o = document.createElement("div");
            o.id = "aurabox-update-overlay";
            o.style.cssText =
                "position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:10002;display:flex;justify-content:center;align-items:center;";
            o.innerHTML = `<div id="aurabox-update-popup"><span><strong>AuraBox ${latestVersion}</strong> is out! (You have ${VERSION})</span><button id="aurabox-update-link" type="button" style="margin-left:8px;padding:4px 12px;font-weight:600;cursor:pointer;">Update</button><button id="aurabox-update-dismiss" type="button" style="margin-left:6px;padding:4px 10px;cursor:pointer;">Later</button></div>`;
            document.body.appendChild(o);
            document.getElementById("aurabox-update-link").onclick = () =>
                window.open(RELEASES_URL, "_blank", "noopener,noreferrer");
            document.getElementById("aurabox-update-dismiss").onclick = () =>
                o.remove();
            o.onclick = (e) => {
                if (e.target === o) o.remove();
            };
        });
    }
    function checkForUpdates() {
        GM_xmlhttpRequest({
            method: "GET",
            url: `${VERSION_CHECK_URL}?t=${Date.now()}`,
            onload: (res) => {
                if (res.status >= 200 && res.status < 300) {
                    const lat = (res.responseText || "").trim();
                    if (isNewerVersion(VERSION, lat)) showUpdatePopup(lat);
                }
            },
        });
    }

    // --- COLOR & CONTRAST MATH ---

    function rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b),
            min = Math.min(r, g, b);
        let h = 0,
            s = 0,
            l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h /= 6;
        }
        return [h * 360, s, l];
    }
    function hslToHex(h, s, l) {
        l /= 100;
        const a = (s * Math.min(l, 1 - l)) / 100;
        const f = (n) => {
            const k = (n + h / 30) % 12;
            return Math.round(
                255 * (l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)),
            )
                .toString(16)
                .padStart(2, "0");
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }
    function hexToRgb(hex) {
        if (typeof hex !== "string") return [130, 179, 232];
        const c = hex.trim().replace("#", "");
        if (c.length < 6) return [130, 179, 232];
        const r = parseInt(c.slice(0, 2), 16),
            g = parseInt(c.slice(2, 4), 16),
            b = parseInt(c.slice(4, 6), 16);
        return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)
            ? [130, 179, 232]
            : [r, g, b];
    }
    function rgbToHex(r, g, b) {
        const c = (n) =>
            Math.max(0, Math.min(255, Math.round(n)))
                .toString(16)
                .padStart(2, "0");
        return `#${c(r)}${c(g)}${c(b)}`;
    }
    function relativeLuminance(rgb) {
        const f = (v) => {
            const c = v / 255;
            return c <= 0.03928
                ? c / 12.92
                : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
    }
    function contrastRatio(a, b) {
        const l1 = relativeLuminance(a),
            l2 = relativeLuminance(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }
    function blendRgb(fg, bg, a) {
        return [
            fg[0] * a + bg[0] * (1 - a),
            fg[1] * a + bg[1] * (1 - a),
            fg[2] * a + bg[2] * (1 - a),
        ];
    }
    function resolveColorScheme(t) {
        return t?.colorScheme === "light" || t?.colorScheme === "dark"
            ? t.colorScheme
            : relativeLuminance(hexToRgb(toSolidHex(t?.canvas || "#121113"))) >
                0.45
              ? "light"
              : "dark";
    }
    function ensureReadableGradeFg(hex, bgRgb, scheme) {
        const base = hexToRgb(hex);
        if (contrastRatio(base, bgRgb) >= 4.5) return toSolidHex(hex);
        const bgLum = relativeLuminance(bgRgb);
        const tgt =
            bgLum > 0.35
                ? [24, 24, 34]
                : scheme === "light"
                  ? [28, 30, 42]
                  : [245, 243, 247];
        for (let s = 0.15; s <= 1; s += 0.15) {
            const m = blendRgb(tgt, base, s);
            if (contrastRatio(m, bgRgb) >= 4.5)
                return rgbToHex(m[0], m[1], m[2]);
        }
        return rgbToHex(tgt[0], tgt[1], tgt[2]);
    }
    const applyAlphaToHex = (h, a) =>
        typeof h === "string" &&
        /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(h.trim())
            ? h.trim().slice(0, 7) + a
            : h;
    const toSolidHex = (h) =>
        typeof h === "string" &&
        /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(h.trim())
            ? h.trim().slice(0, 7)
            : h || "#121113";
    const hexAlphaToPercent = (a) => {
        const p = parseInt(String(a ?? DEFAULT_TRANSPARENCY), 16);
        return Number.isNaN(p)
            ? 25
            : Math.max(0, Math.min(100, Math.round((p / 255) * 100)));
    };
    const percentToHexAlpha = (p) =>
        Math.round((Math.max(0, Math.min(100, Number(p) || 0)) / 100) * 255)
            .toString(16)
            .padStart(2, "0");
    const normalizeAlpha = (a) =>
        /^[0-9a-fA-F]{2}$/.test(String(a))
            ? String(a).toLowerCase()
            : DEFAULT_TRANSPARENCY;
    const getSurfaceAlphaFloat = () =>
        theme.backgroundMode === "solid"
            ? 1
            : parseInt(normalizeAlpha(theme.transparency), 16) / 255;
    const clampCornerRadius = (v) => {
        const n = Number(v);
        return Number.isNaN(n) ? 0 : Math.max(0, Math.min(24, Math.round(n)));
    };
    const sanitizeFontFamily = (raw) =>
        String(raw || "")
            .replace(/[;{}<>]/g, "")
            .trim();

    // --- THEME NORMALIZATION & STORAGE ---
    let savedThemeSkipped = false;

    const normalizeVersionStr = (v) =>
        String(v ?? "")
            .trim()
            .replace(/^v/i, "");
    const escapeHtmlText = (s) =>
        String(s ?? "").replace(/[^0-9a-zA-Z._\s-]/g, "");

    function resolveSchemaVersion(rawSchema, fallbackVersion) {
        if (
            rawSchema !== undefined &&
            rawSchema !== null &&
            String(rawSchema).trim() !== ""
        ) {
            const s = normalizeVersionStr(rawSchema);
            if (s === "3") return "1.0";
            return s;
        }
        if (
            fallbackVersion !== undefined &&
            fallbackVersion !== null &&
            String(fallbackVersion).trim() !== ""
        ) {
            return normalizeVersionStr(fallbackVersion);
        }
        return "legacy";
    }

    function showConfirmApplyPopup({
        overlayId,
        popupId,
        title,
        message,
        onApply,
        onCancel,
    }) {
        onDomReady(() => {
            if (!document.body || document.getElementById(overlayId)) return;
            const o = document.createElement("div");
            o.id = overlayId;
            o.style.cssText =
                "position:fixed;inset:0;padding:12px;box-sizing:border-box;background:rgba(0,0,0,0.65);z-index:10002;display:flex;justify-content:center;align-items:center;";
            o.innerHTML = `<div id="${popupId}">
                <div class="aurabox-popup-title"><strong>${title}</strong></div>
                <div class="aurabox-popup-body">${message}</div>
                <div class="aurabox-popup-actions">
                    <button type="button" class="aurabox-popup-cancel">Don't Apply</button>
                    <button type="button" class="aurabox-popup-apply">Apply</button>
                </div>
            </div>`;
            document.body.appendChild(o);
            const cancel = () => {
                o.remove();
                if (typeof onCancel === "function") onCancel();
            };
            o.querySelector(".aurabox-popup-cancel").onclick = cancel;
            o.querySelector(".aurabox-popup-apply").onclick = () => {
                o.remove();
                if (typeof onApply === "function") onApply();
            };
            o.onclick = (e) => {
                if (e.target === o) cancel();
            };
        });
    }

    function showSchemaMismatchPopup(
        detectedSchema,
        { source = "saved", detectedVersion = "", onApply, onCancel } = {},
    ) {
        const safeSchema = escapeHtmlText(detectedSchema || "legacy");
        const curSchema = escapeHtmlText(SCHEMA_VERSION);
        const safeVer = escapeHtmlText(detectedVersion);
        const curVer = escapeHtmlText(normalizeVersionStr(VERSION));
        const label =
            source === "import" ? "The imported theme" : "Your saved theme";
        const verNote =
            safeVer && safeVer !== curVer
                ? ` (AuraBox <strong>v${safeVer}</strong> → <strong>v${curVer}</strong>)`
                : "";
        showConfirmApplyPopup({
            overlayId: "aurabox-schema-overlay",
            popupId: "aurabox-schema-popup",
            title: "Schema Mismatch",
            message: `${label} uses schema <strong>v${safeSchema}</strong>, but AuraBox expects <strong>v${curSchema}</strong>${verNote}. Apply and convert it?`,
            onApply,
            onCancel,
        });
    }

    function showVersionMismatchPopup(
        detectedVersion,
        { source = "saved", onApply, onCancel } = {},
    ) {
        const safeVer = escapeHtmlText(detectedVersion || "unknown");
        const curVer = escapeHtmlText(normalizeVersionStr(VERSION));
        const label =
            source === "import" ? "The imported theme" : "Your saved theme";
        showConfirmApplyPopup({
            overlayId: "aurabox-version-overlay",
            popupId: "aurabox-version-popup",
            title: "Version Mismatch",
            message: `${label} was created with AuraBox <strong>v${safeVer}</strong> (you have <strong>v${curVer}</strong>). Apply it anyway?`,
            onApply,
            onCancel,
        });
    }

    function normalizeGrades(raw, fb) {
        if (Array.isArray(raw)) {
            const v = raw
                .filter((c) => typeof c === "string")
                .map((c) => toSolidHex(c.trim()))
                .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c));
            if (v.length) return v;
        }
        return [...fb];
    }

    function normalizeTheme(raw = {}) {
        const fb = getDefaultPreset().theme;
        const pc = (ks, fallback) => {
            for (const k of ks)
                if (typeof raw[k] === "string" && raw[k].trim())
                    return toSolidHex(raw[k]);
            return fallback;
        };
        const pn = (ks, fallback) => {
            for (const k of ks)
                if (
                    raw[k] !== undefined &&
                    raw[k] !== null &&
                    !Number.isNaN(Number(raw[k]))
                )
                    return Number(raw[k]);
            return fallback;
        };
        const canvas = pc(["canvas", "background"], fb["canvas"]);
        const elevated = pc(
            ["surface-elevated", "background_lighter"],
            fb["surface-elevated"],
        );
        return {
            colorScheme:
                raw.colorScheme === "light" || raw.colorScheme === "dark"
                    ? raw.colorScheme
                    : relativeLuminance(hexToRgb(canvas)) > 0.45
                      ? "light"
                      : "dark",
            backgroundMode: raw.backgroundMode === "solid" ? "solid" : "image",
            backgroundImage:
                typeof raw.backgroundImage === "string" &&
                raw.backgroundImage.trim()
                    ? raw.backgroundImage.trim()
                    : fb.backgroundImage,
            fontFamily: sanitizeFontFamily(raw.fontFamily ?? ""),
            cornerRadius: clampCornerRadius(
                pn(["cornerRadius"], fb.cornerRadius),
            ),
            transparency: normalizeAlpha(raw.transparency ?? fb.transparency),
            blur: pn(["blur", "blur_amount"], fb.blur),
            timetableColorOpacity: pn(
                ["timetableColorOpacity"],
                fb.timetableColorOpacity,
            ),
            timetableHeadingMix: pn(
                ["timetableHeadingMix"],
                fb.timetableHeadingMix,
            ),
            canvas: canvas,
            surface: pc(["surface", "tableBg"], fb["surface"]),
            "surface-subtle": pc(
                ["surface-subtle", "background_light", "tableHeader"],
                fb["surface-subtle"],
            ),
            "surface-elevated": elevated,
            "surface-overlay": pc(
                ["surface-overlay", "surface"],
                fb["surface-overlay"],
            ),
            "surface-input": pc(
                ["surface-input", "inputBg"],
                fb["surface-input"],
            ),
            "surface-disabled": pc(
                ["surface-disabled", "inputDisabled"],
                fb["surface-disabled"],
            ),
            "border-subtle": pc(["border-subtle"], elevated),
            "text-heading": pc(["text-heading", "heading"], fb["text-heading"]),
            "text-primary": pc(["text-primary", "text"], fb["text-primary"]),
            "text-secondary": pc(
                ["text-secondary", "secondaryText"],
                fb["text-secondary"],
            ),
            "text-disabled": pc(["text-disabled"], fb["text-disabled"]),
            accent: pc(["accent"], fb["accent"]),
            "accent-subtle": pc(
                ["accent-subtle", "accent_darker"],
                fb["accent-subtle"],
            ),
            "accent-foreground": pc(["accent-foreground"], canvas),
            selection: pc(["selection", "selectionBg"], fb["selection"]),
            "selection-foreground": pc(
                ["selection-foreground", "selectionText"],
                fb["selection-foreground"],
            ),
            "scrollbar-track": pc(
                ["scrollbar-track", "scroll_track"],
                fb["scrollbar-track"],
            ),
            "scrollbar-thumb": pc(
                ["scrollbar-thumb", "scroll_thumb"],
                fb["scrollbar-thumb"],
            ),
            "scrollbar-thumb-hover": pc(
                ["scrollbar-thumb-hover", "scroll_thumb_hover"],
                fb["scrollbar-thumb-hover"],
            ),
            "scrollbar-thumb-active": pc(
                ["scrollbar-thumb-active", "scroll_thumb_active"],
                fb["scrollbar-thumb-active"],
            ),
        };
    }
    function loadSavedTheme() {
        const def = getDefaultPreset();
        const saved = GM_getValue("AuraBoxTheme", null);
        if (!saved || !saved.theme || typeof saved.theme !== "object") {
            theme = { ...def.theme };
            gradeTheme = [...def.gradeTheme];
            return;
        }

        const nextTheme = normalizeTheme(saved.theme);
        const nextGrades = normalizeGrades(saved.gradeTheme, def.gradeTheme);
        const detectedSchema = resolveSchemaVersion(
            saved.schemaVersion ?? saved.theme.schemaVersion,
            saved.version,
        );
        const detectedVersion = normalizeVersionStr(saved.version);
        const curVersion = normalizeVersionStr(VERSION);
        const schemaMismatch =
            detectedSchema !== normalizeVersionStr(SCHEMA_VERSION);
        const versionMismatch =
            Boolean(detectedVersion) && detectedVersion !== curVersion;

        if ((schemaMismatch || versionMismatch) && savedThemeSkipped) {
            theme = { ...def.theme };
            gradeTheme = [...def.gradeTheme];
            return;
        }

        const commit = () => {
            savedThemeSkipped = false;
            theme = nextTheme;
            gradeTheme = nextGrades;
            saveTheme();
            applyTheme();
            showNotification("Theme converted and saved.");
        };
        const skip = () => {
            savedThemeSkipped = true;
            showNotification("Kept default theme for this session.");
        };

        if (schemaMismatch) {
            theme = { ...def.theme };
            gradeTheme = [...def.gradeTheme];
            showSchemaMismatchPopup(detectedSchema, {
                source: "saved",
                detectedVersion,
                onApply: commit,
                onCancel: skip,
            });
            return;
        }

        if (versionMismatch) {
            theme = { ...def.theme };
            gradeTheme = [...def.gradeTheme];
            showVersionMismatchPopup(detectedVersion, {
                source: "saved",
                onApply: commit,
                onCancel: skip,
            });
            return;
        }

        savedThemeSkipped = false;
        theme = nextTheme;
        gradeTheme = nextGrades;
    }

    const saveTheme = () => {
        savedThemeSkipped = false;
        GM_setValue("AuraBoxTheme", {
            schemaVersion: SCHEMA_VERSION,
            theme,
            gradeTheme,
            version: VERSION,
            timestamp: new Date().toISOString(),
        });
    };
    function applyPreset(key, cb) {
        const p = BUILTIN_PRESETS[key];
        if (!p) return;
        theme = normalizeTheme({
            ...p.theme,
            fontFamily: p.theme.fontFamily || theme.fontFamily || "",
            backgroundImage: p.theme.backgroundImage || theme.backgroundImage,
        });
        gradeTheme = [...p.gradeTheme];
        saveTheme();
        applyTheme();
        if (cb) cb();
        showNotification(`Applied ${p.label}.`);
    }
    function generateThemeFromImage(imageUrl, mode = "dark", cb) {
        if (typeof mode === "function") {
            cb = mode;
            mode = "dark";
        }
        const scheme = mode === "light" ? "light" : "dark";
        const url = (imageUrl || "").trim();
        if (!url) {
            showNotification("Background URL cannot be empty.", true);
            return;
        }
        showNotification(`Generating ${scheme} theme from image...`, false);
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = url;
        img.onload = () => {
            try {
                const c = document.createElement("canvas"),
                    ctx = c.getContext("2d");
                c.width = 100;
                c.height = Math.max(
                    1,
                    Math.round(100 * (img.height / img.width)),
                );
                ctx.drawImage(img, 0, 0, c.width, c.height);
                const d = ctx.getImageData(0, 0, c.width, c.height).data;
                let r = 0,
                    g = 0,
                    b = 0,
                    cnt = 0;
                for (let i = 0; i < d.length; i += 4)
                    if (d[i + 3] > 128) {
                        r += d[i];
                        g += d[i + 1];
                        b += d[i + 2];
                        cnt++;
                    }
                if (!cnt) throw new Error("Empty image");
                const [h, s] = rgbToHsl(
                    Math.floor(r / cnt),
                    Math.floor(g / cnt),
                    Math.floor(b / cnt),
                );
                const def = getDefaultPreset();
                const nextTransparency =
                    theme.transparency === "ff"
                        ? DEFAULT_TRANSPARENCY
                        : theme.transparency;
                const nextBlur =
                    theme.blur === 0 ? def.theme.blur || 10 : theme.blur;
                if (scheme === "light") {
                    const bgSat = Math.min(s * 100, 26),
                        accSat = Math.max(Math.min(s * 100, 82), 55);
                    const ch = hslToHex(h, bgSat * 0.6, 88),
                        eh = hslToHex(h, bgSat * 0.55, 85);
                    const acc = hslToHex(h, accSat, 40);
                    const accFg =
                        contrastRatio([255, 255, 255], hexToRgb(acc)) >= 4.5
                            ? "#ffffff"
                            : hslToHex(h, 22, 12);
                    theme = {
                        ...theme,
                        schemaVersion: SCHEMA_VERSION,
                        colorScheme: "light",
                        backgroundMode: "image",
                        backgroundImage: url,
                        transparency: nextTransparency,
                        blur: nextBlur,
                        canvas: ch,
                        surface: hslToHex(h, bgSat * 0.5, 95),
                        "surface-subtle": hslToHex(h, bgSat * 0.55, 91),
                        "surface-elevated": eh,
                        "surface-overlay": hslToHex(h, bgSat * 0.45, 96),
                        "surface-input": hslToHex(h, bgSat * 0.5, 87),
                        "surface-disabled": hslToHex(h, bgSat * 0.4, 89),
                        "border-subtle": eh,
                        "text-heading": hslToHex(h, 22, 16),
                        "text-primary": hslToHex(h, 16, 26),
                        "text-secondary": hslToHex(h, 12, 42),
                        "text-disabled": hslToHex(h, 8, 62),
                        accent: acc,
                        "accent-subtle": hslToHex(h, bgSat * 0.9, 80),
                        "accent-foreground": accFg,
                        selection: hslToHex(h, accSat * 0.55, 76),
                        "selection-foreground": hslToHex(h, 22, 16),
                        "scrollbar-track": hslToHex(h, bgSat * 0.35, 91),
                        "scrollbar-thumb": hslToHex(h, bgSat * 0.35, 76),
                        "scrollbar-thumb-hover": hslToHex(h, bgSat * 0.35, 64),
                        "scrollbar-thumb-active": hslToHex(h, bgSat * 0.35, 52),
                    };
                    gradeTheme = [
                        ...(BUILTIN_PRESETS["catppuccin-latte"]?.gradeTheme ||
                            def.gradeTheme),
                    ];
                } else {
                    const bgSat = Math.min(s * 100, 30),
                        accSat = Math.max(s * 100, 60);
                    const ch = hslToHex(h, bgSat * 0.6, 7),
                        eh = hslToHex(h, bgSat * 0.5, 19);
                    theme = {
                        ...theme,
                        schemaVersion: SCHEMA_VERSION,
                        colorScheme: "dark",
                        backgroundMode: "image",
                        backgroundImage: url,
                        transparency: nextTransparency,
                        blur: nextBlur,
                        canvas: ch,
                        surface: hslToHex(h, bgSat * 0.6, 10),
                        "surface-subtle": hslToHex(h, bgSat * 0.6, 14),
                        "surface-elevated": eh,
                        "surface-overlay": hslToHex(h, bgSat * 0.6, 9),
                        "surface-input": hslToHex(h, bgSat * 0.5, 13),
                        "surface-disabled": hslToHex(h, bgSat * 0.5, 8),
                        "border-subtle": eh,
                        "text-heading": hslToHex(h, 20, 96),
                        "text-primary": hslToHex(h, 10, 90),
                        "text-secondary": hslToHex(h, 10, 70),
                        "text-disabled": "#666666",
                        accent: hslToHex(h, accSat, 65),
                        "accent-subtle": hslToHex(h, accSat * 0.7, 22),
                        "accent-foreground": ch,
                        selection: hslToHex(h, accSat, 40),
                        "selection-foreground": "#ffffff",
                        "scrollbar-track": hslToHex(h, bgSat * 0.3, 10),
                        "scrollbar-thumb": hslToHex(h, bgSat * 0.3, 25),
                        "scrollbar-thumb-hover": hslToHex(h, bgSat * 0.3, 35),
                        "scrollbar-thumb-active": hslToHex(h, bgSat * 0.3, 45),
                    };
                    gradeTheme = [...def.gradeTheme];
                }
                saveTheme();
                applyTheme();
                if (cb) cb();
                showNotification(
                    `${scheme === "light" ? "Light" : "Dark"} theme generated and applied!`,
                );
            } catch (e) {
                console.error(e);
                showNotification(
                    "Could not read image data (CORS restriction likely).",
                    true,
                );
            }
        };
        img.onerror = () => showNotification("Failed to load image URL.", true);
    }
    function exportTheme() {
        const a = document.createElement("a");
        a.href =
            "data:application/json;charset=utf-8," +
            encodeURIComponent(
                JSON.stringify(
                    {
                        schemaVersion: SCHEMA_VERSION,
                        theme,
                        gradeTheme,
                        version: VERSION,
                        exportDate: new Date().toISOString(),
                    },
                    null,
                    2,
                ),
            );
        a.download = `AuraBox-theme-${new Date().toISOString().split("T")[0]}.json`;
        a.click();
    }

    function importTheme(cb) {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = ".json,application/json";
        inp.onchange = (e) => {
            const f = e.target.files[0];
            if (!f) return;
            const rd = new FileReader();
            rd.onload = (ev) => {
                try {
                    const data = JSON.parse(ev.target.result);
                    const src =
                        data?.theme ||
                        data?.colors ||
                        (data?.canvas || data?.surface || data?.background
                            ? data
                            : null);
                    if (!src) throw new Error("No valid theme colors");
                    const nextTheme = normalizeTheme(src);
                    const nextGrades = normalizeGrades(
                        data.gradeTheme,
                        gradeTheme,
                    );
                    const detectedSchema = resolveSchemaVersion(
                        data?.schemaVersion ?? src?.schemaVersion,
                        data?.version,
                    );
                    const detectedVersion = normalizeVersionStr(data?.version);
                    const curVersion = normalizeVersionStr(VERSION);
                    const schemaMismatch =
                        detectedSchema !== normalizeVersionStr(SCHEMA_VERSION);
                    const versionMismatch =
                        Boolean(detectedVersion) &&
                        detectedVersion !== curVersion;

                    const commit = () => {
                        theme = nextTheme;
                        gradeTheme = nextGrades;
                        saveTheme();
                        applyTheme();
                        if (cb) cb();
                        showNotification("Theme imported and applied!");
                    };
                    const cancel = () => {
                        showNotification("Import cancelled.");
                    };

                    if (schemaMismatch) {
                        showSchemaMismatchPopup(detectedSchema, {
                            source: "import",
                            detectedVersion,
                            onApply: commit,
                            onCancel: cancel,
                        });
                        return;
                    }
                    if (versionMismatch) {
                        showVersionMismatchPopup(detectedVersion, {
                            source: "import",
                            onApply: commit,
                            onCancel: cancel,
                        });
                        return;
                    }
                    commit();
                } catch (err) {
                    console.error(err);
                    showNotification("Invalid theme file format.", true);
                }
            };
            rd.readAsText(f);
        };
        inp.click();
    }
    function resetTheme() {
        if (confirm("Reset AuraBox to default theme?")) {
            GM_setValue("AuraBoxTheme", null);
            window.location.reload();
        }
    }

    // --- SETTINGS MODAL ---

    function openThemeModal() {
        if (!document.body || document.getElementById("aurabox-modal-overlay"))
            return;
        const o = document.createElement("div");
        o.id = "aurabox-modal-overlay";
        o.style.cssText =
            "position:fixed;inset:0;padding:12px;box-sizing:border-box;background:rgba(0,0,0,0.65);z-index:10001;display:flex;justify-content:center;align-items:center;";
        const pOpts = Object.entries(BUILTIN_PRESETS)
            .map(
                ([k, p]) =>
                    `<option value="${k}">${p.label}${p.default ? " (Default)" : ""}</option>`,
            )
            .join("");
        const fOpts = FONT_PRESETS.map(
            (f) => `<option value="${f.id}">${f.label}</option>`,
        ).join("");
        o.innerHTML = `<div id="aurabox-modal">
            <div class="aurabox-modal-header">
                <strong>AuraBox ${VERSION}</strong>
                <button id="aurabox-close-btn" type="button" aria-label="Close">✕</button>
            </div>
            <div class="aurabox-field">
                <label for="aurabox-preset-select">Theme Preset</label>
                <div class="aurabox-preset-row">
                    <select id="aurabox-preset-select"><option value="" disabled selected>Choose a preset...</option>${pOpts}</select>
                    <button id="aurabox-preset-apply" type="button">Apply</button>
                </div>
            </div>
            <div class="aurabox-field aurabox-row-bg">
                <div>
                    <label>Background Mode</label>
                    <div class="aurabox-seg">
                        <button id="aurabox-bgmode-image" type="button">Image</button>
                        <button id="aurabox-bgmode-solid" type="button">Solid</button>
                    </div>
                </div>
                <div id="aurabox-bg-url-row">
                    <label for="aurabox-bg-input">Background Image URL</label>
                    <input id="aurabox-bg-input" type="text">
                </div>
            </div>
            <div class="aurabox-field aurabox-row-font">
                <div>
                    <label for="aurabox-font-select">Font Preset</label>
                    <select id="aurabox-font-select">${fOpts}</select>
                </div>
                <div>
                    <label for="aurabox-font-input">Custom Font Stack (blank = native)</label>
                    <input id="aurabox-font-input" type="text" placeholder="Schoolbox default">
                </div>
            </div>
            <div class="aurabox-field">
                <label for="aurabox-grades-input">Grade Colors (A+ → low)</label>
                <input id="aurabox-grades-input" type="text" class="aurabox-mono-input">
            </div>
            <div class="aurabox-sliders-grid">
                <div class="aurabox-slider-cell">
                    <div class="aurabox-slider-head"><label for="aurabox-radius-slider">Corner Radius</label><span id="aurabox-radius-val"></span></div>
                    <input id="aurabox-radius-slider" type="range" min="0" max="16" step="1">
                </div>
                <div class="aurabox-slider-cell">
                    <div class="aurabox-slider-head"><label for="aurabox-transparency-slider">Surface Opacity (Image)</label><span id="aurabox-transparency-val"></span></div>
                    <input id="aurabox-transparency-slider" type="range" min="0" max="100" step="1">
                </div>
                <div class="aurabox-slider-cell">
                    <div class="aurabox-slider-head"><label for="aurabox-tt-color-slider">Timetable Class Colour</label><span id="aurabox-tt-color-val"></span></div>
                    <input id="aurabox-tt-color-slider" type="range" min="0" max="100" step="1">
                </div>
                <div class="aurabox-slider-cell">
                    <div class="aurabox-slider-head"><label for="aurabox-tt-heading-slider">Timetable Heading Mix</label><span id="aurabox-tt-heading-val"></span></div>
                    <input id="aurabox-tt-heading-slider" type="range" min="0" max="100" step="1">
                </div>
            </div>
            <div class="aurabox-gen-row">
                <span class="aurabox-gen-label">Generate from Image</span>
                <div class="aurabox-gen-controls">
                    <div class="aurabox-seg" role="group" aria-label="Generated theme mode">
                        <button id="aurabox-genmode-dark" type="button">Dark</button>
                        <button id="aurabox-genmode-light" type="button">Light</button>
                    </div>
                    <button id="aurabox-gen-btn" type="button">Generate</button>
                </div>
            </div>
            <div class="aurabox-footer-row">
                <div class="aurabox-footer-group">
                    <button id="aurabox-import-btn" type="button">Import</button>
                    <button id="aurabox-export-btn" type="button">Export</button>
                    <button id="aurabox-reset-btn" type="button">Reset</button>
                </div>
                <div class="aurabox-footer-group">
                    <button id="aurabox-apply-btn" type="button">Apply</button>
                    <button id="aurabox-save-btn" type="button">Save</button>
                </div>
            </div>
        </div>`;
        document.body.appendChild(o);
        const $ = (id) => document.getElementById(id);
        let genMode = resolveColorScheme(theme);
        const syncGenMode = () => {
            $("aurabox-genmode-dark").dataset.active = String(
                genMode !== "light",
            );
            $("aurabox-genmode-light").dataset.active = String(
                genMode === "light",
            );
        };
        const syncLabels = () => {
            const r = Number($("aurabox-radius-slider").value);
            $("aurabox-radius-val").textContent =
                r === 0 ? "0px (Flat)" : `${r}px`;
            $("aurabox-transparency-val").textContent =
                `${$("aurabox-transparency-slider").value}%`;
            $("aurabox-tt-color-val").textContent =
                `${$("aurabox-tt-color-slider").value}%`;
            $("aurabox-tt-heading-val").textContent =
                `${$("aurabox-tt-heading-slider").value}%`;
        };
        const syncInputs = () => {
            const s = theme.backgroundMode === "solid";
            $("aurabox-bgmode-solid").dataset.active = String(s);
            $("aurabox-bgmode-image").dataset.active = String(!s);
            $("aurabox-bg-url-row").style.opacity = s ? "0.45" : "1";
            $("aurabox-bg-input").value = theme.backgroundImage;
            $("aurabox-font-input").value = theme.fontFamily || "";
            const mf = FONT_PRESETS.find((f) => f.stack === theme.fontFamily);
            $("aurabox-font-select").value = mf ? mf.id : "";
            $("aurabox-grades-input").value = gradeTheme.join(", ");
            $("aurabox-radius-slider").value = String(
                clampCornerRadius(theme.cornerRadius),
            );
            $("aurabox-transparency-slider").value = String(
                hexAlphaToPercent(theme.transparency),
            );
            $("aurabox-tt-color-slider").value = String(
                Math.max(
                    0,
                    Math.min(100, Number(theme.timetableColorOpacity ?? 10)),
                ),
            );
            $("aurabox-tt-heading-slider").value = String(
                Math.max(
                    0,
                    Math.min(100, Number(theme.timetableHeadingMix ?? 50)),
                ),
            );
            genMode = resolveColorScheme(theme);
            syncGenMode();
            syncLabels();
        };
        const commitModalSettings = (closeAfter) => {
            const bg = $("aurabox-bg-input").value.trim();
            if (theme.backgroundMode !== "solid" && !bg) {
                showNotification("Background URL cannot be empty.", true);
                return;
            }
            const pg = $("aurabox-grades-input")
                .value.split(",")
                .map((c) => toSolidHex(c.trim()))
                .filter((c) => /^#[0-9a-fA-F]{6}$/.test(c));
            if (!pg.length) {
                showNotification(
                    "Enter at least one valid #hex grade color.",
                    true,
                );
                return;
            }
            if (bg) theme.backgroundImage = bg;
            theme.fontFamily = sanitizeFontFamily(
                $("aurabox-font-input").value,
            );
            theme.cornerRadius = clampCornerRadius(
                $("aurabox-radius-slider").value,
            );
            gradeTheme = pg;
            theme.transparency = normalizeAlpha(
                percentToHexAlpha($("aurabox-transparency-slider").value),
            );
            theme.timetableColorOpacity = Number(
                $("aurabox-tt-color-slider").value,
            );
            theme.timetableHeadingMix = Number(
                $("aurabox-tt-heading-slider").value,
            );
            saveTheme();
            applyTheme();
            if (closeAfter) {
                o.remove();
                showNotification("Settings saved and applied.");
            } else {
                showNotification("Settings applied.");
            }
        };
        syncInputs();
        const close = () => {
            loadSavedTheme();
            applyTheme();
            o.remove();
        };
        $("aurabox-close-btn").onclick = close;
        o.onclick = (e) => {
            if (e.target === o) close();
        };
        $("aurabox-preset-apply").onclick = () => {
            if ($("aurabox-preset-select").value)
                applyPreset($("aurabox-preset-select").value, syncInputs);
        };
        $("aurabox-bgmode-image").onclick = () => {
            const def = getDefaultPreset().theme;
            theme.backgroundMode = "image";
            if (theme.transparency === "ff")
                theme.transparency = DEFAULT_TRANSPARENCY;
            if (theme.blur === 0) theme.blur = def.blur || 10;
            syncInputs();
            applyTheme();
        };
        $("aurabox-bgmode-solid").onclick = () => {
            theme.backgroundMode = "solid";
            syncInputs();
            applyTheme();
        };
        $("aurabox-font-select").onchange = () => {
            const f = FONT_PRESETS.find(
                (x) => x.id === $("aurabox-font-select").value,
            );
            theme.fontFamily = f ? f.stack : "";
            $("aurabox-font-input").value = theme.fontFamily;
            applyTheme();
        };
        $("aurabox-font-input").oninput = () => {
            theme.fontFamily = sanitizeFontFamily(
                $("aurabox-font-input").value,
            );
            applyTheme();
        };
        $("aurabox-radius-slider").oninput = () => {
            theme.cornerRadius = clampCornerRadius(
                $("aurabox-radius-slider").value,
            );
            syncLabels();
            applyTheme();
        };
        $("aurabox-transparency-slider").oninput = () => {
            theme.transparency = normalizeAlpha(
                percentToHexAlpha($("aurabox-transparency-slider").value),
            );
            syncLabels();
            applyTheme();
        };
        $("aurabox-tt-color-slider").oninput = () => {
            theme.timetableColorOpacity = Number(
                $("aurabox-tt-color-slider").value,
            );
            syncLabels();
            applyTheme();
        };
        $("aurabox-tt-heading-slider").oninput = () => {
            theme.timetableHeadingMix = Number(
                $("aurabox-tt-heading-slider").value,
            );
            syncLabels();
            applyTheme();
        };
        $("aurabox-genmode-dark").onclick = () => {
            genMode = "dark";
            syncGenMode();
        };
        $("aurabox-genmode-light").onclick = () => {
            genMode = "light";
            syncGenMode();
        };
        $("aurabox-gen-btn").onclick = () =>
            generateThemeFromImage(
                $("aurabox-bg-input").value,
                genMode,
                syncInputs,
            );
        $("aurabox-import-btn").onclick = () => importTheme(syncInputs);
        $("aurabox-export-btn").onclick = exportTheme;
        $("aurabox-reset-btn").onclick = resetTheme;
        $("aurabox-apply-btn").onclick = () => commitModalSettings(false);
        $("aurabox-save-btn").onclick = () => commitModalSettings(true);
    }

    function showNotification(msg, isErr = false) {
        if (!document.body) return;
        const n = document.createElement("div");
        n.textContent = msg;
        n.style.cssText = `position:fixed;top:16px;right:16px;padding:10px 14px;background:${isErr ? "#c0392b" : "#27ae60"};color:#fff;z-index:10002;font-family:sans-serif;font-size:13px;border-radius:var(--radius-control);`;
        document.body.appendChild(n);
        setTimeout(() => n.remove(), 3000);
    }

    // --- STYLING ENGINE ---

    let cssBuffer = [];
    const addCSS = (css) => cssBuffer.push(css);
    const styleModules = [
        styleTokens,
        styleBase,
        styleFont,
        styleViewportLocks,
        styleShellAndNavbar,
        styleSearch,
        styleSidebarsAndMenus,
        styleScrollbars,
        styleControlsAndInputs,
        styleCardsAndNavigation,
        styleTimetable,
        styleClassesAndClassPages,
        styleGradesAndPortfolio,
        styleEportfolio,
        styleCalendarAndDueWork,
        styleNewsAndFeed,
        styleModalsAndNotifications,
        styleAuraBoxUI,
        styleRounding,
    ];

    function applyTheme() {
        detectPageContext();
        syncGoogleFont(theme.fontFamily);
        cssBuffer = [];
        for (const mod of styleModules) mod();
        styleElement.textContent = cssBuffer.join("\n");
        document.documentElement.appendChild(styleElement);
        runAllDomHandlers(document);
    }

    function styleTokens() {
        const solid = theme.backgroundMode === "solid";
        const a = solid ? "ff" : normalizeAlpha(theme.transparency);
        const alphaFloat = solid ? 1 : parseInt(a, 16) / 255;
        const effScale = solid ? 0 : Math.min(1, alphaFloat * 4);
        const effBlur =
            solid || alphaFloat === 0
                ? 0
                : Number((theme.blur * effScale).toFixed(2));
        const effBright = solid ? 1 : Number((1 - 0.16 * effScale).toFixed(3));
        const effBrightTT = solid
            ? 1
            : Number((1 - 0.18 * effScale).toFixed(3));
        const effBrightHeavy = solid
            ? 1
            : Number((1 - 0.25 * effScale).toFixed(3));
        const mixPct = (basePct) =>
            `${Number((basePct * alphaFloat).toFixed(2))}%`;
        const rC = clampCornerRadius(theme.cornerRadius);
        const rCtrl = rC > 0 ? Math.max(2, Math.round(rC * 0.7)) : 0;
        const rSm = rC > 0 ? Math.max(2, Math.round(rC * 0.4)) : 0;
        const surf = (k) =>
            solid ? toSolidHex(theme[k]) : applyAlphaToHex(theme[k], a);
        addCSS(`
            :root, :root[data-sbx-theme="light"], :root[data-sbx-theme="dark"] {
                color-scheme: ${resolveColorScheme(theme)};
                --effect-wallpaper: ${solid ? "none" : `url('${theme.backgroundImage}')`};
                --effect-blur: ${effBlur}px;
                --effect-blur-heavy: ${Number((1.8 * effBlur).toFixed(2))}px;
                --effect-brightness: ${effBright};
                --effect-brightness-timetable: ${effBrightTT};
                --effect-brightness-heavy: ${effBrightHeavy};
                --effect-alpha: ${alphaFloat.toFixed(4)};
                --effect-tile-scrim: ${solid ? toSolidHex(theme["canvas"]) : `color-mix(in srgb, var(--color-bg-canvas-solid) ${mixPct(84)}, transparent)`};
                --effect-cal-slot: color-mix(in srgb, var(--color-text-primary) ${mixPct(3.5)}, transparent);
                --effect-cal-weekend: color-mix(in srgb, var(--color-text-primary) ${mixPct(2.5)}, transparent);
                --effect-cal-today: color-mix(in srgb, var(--color-interactive-accent) ${mixPct(9)}, transparent);
                --effect-cal-today-head: color-mix(in srgb, var(--color-interactive-accent) ${mixPct(18)}, var(--color-surface-subtle));
                --radius-container: ${rC}px; --radius-control: ${rCtrl}px; --radius-sm: ${rSm}px;
                --color-bg-canvas: ${surf("canvas")}; --color-bg-canvas-solid: ${toSolidHex(theme["canvas"])};
                --color-surface-default: ${surf("surface")}; --color-surface-subtle: ${surf("surface-subtle")};
                --color-surface-elevated: ${surf("surface-elevated")}; --color-surface-elevated-solid: ${toSolidHex(theme["surface-elevated"])};
                --color-surface-overlay: ${surf("surface-overlay")};
                --color-surface-modal: ${solid ? toSolidHex(theme["surface-overlay"]) : applyAlphaToHex(theme["surface-overlay"], "ea")};
                --color-surface-input: ${surf("surface-input")}; --color-surface-input-solid: ${toSolidHex(theme["surface-input"])};
                --color-surface-disabled: ${surf("surface-disabled")};
                --color-border-subtle: ${surf("border-subtle")};
                --color-text-heading: ${theme["text-heading"]}; --color-text-primary: ${theme["text-primary"]};
                --color-text-secondary: ${theme["text-secondary"]}; --color-text-disabled: ${theme["text-disabled"]};
                --color-interactive-accent: ${theme["accent"]}; --color-interactive-accent-subtle: ${theme["accent-subtle"]};
                --color-interactive-accent-fg: ${theme["accent-foreground"]};
                --color-selection-bg: ${surf("selection")}; --color-selection-fg: ${theme["selection-foreground"]};
                --color-scrollbar-track: ${surf("scrollbar-track")}; --color-scrollbar-thumb: ${theme["scrollbar-thumb"]};
                --color-scrollbar-thumb-hover: ${theme["scrollbar-thumb-hover"]}; --color-scrollbar-thumb-active: ${theme["scrollbar-thumb-active"]};
                --sbx-color-primary-background: var(--color-surface-overlay); --sbx-color-primary-background-alternate: var(--color-surface-subtle);
                --sbx-color-secondary-background: var(--color-surface-subtle); --sbx-color-primary-text: var(--color-text-primary);
                --sbx-color-secondary-text: var(--color-text-secondary); --sbx-color-inverse-background: var(--color-surface-overlay);
                --sbx-color-inverse-text: var(--color-text-heading); --sbx-color-overlay: var(--color-bg-canvas);
                --sbx-color-border: transparent; --sbx-color-media-background: var(--color-bg-canvas);
                --sbx-color-media-controls-background: var(--color-bg-canvas); --sbx-color-media-controls-text: var(--color-text-heading);
                --sbx-config-color-accent: var(--color-interactive-accent); --sbx-config-color-active: var(--color-surface-elevated);
                --sbx-config-color-body-background: transparent; --sbx-config-color-menu-background: transparent;
                --sbx-config-color-menu-background-hover: var(--color-surface-default); --sbx-config-color-menu-text: var(--color-text-secondary);
                --sbx-border-radius-xs: 0px; --sbx-border-radius-s: 0px; --sbx-border-radius-m: 0px; --sbx-border-radius-l: 0px;
                --sbx-config-border-field-radius: 0px; --sbx-config-border-container-radius: 0px;
                --sbx-shadow-s: none; --sbx-shadow-m: none; --sbx-shadow-l: none;
            }
        `);
    }

    function styleBase() {
        addCSS(`
            *, *::before, *::after { box-shadow: none !important; outline: none !important; }
            html[data-aurabox-rounded="false"] *, html[data-aurabox-rounded="false"] *::before, html[data-aurabox-rounded="false"] *::after { border-radius: 0 !important; }
            html, body, section.main { background-color: var(--color-bg-canvas) !important; background-image: var(--effect-wallpaper) !important; background-size: cover !important; background-attachment: fixed !important; background-position: center !important; background-repeat: no-repeat !important; color: var(--color-text-primary); font-weight: 500; }
            html[data-aurabox-bg-mode="solid"], html[data-aurabox-bg-mode="solid"] body, html[data-aurabox-bg-mode="solid"] section.main { background-color: var(--color-bg-canvas-solid) !important; background-image: none !important; }
            html[data-aurabox-bg-mode="solid"] * { backdrop-filter: none !important; }
            html[data-aurabox-transparent="true"] *:not(#aurabox-modal):not(#aurabox-update-popup):not(#aurabox-schema-popup):not(#aurabox-version-popup) { backdrop-filter: none !important; }
            label, header, nav, .navbar, .sidebar, .footer, .panel, .card, .content, .main, span { color: var(--color-text-primary); }
            .sidebar, .footer, .panel, .card, .content, .main { background: transparent !important; border: none !important; }
            h1, h2, h3, h4, h5, h6 { color: var(--color-text-heading) !important; font-weight: 600; letter-spacing: -0.01em; }
            a, .link, .btn-link { color: var(--color-interactive-accent); transition: color 0.14s ease, background-color 0.14s ease; }
            a:hover { color: var(--color-text-heading); }
            time, p.meta, .meta { color: var(--color-text-secondary); }
            ::selection { background: var(--color-selection-bg); color: var(--color-selection-fg); }
            table, thead, tbody, tfoot, tr { background: transparent !important; border: none !important; }
            td { background-color: var(--color-surface-default) !important; color: var(--color-text-primary) !important; border: none !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); }
            th { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; border: none !important; font-weight: 600; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); }
            .alert-box { background-color: var(--color-surface-subtle) !important; border: none !important; color: var(--color-text-primary) !important; }
        `);
    }

    function styleFont() {
        const font = sanitizeFontFamily(theme.fontFamily);
        if (font)
            addCSS(
                `body, h1, h2, h3, h4, h5, h6, p, a, li, dt, dd, td, th, label, input, select, textarea, button, blockquote, .fc, .fc-toolbar-title, .event-container, .timetable-subject { font-family: ${font} !important; }`,
            );
    }

    function styleViewportLocks() {
        addCSS(`
            @media only screen and (min-width: 40.0625em) {
                html[data-aurabox-locked="true"], html[data-aurabox-locked="true"] body, html[data-aurabox-locked="true"] #off-canvas-wrap, html[data-aurabox-locked="true"] #inner-wrap { height: 100dvh !important; max-height: 100dvh !important; overflow: hidden !important; }
                html[data-aurabox-locked="true"] section.main { height: 100dvh !important; max-height: 100dvh !important; min-height: 0 !important; display: flex !important; flex-direction: column !important; overflow: hidden !important; }
                html[data-aurabox-locked="true"] #header, html[data-aurabox-locked="true"] #hybrid-bar, html[data-aurabox-locked="true"] #footer { flex: 0 0 auto !important; }
                html[data-aurabox-locked="true"] #container, html[data-aurabox-locked="true"] #content { flex: 1 1 0% !important; min-height: 0 !important; display: flex !important; flex-direction: column !important; overflow-x: hidden !important; overflow-y: auto !important; }
                html[data-aurabox-locked="true"] #container, html[data-aurabox-page="timetable"] #content, html[data-aurabox-page="calendar"] #content { overflow: hidden !important; }
                html[data-aurabox-locked="true"] #footer { padding-top: 6px !important; padding-bottom: 6px !important; }
            }
        `);
    }

    function styleShellAndNavbar() {
        addCSS(`
            header, nav, .navbar, .hybrid-bar, #container, ul#top-menu, a.logo, a#left-off-canvas-toggle, #footer, .tab-bar, .tab_bar, .tab-bar-section, .left-small, .right-small { background: transparent !important; border: none !important; }
            html[data-aurabox-scheme="dark"] .logo:has(.sbx-navigation-logo--dark) .sbx-navigation-logo--light, html[data-aurabox-scheme="light"] .logo:has(.sbx-navigation-logo--light) .sbx-navigation-logo--dark { display: none !important; }
            html[data-aurabox-scheme="dark"] .logo .sbx-navigation-logo--dark, html[data-aurabox-scheme="light"] .logo .sbx-navigation-logo--light { display: block !important; }
            #left-off-canvas-toggle { color: var(--color-text-secondary) !important; }
            #left-off-canvas-toggle svg rect { fill: currentColor !important; }
            #left-off-canvas-toggle:hover, .hybrid-bar .top-menu li > a:hover, .hybrid-bar .top-menu li > a.navthis, a#notification-toggle:hover { color: var(--color-text-heading) !important; background: transparent !important; text-decoration: none; }
            .hybrid-bar .top-menu li > a, .hybrid-bar .top-menu li a::before, a#notification-toggle, a#notification-toggle::before { color: var(--color-text-secondary) !important; background: transparent !important; border: none !important; }
            .hybrid-bar .top-menu li > a span, .hybrid-bar .top-menu li > a sbx-icon, a#notification-toggle span[data-unread-count], a#notification-toggle sbx-icon { color: inherit !important; }
            #footer { font-size: 0.78rem; opacity: 0.85; }
            #footer ul li, #footer ul li a { color: var(--color-text-secondary) !important; font-weight: 400; }
            #footer ul li a:hover { color: var(--color-text-heading) !important; }
        `);
    }

    function styleSearch() {
        addCSS(`
            .sbx-header-search .sbx-search-input__button { background: transparent !important; color: var(--color-text-secondary) !important; border: none !important; }
            .sbx-header-search:not(:hover):not(.focus) .sbx-search-input__field, .sbx-header-search:not(:hover):not(.focus) .sbx-search-input__field::placeholder { background: transparent !important; color: transparent !important; }
            .sbx-header-search:hover .sbx-search-input__field, .sbx-header-search.focus .sbx-search-input__field, .sbx-header-search:hover .sbx-search-input__button, .sbx-header-search.focus .sbx-search-input__button { background-color: var(--color-surface-overlay) !important; backdrop-filter: blur(var(--effect-blur-heavy)); color: var(--color-text-heading) !important; }
            .sbx-header-search__results { background-color: var(--color-surface-overlay) !important; backdrop-filter: blur(var(--effect-blur-heavy)); border: none !important; color: var(--color-text-primary) !important; }
            .sbx-header-search__results a, .sbx-header-search__results .sbx-header-search__search-button { background: transparent !important; color: var(--color-interactive-accent) !important; }
            .sbx-header-search__results a:hover, .sbx-header-search__results .sbx-header-search__search-button:hover { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; }
            .c-search-input input[type=text].c-search-input__field, div.c-header-search__results { border: none !important; }
            .c-card, .c-island { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); color: var(--color-text-primary) !important; border: none !important; }
            .search-result, .selected-item { background: transparent !important; }
            .search-result:hover { background-color: var(--color-surface-default) !important; }
        `);
    }

    function styleSidebarsAndMenus() {
        addCSS(`
            #left-menu, .left-off-canvas-menu, #msgs, .right-off-canvas-menu, #account-content { background: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur-heavy)) brightness(var(--effect-brightness-heavy)); color: var(--color-text-primary); border: none !important; }
            #left-menu .off-canvas-list.second-nav, #left-menu .profile-drop, #account-content-mobile, #msgs .pwa-side-panel, #msgs section { background: transparent !important; }
            ul.off-canvas-list li a:not([data-pwa-action=retryNotifPrompt]):not(.button) { color: var(--color-interactive-accent); border: none !important; }
            ul.off-canvas-list li a span, #account-content li a span, #account-content-mobile li a span { color: inherit !important; }
            .left-off-canvas-menu ul.off-canvas-list li a:hover, .right-off-canvas-menu ul.off-canvas-list li a:not(.button):hover { color: var(--color-text-heading) !important; background-color: var(--color-surface-subtle) !important; }
            #side-menu h3, .side-menu-heading-link, .side-menu-heading-link a, #notification-toggle-full { color: var(--color-text-heading) !important; }
            #account-content li a, #account-content-mobile li a, .account-menu__link { color: var(--color-text-heading) !important; border: none !important; }
            #account-content li a:hover, #account-content-mobile li a:hover, .account-menu__link:hover { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; }
        `);
    }

    function styleScrollbars() {
        addCSS(`
            * { scrollbar-width: thin; scrollbar-color: var(--color-scrollbar-thumb) var(--color-scrollbar-track); }
            *::-webkit-scrollbar { width: 10px; height: 10px; }
            *::-webkit-scrollbar-track, *::-webkit-scrollbar-corner { background: var(--color-scrollbar-track); }
            *::-webkit-scrollbar-thumb { background: var(--color-scrollbar-thumb); border: none; }
            *::-webkit-scrollbar-thumb:hover { background: var(--color-scrollbar-thumb-hover); }
            *::-webkit-scrollbar-thumb:active { background: var(--color-scrollbar-thumb-active); }
        `);
    }

    function styleControlsAndInputs() {
        const chevronColor = encodeURIComponent(
            toSolidHex(theme["text-secondary"] || "#b3abba"),
        );
        const selectChevron = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M2.5 4.5L6 8L9.5 4.5' stroke='${chevronColor}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`;
        addCSS(`
            input, select, textarea { background-color: var(--color-surface-input) !important; color: var(--color-text-heading) !important; border: none !important; }
            select { appearance: none !important; -webkit-appearance: none !important; background-image: ${selectChevron} !important; background-repeat: no-repeat !important; background-position: right 10px center !important; background-size: 12px 12px !important; padding-right: 30px !important; }
            select option, select optgroup { background-color: var(--color-bg-canvas-solid) !important; color: var(--color-text-heading) !important; }
            input::placeholder, textarea::placeholder { color: var(--color-text-secondary) !important; opacity: 0.7; }
            button:not(.sbx-icon-only-button):not(.sbx-tooltip__button):not(.close-modal), .button, input[type="button"], input[type="submit"] { background-color: var(--color-surface-default) !important; color: var(--color-text-primary) !important; border: none !important; cursor: pointer; transition: background-color 0.14s ease, color 0.14s ease; }
            button:not(.sbx-icon-only-button):not(.sbx-tooltip__button):not(.close-modal):hover, .button:hover, input[type="button"]:hover, input[type="submit"]:hover { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; }
            button.submit:not(#_), button.button.submit:not(#_), a.button.submit:not(#_), input[type="submit"]:not(#_) { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; font-weight: 600; }
            button.submit:not(#_):hover, button.button.submit:not(#_):hover, a.button.submit:not(#_):hover, input[type="submit"]:not(#_):hover { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-text-heading) !important; }
            button:disabled, .button:disabled, input[type="button"]:disabled, input[type="submit"]:disabled { background-color: var(--color-surface-disabled) !important; color: var(--color-text-disabled) !important; cursor: not-allowed; opacity: 0.6; }
            .sbx-icon-only-button, .sbx-tooltip__button, .close-modal { background: transparent !important; color: var(--color-text-secondary) !important; border: none !important; cursor: pointer; }
            .sbx-icon-only-button:hover, .sbx-tooltip__button:hover, .close-modal:hover { color: var(--color-text-heading) !important; }
            .f-dropdown, .f-dropdown.content { background-color: var(--color-surface-overlay) !important; backdrop-filter: blur(var(--effect-blur-heavy)); border: none !important; color: var(--color-text-primary) !important; }
            .f-dropdown::before, .f-dropdown::after { display: none !important; }
            .f-dropdown li:hover, .f-dropdown .option-list li:hover { background-color: var(--color-surface-subtle) !important; }
            body input:not(.plain):checked + label.input-toggle { background-color: var(--color-interactive-accent-subtle) !important; border: none !important; }
            .input-toggle { background-color: var(--color-surface-subtle) !important; border: none !important; }
        `);
    }

    function styleCardsAndNavigation() {
        addCSS(`
            .island section, .sbx-card, .sbx-panel, .empty-state, .empty-state-flex-centered { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); border: none !important; }
            .calendar-list > li, .marking-input-list > li, .weather-list > li, .weather-forecast > li, .action-list > li, ul.az-list > li, ul.az-error-list > li, .resource-list > li, .permission-list > li, .news-list > li, .subject-list > li, .activity-list > li, .information-list > li { background: transparent !important; border: none !important; }
            .information-list > li .card a p, .action-list > li .card a p { color: var(--color-text-heading); }
            .information-list > li .card a p.meta, .action-list > li .card a p.meta { color: var(--color-text-secondary); }
            div.list-item a { text-decoration: none !important; }
            dd a, .sub-nav li a, .sub-nav dd a { background-color: var(--color-surface-default) !important; color: var(--color-text-secondary) !important; border: none !important; text-decoration: none !important; font-size: clamp(0.74rem, 0.78vw, 0.86rem) !important; padding: 6px 12px !important; }
            dd a:hover, .sub-nav li a:hover, .sub-nav dd a:hover { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; }
            .sub-nav li.active a, .sub-nav dd.active a { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; border: none !important; }
            a.credit-button { color: var(--color-text-secondary) !important; }
            a.credit-button:hover { color: var(--color-text-heading) !important; }
            .breadcrumb { background: transparent !important; border: none !important; }
            .breadcrumb li.active span:not([href]) { color: var(--color-text-primary); }
            .breadcrumb li a[href], .breadcrumb li span[href] { background-color: var(--color-surface-subtle); }
            .breadcrumb li.active span, .breadcrumb li.active span:after { background-color: var(--color-surface-elevated); }
            .breadcrumb li a[href]:after, .breadcrumb li span[href]:after { border-left: .4rem solid var(--color-surface-subtle); }
            .breadcrumb li a:before, .breadcrumb li span:before { border-left: .4rem solid var(--color-surface-elevated); }
            .breadcrumb li a[href]:hover, .breadcrumb li span[href]:hover { background-color: var(--color-surface-elevated); }
            .breadcrumb li a[href]:hover:after { border-left-color: var(--color-surface-elevated); }
            .context-switch::before, .context-switch::after, .avatar-switch::before, .avatar-switch::after { content: none !important; display: none !important; }
            #content .context-switch, #content .avatar-switch { display: grid !important; grid-template-columns: 34px minmax(0, 1fr) 34px !important; grid-template-rows: 34px 34px !important; gap: 6px !important; width: 100% !important; max-width: 100% !important; height: 74px !important; margin: 0 !important; padding: 0 !important; position: static !important; overflow: hidden !important; box-sizing: border-box !important; }
            #content .context-switch > *, #content .avatar-switch > * { margin: 0 !important; padding: 0 !important; float: none !important; position: static !important; min-width: 0 !important; max-width: 100% !important; box-sizing: border-box !important; }
            #content .context-switch > nav:first-of-type, #content .avatar-switch > nav:first-of-type { grid-column: 1 / 2 !important; grid-row: 1 !important; width: 34px !important; }
            #content .context-switch > .semester, #content .avatar-switch > .semester { grid-column: 2 / 3 !important; grid-row: 1 !important; width: 100% !important; overflow: hidden !important; }
            #content .context-switch > nav:last-of-type, #content .avatar-switch > nav:last-of-type { grid-column: 3 / 4 !important; grid-row: 1 !important; width: 34px !important; }
            #content .context-switch > .subject, #content .avatar-switch > .subject { grid-column: 1 / -1 !important; grid-row: 2 !important; width: 100% !important; overflow: hidden !important; }
            #content .context-switch nav a, #content .avatar-switch nav a, #content .context-switch select, #content .avatar-switch select { display: block !important; height: 34px !important; min-height: 34px !important; max-height: 34px !important; width: 100% !important; min-width: 0 !important; max-width: 100% !important; margin: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; position: static !important; box-sizing: border-box !important; border: none !important; }
            #content .context-switch nav a, #content .avatar-switch nav a { display: inline-flex !important; align-items: center !important; justify-content: center !important; background-color: var(--color-surface-default) !important; color: var(--color-interactive-accent) !important; text-decoration: none !important; }
            .context-switch a[data-semester-switch="previous"]:empty::before, .avatar-switch a[data-semester-switch="previous"]:empty::before { content: "‹"; font-size: 1.15rem; line-height: 1; }
            .context-switch a[data-semester-switch="next"]:empty::before, .avatar-switch a[data-semester-switch="next"]:empty::before { content: "›"; font-size: 1.15rem; line-height: 1; }
            #content .context-switch nav a:hover:not([disabled]):not(.disabled), #content .avatar-switch nav a:hover:not([disabled]):not(.disabled) { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; }
            #content .context-switch nav a[disabled], #content .context-switch nav a.disabled { background-color: var(--color-surface-disabled) !important; color: var(--color-text-disabled) !important; opacity: 0.55; }
        `);
    }

    // --- TIMETABLE ---

    function styleTimetableSubject(div) {
        if (!(div instanceof HTMLElement)) return;
        if (!div.dataset.auraboxBaseRgb) {
            const rgb = (div.style.backgroundColor || "").match(/\d+/g);
            if (!rgb || rgb.length < 3) return;
            div.dataset.auraboxBaseRgb = `${rgb[0]},${rgb[1]},${rgb[2]}`;
        }
        const [r, g, b] = div.dataset.auraboxBaseRgb.split(",").map(Number);
        const solidMode = theme.backgroundMode === "solid";
        const surfaceAlpha = getSurfaceAlphaFloat();
        const effScale = solidMode ? 1 : Math.min(1, surfaceAlpha / 0.25);
        const op =
            (Math.max(
                0,
                Math.min(100, Number(theme.timetableColorOpacity ?? 10)),
            ) /
                100) *
            effScale;
        div.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${op})`;
        div.dataset.auraboxAppliedBg = div.style.backgroundColor;
        const mix =
            Math.max(
                0,
                Math.min(100, Number(theme.timetableHeadingMix ?? 50)),
            ) / 100;
        const [ar, ag, ab] = hexToRgb(theme["accent"]);
        const hr = Math.round(ar * (1 - mix) + r * mix),
            hg = Math.round(ag * (1 - mix) + g * mix),
            hb = Math.round(ab * (1 - mix) + b * mix);
        const scheme = resolveColorScheme(theme);
        const color =
            scheme === "light"
                ? ensureReadableGradeFg(
                      rgbToHex(hr, hg, hb),
                      blendRgb([r, g, b], hexToRgb(theme["surface"]), op),
                      scheme,
                  )
                : `rgb(${hr}, ${hg}, ${hb})`;
        const t = div.querySelector("a, span");
        if (t) t.style.setProperty("color", color, "important");
    }
    const refreshTimetableSubjects = (root = document) => {
        if (
            root instanceof HTMLElement &&
            root.classList?.contains("timetable-subject")
        )
            styleTimetableSubject(root);
        (root.querySelectorAll?.(".timetable-subject") || []).forEach(
            styleTimetableSubject,
        );
    };
    function setupTimetableLayoutDOM() {
        const sub = document.querySelector("dl.sub-nav"),
            title = document.querySelector("h1[data-timetable-title]");
        if (sub && title && !document.querySelector(".timetable-header-flex")) {
            const w = document.createElement("div");
            w.className = "timetable-header-flex";
            sub.parentElement.insertBefore(w, sub);
            w.appendChild(title);
            w.appendChild(sub);
        }
        document
            .querySelectorAll("div.row[data-timetable-wrapper]")
            .forEach((w) =>
                w
                    .querySelectorAll(":scope > .small-12.columns")
                    .forEach((c) => {
                        if (!c.querySelector(".scrollable")) c.remove();
                    }),
            );
    }
    function addCredits() {
        const dl = document.querySelector("dl.sub-nav");
        if (
            dl &&
            !dl.querySelector(".aurabox-credits") &&
            document.documentElement.getAttribute("data-aurabox-page") ===
                "timetable"
        ) {
            const dd1 = document.createElement("dd");
            dd1.className = "aurabox-credits";
            const a = document.createElement("a");
            a.className = "credit-button";
            a.textContent = `AuraBox ${VERSION}`;
            a.href = "#";
            a.onclick = (e) => {
                e.preventDefault();
                openThemeModal();
            };
            dd1.appendChild(a);
            const dd2 = document.createElement("dd");
            dd2.className = "aurabox-credits";
            dd2.innerHTML = `<a class="credit-button" href="https://github.com/Cyclate/AuraBox/wiki" target="_blank" rel="noopener noreferrer">AuraBox Wiki</a>`;
            dl.insertBefore(dd1, dl.querySelector("dd"));
            dl.appendChild(dd2);
        }
        const f = document.querySelector("#footer ul");
        if (f && !f.querySelector(".aurabox-credits")) {
            const li = document.createElement("li");
            li.className = "aurabox-credits";
            li.textContent = `AuraBox ${VERSION}`;
            f.appendChild(li);
        }
    }
    function styleTimetable() {
        addCSS(`
            .timetable-header-flex { display: flex !important; justify-content: space-between !important; align-items: center !important; flex-wrap: wrap; gap: 6px; margin: 0 0 clamp(4px, 0.7dvh, 8px) 0 !important; }
            .timetable-header-flex h1 { margin: 0 !important; font-size: clamp(0.95rem, min(1.3vw, 2.2dvh), 1.45rem) !important; line-height: 1.2 !important; }
            .timetable-header-flex dl.sub-nav { margin: 0 0 0 auto !important; padding: 0 !important; display: flex !important; gap: 4px !important; }
            .timetable-header-flex dl.sub-nav dd { margin: 0 !important; padding: 0 !important; float: none !important; display: flex !important; }
            .timetable-header-flex dl.sub-nav dd a, .timetable-header-flex dl.sub-nav dd a.credit-button { display: inline-flex !important; align-items: center !important; justify-content: center !important; height: clamp(26px, 3.6dvh, 32px) !important; padding: 0 clamp(8px, 0.8vw, 12px) !important; margin: 0 !important; line-height: 1 !important; font-size: clamp(0.68rem, min(0.78vw, 1.4dvh), 0.8rem) !important; font-weight: 500 !important; color: var(--color-text-secondary) !important; background-color: var(--color-surface-default) !important; border: none !important; white-space: nowrap !important; }
            .timetable-header-flex dl.sub-nav dd a:hover, .timetable-header-flex dl.sub-nav dd a.credit-button:hover { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; }
            .timetable-header-flex dl.sub-nav dd.active a { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; font-weight: 600 !important; }
            @media only screen and (min-width: 40.0625em) {
                html[data-aurabox-page="timetable"] #content > .row::before, html[data-aurabox-page="timetable"] #content > .row::after { content: none !important; display: none !important; }
                html[data-aurabox-page="timetable"] #content > .row:not([data-timetable-wrapper]) { flex: 0 0 auto !important; }
                html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) { flex: 1 1 0% !important; min-height: 0 !important; display: flex !important; flex-direction: column !important; }
                html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns:not(:has(.scrollable)) { display: none !important; }
                html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns:has(.scrollable) { flex: 1 1 0% !important; min-height: 0 !important; float: none !important; width: 100% !important; display: flex !important; flex-direction: column !important; padding: 0 !important; }
                html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns > .scrollable { flex: 1 1 0% !important; min-height: 0 !important; width: 100% !important; margin: 0 !important; padding: 0 !important; display: block !important; overflow: auto !important; }
            }
            table.timetable { display: table !important; table-layout: fixed !important; width: 100% !important; height: 100% !important; margin: 0 !important; border-collapse: collapse !important; border-spacing: 0 !important; border: none !important; background: transparent !important; }
            table.timetable thead tr { height: 1% !important; }
            table.timetable thead th:first-child, table.timetable tbody th { width: clamp(56px, 6vw, 108px) !important; }
            table.timetable th, table.timetable td { border: none !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness-timetable)); overflow: hidden; border-radius: 0 !important; }
            table.timetable thead th { background-color: var(--color-surface-elevated) !important; text-align: left !important; vertical-align: middle !important; padding: clamp(3px, 0.5dvh, 9px) clamp(3px, 0.5vw, 10px) !important; font-size: clamp(0.5rem, min(0.75vw, 1.25dvh), 0.88rem) !important; line-height: 1.15 !important; }
            table.timetable tbody tr:nth-child(odd) th { background-color: var(--color-surface-subtle) !important; }
            table.timetable tbody tr:nth-child(even) th { background-color: var(--color-surface-elevated) !important; }
            table.timetable tbody tr:nth-child(odd) td { background-color: var(--color-surface-default) !important; }
            table.timetable tbody tr:nth-child(even) td { background-color: var(--color-surface-subtle) !important; }
            table.timetable tbody th { text-align: left !important; vertical-align: middle !important; padding: clamp(2px, 0.4dvh, 8px) clamp(3px, 0.5vw, 10px) !important; font-size: clamp(0.48rem, min(0.7vw, 1.15dvh), 0.84rem) !important; line-height: 1.15 !important; }
            table.timetable tbody th time.meta { display: block; margin-top: 1px; font-size: 0.82em !important; font-weight: 400 !important; color: var(--color-text-secondary) !important; white-space: nowrap; }
            table.timetable td { padding: 0 !important; height: 1px !important; vertical-align: top !important; }
            table.timetable td > div { height: 100% !important; width: 100% !important; }
            .timetable-subject { width: 100% !important; height: 100% !important; padding: clamp(2px, 0.45dvh, 9px) clamp(3px, 0.5vw, 10px) !important; box-sizing: border-box !important; margin: 0 !important; border: none !important; border-radius: 0 !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: clamp(1px, 0.25dvh, 6px) !important; transition: filter 0.15s ease; overflow: hidden !important; }
            .timetable-subject:hover { filter: brightness(1.1); }
            .timetable-small .timetable-subject { height: auto !important; min-height: 44px !important; }
            .timetable-subject a, .timetable-subject > span:first-child { font-size: clamp(0.5rem, min(0.78vw, 1.3dvh), 0.96rem) !important; line-height: 1.15 !important; font-weight: 600 !important; display: -webkit-box !important; -webkit-box-orient: vertical !important; -webkit-line-clamp: 3; overflow: hidden !important; text-decoration: none !important; overflow-wrap: break-word; }
            .timetable-subject div { font-size: clamp(0.44rem, min(0.62vw, 1dvh), 0.78rem) !important; line-height: 1.18 !important; font-weight: 400 !important; color: var(--color-text-secondary) !important; overflow: hidden !important; text-overflow: ellipsis !important; overflow-wrap: break-word; }
            @media only screen and (max-height: 760px) { .timetable-subject a, .timetable-subject > span:first-child { -webkit-line-clamp: 2 !important; } }
            @media only screen and (max-height: 620px) { .timetable-subject div, table.timetable tbody th time.meta { display: none !important; } .timetable-subject { justify-content: center !important; } .timetable-subject a, .timetable-subject > span:first-child { -webkit-line-clamp: 1 !important; white-space: nowrap !important; text-overflow: ellipsis !important; display: block !important; } }
            th.timetable-day-active, th.timetable-period-active { background-color: var(--color-accent-subtle) !important; }
            .timetable td .timetable-subject-active { border: none !important; outline: none !important; filter: brightness(1.12); }
            .timetable td .timetable-subject-active::before { display: none; }
            .timetable-small .island { background-color: var(--color-surface-default) !important; }
            .timetable-small h2.subheader { background-color: var(--color-surface-subtle) !important; color: var(--color-text-heading) !important; padding: 6px 10px; margin: 0; }
        `);
    }

    // --- CLASSES & CLASS HOMEPAGES (/homepage/*) ---

    const removeClassCardImages = (root = document) => {
        if (
            root instanceof HTMLElement &&
            root.classList?.contains("card-class-image")
        )
            root.remove();
        (root.querySelectorAll?.("div.card-class-image") || []).forEach((el) =>
            el.remove(),
        );
    };
    function styleClassesAndClassPages() {
        addCSS(`
            div.card-content.classes.actions-small-1 { background: transparent !important; }
            .sbx-button[data-v-4b5a0ce8] { fill: var(--color-interactive-accent) !important; }
            .card.compact { padding-right: 0; }
            .upcoming-work-classes section + section { margin-top: 4px; }
            html[data-aurabox-page="homepage"] #content > .row.actions-small-5 { display: flex !important; align-items: center !important; justify-content: space-between !important; margin-bottom: 14px !important; }
            html[data-aurabox-page="homepage"] #content > .row.actions-small-5::before, html[data-aurabox-page="homepage"] #content > .row.actions-small-5::after { content: none !important; display: none !important; }
            html[data-aurabox-page="homepage"] #content > .row.actions-small-5 .list-item, html[data-aurabox-page="homepage"] #content > .row.actions-small-5 .column { padding: 0 !important; flex: 1 1 auto !important; min-width: 0 !important; }
            html[data-aurabox-page="homepage"] #content > .row.actions-small-5 h1 { margin: 0 !important; font-size: clamp(1.25rem, 1.5vw, 1.55rem) !important; }
            html[data-aurabox-page="homepage"] #component-layout .column-top .component-container > .row > .island > section { background: transparent !important; padding: 0 !important; backdrop-filter: none !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.tileList { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)) !important; gap: 10px !important; margin: 0 !important; padding: 0 !important; list-style: none !important; }
            @media only screen and (min-width: 80em) { html[data-aurabox-page="homepage"] #component-layout ul.tileList { grid-template-columns: repeat(8, minmax(0, 1fr)) !important; } }
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile { width: 100% !important; height: 148px !important; padding: 0 !important; margin: 0 !important; position: relative !important; overflow: hidden !important; border: none !important; background-color: var(--color-surface-default) !important; background-size: cover !important; background-position: center !important; transition: transform 0.14s ease, filter 0.14s ease; }
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile.contained { background-size: contain !important; background-repeat: no-repeat !important; background-position: center 40% !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile:hover { transform: translateY(-2px); filter: brightness(1.06); }
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile .title { position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; padding: 7px 8px !important; margin: 0 !important; font-size: 0.78rem !important; font-weight: 600 !important; line-height: 1.25 !important; color: var(--color-text-heading) !important; background-color: var(--effect-tile-scrim) !important; backdrop-filter: blur(var(--effect-blur)); border: none !important; border-radius: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout { display: grid !important; grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr) !important; gap: 16px !important; align-items: start !important; margin: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout::before, html[data-aurabox-page="homepage"] #component-layout::after { content: none !important; display: none !important; }
            html[data-aurabox-page="homepage"] #component-layout > .column-top { grid-column: 1 / -1 !important; padding: 0 !important; margin: 0 !important; width: 100% !important; float: none !important; }
            html[data-aurabox-page="homepage"] #component-layout > .column-left, html[data-aurabox-page="homepage"] #component-layout > .column-right { padding: 0 !important; margin: 0 !important; width: 100% !important; float: none !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 16px !important; }
            @media only screen and (max-width: 64em) { html[data-aurabox-page="homepage"] #component-layout { grid-template-columns: 1fr !important; } }
            html[data-aurabox-page="homepage"] #component-layout .column-left > .component-container, html[data-aurabox-page="homepage"] #component-layout .column-right > .component-container { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); overflow: hidden !important; margin: 0 !important; border: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-container > .row, html[data-aurabox-page="homepage"] #component-layout .component-container > .row > .small-12.columns,
            html[data-aurabox-page="homepage"] #component-layout .component-container > .row > .small-12.island, html[data-aurabox-page="homepage"] #component-layout .component-container > .row > .small-12.island > section,
            html[data-aurabox-page="homepage"] #component-layout .component-container > .row > .small-12.island > section > section { margin: 0 !important; padding: 0 !important; background: transparent !important; backdrop-filter: none !important; border: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-titlebar { background-color: var(--color-surface-elevated) !important; padding: 10px 16px !important; margin: 0 !important; border: none !important; border-radius: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-titlebar .actions-small-1 { display: flex !important; align-items: center !important; justify-content: space-between !important; margin: 0 !important; padding: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-titlebar h2 { margin: 0 !important; font-size: 0.94rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="homepage"] #component-layout p.component-titlebar.meta { background-color: var(--color-surface-subtle) !important; padding: 7px 16px !important; margin: 0 !important; font-size: 0.78rem !important; }
            html[data-aurabox-page="homepage"] #component-layout p.component-titlebar.meta a { display: inline-flex !important; align-items: center !important; gap: 6px !important; color: var(--color-text-secondary) !important; text-decoration: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller ul.information-list { margin: 0 !important; padding: 0 !important; list-style: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller ul.information-list > li[data-blog] { margin: 0 !important; padding: 14px 16px !important; border: none !important; display: block !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller ul.information-list > li[data-blog]:nth-of-type(odd) { background-color: var(--color-surface-default) !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller ul.information-list > li[data-blog]:nth-of-type(even) { background-color: var(--color-surface-subtle) !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 { margin: 0 0 10px 0 !important; padding: 0 !important; display: grid !important; grid-template-columns: auto minmax(0, 1fr) !important; column-gap: 12px !important; row-gap: 1px !important; align-items: center !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 > a { display: contents !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 img { grid-row: 1 / 3 !important; grid-column: 1 !important; width: 38px !important; height: 38px !important; object-fit: cover !important; margin: 0 !important; position: static !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 h3 { grid-row: 1 !important; grid-column: 2 !important; align-self: end !important; margin: 0 !important; font-size: 0.96rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 p.meta { grid-row: 2 !important; grid-column: 2 !important; align-self: start !important; margin: 0 !important; font-size: 0.76rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="homepage"] #component-layout article { font-size: 0.88rem !important; line-height: 1.55 !important; color: var(--color-text-primary) !important; padding: 0 !important; margin: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout article p, html[data-aurabox-page="homepage"] #component-layout article li, html[data-aurabox-page="homepage"] #component-layout article span, html[data-aurabox-page="homepage"] #component-layout article font, html[data-aurabox-page="homepage"] #component-layout article div { background-color: transparent !important; color: var(--color-text-primary) !important; font-family: inherit !important; font-size: inherit !important; }
            html[data-aurabox-page="homepage"] #component-layout article strong, html[data-aurabox-page="homepage"] #component-layout article b { color: var(--color-text-heading) !important; background-color: transparent !important; }
            html[data-aurabox-page="homepage"] #component-layout article a, html[data-aurabox-page="homepage"] #component-layout article a span { color: var(--color-interactive-accent) !important; background-color: transparent !important; }
            html[data-aurabox-page="homepage"] #component-layout article a:hover { color: var(--color-text-heading) !important; text-decoration: underline !important; }
            html[data-aurabox-page="homepage"] #component-layout article p { margin: 0 0 8px 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout article ul { margin: 0 0 10px 18px !important; padding: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout article ul li { margin-bottom: 3px !important; }
            html[data-aurabox-page="homepage"] #component-layout article img[src*="/ajax/mime/"] { width: 16px !important; height: 16px !important; vertical-align: -3px !important; margin: 0 4px 0 0 !important; display: inline-block !important; }
            html[data-aurabox-page="homepage"] #component-layout article a.article-read-more { display: inline-block !important; margin-top: 6px !important; font-size: 0.78rem !important; font-weight: 500 !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller ul.information-list { margin: 0 !important; padding: 0 !important; list-style: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller ul.information-list > li[data-unit] { margin: 0 !important; padding: 0 !important; border: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller ul.information-list > li[data-unit]:nth-child(odd) > .actions-small-1 { background-color: var(--color-surface-default) !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller ul.information-list > li[data-unit]:nth-child(even) > .actions-small-1 { background-color: var(--color-surface-subtle) !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller li[data-unit] > .actions-small-1 { padding: 10px 16px !important; margin: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller li[data-unit] .card { margin: 0 !important; padding: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller li[data-unit] h3 { margin: 0 !important; font-size: 0.88rem !important; font-weight: 600 !important; display: flex !important; align-items: center !important; gap: 6px !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller li[data-unit] h3 a { color: var(--color-text-heading) !important; text-decoration: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Learning_Assessment_Component_Homepage_Outline_Controller li[data-unit] p.gradient-0 { margin: 3px 0 0 0 !important; font-size: 0.74rem !important; color: var(--color-text-secondary) !important; font-weight: 400 !important; }
            html[data-aurabox-page="homepage"] #component-layout .task-list > li[data-assessment] { padding: 8px 16px 8px 28px !important; background-color: var(--color-surface-subtle) !important; margin: 0 !important; border: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .task-list > li[data-assessment] .actions-small-1 { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 10px !important; }
            html[data-aurabox-page="homepage"] #component-layout .task-list > li[data-assessment] .actions-small-1 nav { display: flex !important; flex: 0 0 auto !important; }
            html[data-aurabox-page="homepage"] #component-layout .task-list p.u-break-word { margin: 0 !important; font-size: 0.82rem !important; color: var(--color-text-primary) !important; }
            html[data-aurabox-page="homepage"] #component-layout .task-list p.meta { margin: 2px 0 0 0 !important; font-size: 0.72rem !important; }
            html[data-aurabox-page="homepage"] #component-layout .empty-state { background: transparent !important; padding: 24px 16px !important; margin: 0 !important; border: none !important; text-align: center !important; }
            html[data-aurabox-page="homepage"] #component-layout .empty-state p { margin: 6px 0 0 0 !important; font-size: 0.84rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid.small-block-grid-1.medium-block-grid-2 { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)) !important; gap: 6px !important; padding: 12px 16px !important; margin: 0 !important; background: transparent !important; list-style: none !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li { width: 100% !important; padding: 0 !important; margin: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li > .card { padding: 8px 12px !important; margin: 0 !important; background-color: var(--color-surface-subtle) !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li > .card:hover { background-color: var(--color-surface-elevated) !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li > .card p:not(.meta) { margin: 0 !important; font-size: 0.86rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li > .card p.meta { margin: 1px 0 0 0 !important; font-size: 0.72rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post { background-color: var(--color-surface-subtle) !important; padding: 12px 16px !important; margin: 0 !important; border: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post textarea { width: 100% !important; margin: 0 0 8px 0 !important; padding: 8px 10px !important; font-size: 0.84rem !important; resize: vertical !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .row, html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .columns { margin: 0 !important; padding: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .input-group { display: flex !important; align-items: stretch !important; gap: 6px !important; margin: 0 0 8px 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .input-group input { flex: 1 1 0% !important; min-width: 0 !important; margin: 0 !important; padding: 6px 10px !important; height: 34px !important; font-size: 0.82rem !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .input-group .button { flex: 0 0 auto !important; margin: 0 !important; padding: 0 12px !important; height: 34px !important; display: inline-flex !important; align-items: center !important; gap: 6px !important; font-size: 0.8rem !important; background-color: var(--color-surface-elevated) !important; }
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post input[type="submit"] { width: auto !important; padding: 6px 18px !important; margin: 0 0 0 auto !important; display: block !important; font-size: 0.8rem !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] { padding: 12px 16px !important; margin: 0 !important; display: block !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .list-item { display: flex !important; align-items: center !important; margin-bottom: 8px !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .compact.card a { display: inline-flex !important; align-items: center !important; gap: 10px !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .compact.card img { width: 32px !important; height: 32px !important; object-fit: cover !important; margin: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .compact.card p { margin: 0 !important; font-size: 0.84rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .compact.card p .meta { font-weight: 400 !important; font-size: 0.72rem !important; }
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] > nav { display: flex !important; gap: 4px !important; float: right !important; margin-top: -36px !important; }
            html[data-aurabox-page="homepage"] #component-layout .socialstream-attachment img { max-width: 100% !important; height: auto !important; margin-top: 6px !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-action { background-color: var(--color-surface-subtle) !important; margin: 0 !important; padding: 0 !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-action > section { display: flex !important; justify-content: flex-end !important; padding: 8px 14px !important; background: transparent !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-action > section:empty { display: none !important; }
            html[data-aurabox-page="homepage"] #component-layout .component-action .button { margin: 0 !important; padding: 6px 12px !important; font-size: 0.78rem !important; background-color: var(--color-surface-elevated) !important; }
        `);
    }

    // --- GRADES ---

    function styleGradeElement(el, color) {
        const solid = toSolidHex(color);
        const scheme = resolveColorScheme(theme);
        const isSubjectOverall = Boolean(el.closest?.("li.subject-group"));
        const isGradesCard = Boolean(el.closest?.("ul.activity-list.group"));
        const baseAlpha = isGradesCard && isSubjectOverall ? 0.16 : 0.22;
        const solidMode = theme.backgroundMode === "solid";
        const surfaceAlpha = getSurfaceAlphaFloat();
        const alphaFloat = solidMode
            ? baseAlpha
            : surfaceAlpha <= 0
              ? 0
              : baseAlpha * Math.min(1, surfaceAlpha / 0.25);
        const alphaHex = Math.round(alphaFloat * 255)
            .toString(16)
            .padStart(2, "0");
        const effectiveBg = blendRgb(
            hexToRgb(solid),
            hexToRgb(theme["surface"]),
            alphaFloat,
        );
        const textHex = ensureReadableGradeFg(solid, effectiveBg, scheme);
        el.style.setProperty("border-color", "transparent", "important");
        el.style.setProperty(
            "background-color",
            alphaFloat === 0 ? "transparent" : solid + alphaHex,
            "important",
        );
        el.style.setProperty("background-image", "none", "important");
        el.style.setProperty("color", textHex, "important");
        el.style.setProperty("fill", solid, "important");
        const span = el.querySelector("span");
        if (span) span.style.setProperty("color", textHex, "important");
        if (el.textContent.trim().length > 6) el.dataset.gradeLong = "true";
        else delete el.dataset.gradeLong;
    }
    function refreshAllGradeElements(root = document) {
        for (let i = 1; i <= 10; i++) {
            const color =
                gradeTheme[
                    Math.max(0, Math.min(gradeTheme.length - 1, 10 - i))
                ];
            if (
                root instanceof HTMLElement &&
                root.classList?.contains(`gradient-${i}-bg`)
            )
                styleGradeElement(root, color);
            (root.querySelectorAll?.(`div.gradient-${i}-bg`) || []).forEach(
                (el) => styleGradeElement(el, color),
            );
        }
    }
    function styleGradesAndPortfolio() {
        addCSS(`
            html[data-aurabox-page="grades"] #content > .breadcrumb { margin-bottom: 6px !important; }
            html[data-aurabox-page="grades"] #content > .row h1 { margin: 0 0 10px 0 !important; font-size: clamp(1.05rem, min(1.25vw, 2dvh), 1.35rem) !important; line-height: 1.2 !important; }
            html[data-aurabox-page="grades"] .row::before, html[data-aurabox-page="grades"] .row::after,
            html[data-aurabox-page="grades"] .flex-grade::before, html[data-aurabox-page="grades"] .flex-grade::after,
            html[data-aurabox-page="grades"] li.actions-small-1::before, html[data-aurabox-page="grades"] li.actions-small-1::after { content: none !important; display: none !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) { display: flex !important; flex-wrap: wrap !important; align-items: flex-start !important; gap: 10px !important; margin-bottom: 14px !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .island,
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .columns { padding: 0 !important; margin: 0 !important; float: none !important; position: static !important; top: 0 !important; transform: none !important; }
            @media only screen and (min-width: 40.0625em) {
                html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) { flex-wrap: nowrap !important; }
                html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .island { flex: 0 1 320px !important; min-width: 240px !important; width: auto !important; height: 74px !important; }
                html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .columns { flex: 1 1 0% !important; min-width: 0 !important; width: auto !important; height: 74px !important; }
            }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .island > section { height: 74px !important; padding: 0 !important; margin: 0 !important; position: static !important; display: flex !important; flex-direction: column !important; justify-content: center !important; background-color: var(--color-surface-default) !important; background-image: none !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); border: none !important; overflow: hidden !important; }
            html[data-aurabox-page="grades"] #content .island > section > ul.action-list, html[data-aurabox-page="grades"] #content .island > section > ul.action-list > li, html[data-aurabox-page="grades"] #content .island > section > ul.action-list .card { margin: 0 !important; padding: 0 !important; height: 100% !important; position: static !important; background: transparent !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a { display: grid !important; grid-template-columns: auto minmax(0, 1fr) !important; grid-template-rows: auto auto !important; column-gap: 12px !important; row-gap: 1px !important; align-items: center !important; align-content: center !important; height: 74px !important; padding: 0 14px !important; margin: 0 !important; box-sizing: border-box !important; text-decoration: none !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a:hover { background-color: var(--color-surface-subtle) !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a img { grid-row: 1 / 3 !important; grid-column: 1 !important; position: static !important; width: 44px !important; height: 44px !important; object-fit: cover !important; margin: 0 !important; border: none !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a p:not(.meta) { grid-row: 1 !important; grid-column: 2 !important; align-self: end !important; margin: 0 !important; font-size: 0.94rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a p.meta { grid-row: 2 !important; grid-column: 2 !important; align-self: start !important; margin: 0 !important; font-size: 0.78rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .columns > .content { padding: 0 !important; margin: 0 !important; height: 74px !important; display: block !important; background: transparent !important; border: none !important; }
            html[data-aurabox-page="grades"] #content .context-switch select { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); border: none !important; color: var(--color-text-heading) !important; font-size: 0.84rem !important; font-weight: 500 !important; padding: 0 30px 0 12px !important; }
            html[data-aurabox-page="grades"] #content .context-switch select:hover, html[data-aurabox-page="grades"] #content .context-switch select:focus { background-color: var(--color-surface-elevated) !important; }
            html[data-aurabox-page="grades"] #content .context-switch nav a { background-color: var(--color-surface-default) !important; border: none !important; color: var(--color-interactive-accent) !important; }
            .island:has(> section > ul.activity-list.group) > section { background: transparent !important; backdrop-filter: none !important; border: none !important; padding: 0 !important; }
            #content ul.activity-list.group { background-color: var(--color-surface-default) !important; background-image: none !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); border: none !important; margin: 0 0 14px 0 !important; padding: 0 !important; list-style: none !important; overflow: hidden !important; }
            #content ul.activity-list.group:last-child { margin-bottom: 0 !important; }
            #content ul.activity-list.group > li:not(.subject-group):not(.actions-small-1) { margin: 0 !important; padding: 0 !important; border: none !important; background: transparent !important; }
            #content ul.activity-list.group > li.subject-group { background: transparent !important; background-image: none !important; border: none !important; margin: 0 !important; padding: 0 !important; }
            #content ul.activity-list.group > li.subject-group:not(:has(.grade)) { background-color: var(--color-surface-elevated) !important; }
            #content ul.activity-list.group > li.subject-group > a.flex-grade { position: relative !important; padding: 0 !important; margin: 0 !important; min-height: 48px !important; display: flex !important; align-items: center !important; border: none !important; text-decoration: none !important; }
            #content ul.activity-list.group > li.subject-group > a.flex-grade:hover { filter: brightness(1.08); }
            #content ul.activity-list.group > li.subject-group > a.flex-grade .content.sibling { position: relative !important; z-index: 1 !important; padding: 9px 14px !important; margin: 0 !important; width: auto !important; float: none !important; flex: 1 1 auto !important; min-width: 0; background: transparent !important; }
            #content ul.activity-list.group > li.subject-group:has(.grade) > a.flex-grade .content.sibling { max-width: calc(50% - 36px) !important; }
            #content ul.activity-list.group > li.subject-group h3 { padding: 0 !important; margin: 0 !important; font-size: 0.98rem !important; font-weight: 600 !important; line-height: 1.2 !important; color: var(--color-text-heading) !important; display: flex !important; flex-direction: column !important; align-items: flex-start !important; gap: 1px !important; }
            #content ul.activity-list.group > li.subject-group h3 .meta { font-size: 0.72rem !important; font-weight: 400 !important; color: var(--color-text-secondary) !important; }
            #content ul.activity-list.group > li.subject-group .flex-grade .grade { position: absolute !important; inset: 0 !important; z-index: 0 !important; width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 14px !important; display: flex !important; align-items: center !important; justify-content: center !important; pointer-events: none !important; border: none !important; }
            #content ul.activity-list.group > li.subject-group .flex-grade .grade span { font-size: 1.4rem !important; font-weight: 700 !important; line-height: 1 !important; }
            #content ul.activity-list.group > li.actions-small-1 { display: flex !important; align-items: center !important; justify-content: flex-start !important; position: relative !important; margin: 0 !important; padding: 12px 122px 12px 14px !important; background-color: var(--color-surface-subtle) !important; background-image: none !important; border: none !important; min-height: 68px !important; box-sizing: border-box !important; width: 100% !important; }
            #content ul.activity-list.group > li.actions-small-1 .list-item { padding: 0 !important; margin: 0 !important; min-height: 0 !important; display: flex !important; align-items: center !important; justify-content: flex-start !important; width: 100% !important; position: static !important; background: transparent !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card { padding: 0 !important; margin: 0 !important; display: flex !important; align-items: center !important; width: auto !important; float: none !important; position: static !important; background: transparent !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card a { display: inline-flex !important; align-items: center !important; gap: 14px !important; padding: 0 !important; margin: 0 !important; text-decoration: none !important; position: static !important; line-height: 1.2 !important; background: transparent !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card img { position: static !important; width: 44px !important; height: 44px !important; object-fit: cover !important; margin: 0 !important; border: none !important; display: block !important; flex: 0 0 44px !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card p { display: flex !important; flex-direction: column !important; align-items: flex-start !important; justify-content: center !important; align-self: center !important; gap: 2px !important; margin: 0 !important; padding: 0 !important; font-size: 0.96rem !important; font-weight: 600 !important; line-height: 1.2 !important; color: var(--color-text-heading) !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card p .pipe, #content ul.activity-list.group > li.actions-small-1 .compact.card p .meta { margin: 0 !important; padding: 0 !important; border: none !important; font-size: 0.78rem !important; font-weight: 400 !important; color: var(--color-text-secondary) !important; }
            #content ul.activity-list.group > li.actions-small-1 .compact.card p .pipe::before { content: none !important; display: none !important; }
            #content ul.activity-list.group > li.actions-small-1 > nav { position: absolute !important; top: 0 !important; right: 0 !important; bottom: 0 !important; left: auto !important; width: 108px !important; height: auto !important; margin: 0 !important; padding: 0 !important; display: flex !important; align-items: stretch !important; background-color: var(--color-surface-elevated) !important; border: none !important; }
            html[data-aurabox-page="grades"] #content ul.activity-list.group > li.actions-small-1 > nav > a.sbx-icon-only-button { position: static !important; width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; display: grid !important; place-items: center !important; background: transparent !important; border: none !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="grades"] #content ul.activity-list.group > li.actions-small-1 > nav > a.sbx-icon-only-button:hover { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-interactive-accent) !important; }
            html[data-aurabox-page="grades"] #content ul.activity-list.group > li.actions-small-1 > nav > a.sbx-icon-only-button sbx-icon { position: static !important; margin: 0 !important; padding: 0 !important; display: grid !important; place-items: center !important; width: 1.25rem !important; height: 1.25rem !important; line-height: 0 !important; --v60b208e5: 1.25rem !important; }
            #content ul.activity-list.group > li:not(.subject-group):not(.actions-small-1), #content ul.activity-list.group ul.activity-list { margin: 0 !important; padding: 0 !important; width: 100% !important; max-width: 100% !important; list-style: none !important; box-sizing: border-box !important; }
            #content ul.activity-list.group li.assessment { display: block !important; position: relative !important; width: 100% !important; padding: 9px 122px 9px 14px !important; margin: 0 !important; border: none !important; box-sizing: border-box !important; background-image: none !important; }
            #content ul.activity-list.group li.assessment:nth-child(odd) { background-color: var(--color-surface-default) !important; }
            #content ul.activity-list.group li.assessment:nth-child(even) { background-color: var(--color-surface-subtle) !important; }
            #content ul.activity-list.group li.assessment:hover { background-color: var(--color-surface-elevated) !important; }
            #content ul.activity-list.group li.assessment > .flex-grade { display: block !important; position: static !important; margin: 0 !important; padding: 0 !important; }
            #content ul.activity-list.group li.assessment > .flex-grade > .small-12.card.columns { display: block !important; padding: 0 !important; margin: 0 !important; width: auto !important; float: none !important; position: static !important; }
            .grades-assessment-link { display: inline-flex !important; align-items: flex-start !important; gap: 7px !important; position: static !important; margin: 0 !important; padding: 0 !important; text-decoration: none !important; }
            .grades-assessment-link__icon { position: static !important; inset: auto !important; transform: none !important; margin: 0.18em 0 0 0 !important; flex: 0 0 auto !important; display: inline-flex !important; width: 0.95rem !important; height: 0.95rem !important; color: var(--color-text-secondary) !important; --v60b208e5: 0.95rem !important; }
            #content ul.activity-list.group li.assessment div.small-12 a p { margin: 0 !important; color: var(--color-text-heading) !important; font-weight: 600 !important; font-size: 0.88rem !important; line-height: 1.3 !important; }
            .grades-assessment-link:hover p { color: var(--color-interactive-accent) !important; }
            #content ul.activity-list.group li.assessment .flex-grade > .small-12.card.columns > p { display: flex !important; align-items: center !important; flex-wrap: wrap !important; gap: 2px 0 !important; position: static !important; margin: 3px 0 0 0 !important; font-size: 0.76rem !important; color: var(--color-text-secondary) !important; }
            #content ul.activity-list.group li.assessment .progress-tick { position: static !important; inset: auto !important; transform: none !important; float: none !important; margin: 0 6px 0 0 !important; flex: 0 0 auto !important; display: inline-block !important; width: 7px !important; height: 7px !important; }
            #content ul.activity-list.group li.assessment [data-assessment-status-text] { color: var(--color-text-primary) !important; font-weight: 500 !important; }
            #content ul.activity-list.group li.assessment .pipe, #content ul.activity-list.group li.assessment .meta, #content ul.activity-list.group li.assessment .meta span, #content ul.activity-list.group li.assessment .meta time { color: var(--color-text-secondary) !important; font-weight: 400 !important; }
            #content ul.activity-list.group li.assessment .pipe { margin-left: 7px !important; padding-left: 0 !important; border: none !important; position: static !important; }
            #content ul.activity-list.group li.assessment .pipe::before { content: "|" !important; margin-right: 7px !important; color: var(--color-text-secondary) !important; opacity: 0.45; }
            #content ul.activity-list.group li.assessment .gradient-0, #content ul.activity-list.group li.assessment .gradient-0 span, #content ul.activity-list.group li.assessment .gradient-0 time { color: var(--sbx-color-alert, var(--color-interactive-accent)) !important; font-weight: 500 !important; }
            #content ul.activity-list.group li.assessment > .flex-grade > .grade { position: absolute !important; top: 0 !important; right: 0 !important; bottom: 0 !important; left: auto !important; width: 108px !important; min-width: 108px !important; height: auto !important; margin: 0 !important; padding: 0 10px !important; display: flex !important; align-items: center !important; justify-content: center !important; text-align: center !important; border: none !important; font-size: 1.02rem !important; font-weight: 700 !important; font-variant-numeric: tabular-nums !important; line-height: 1 !important; white-space: nowrap !important; box-sizing: border-box !important; overflow: hidden !important; }
            #content ul.activity-list.group li.assessment > .flex-grade > .grade[data-grade-long="true"] { font-size: 0.78rem !important; font-weight: 600 !important; letter-spacing: 0.01em !important; }
            #content ul.activity-list.group li.assessment > .flex-grade > .grade.gradient-none-bg { background-color: var(--color-surface-subtle) !important; }
            #content ul.activity-list.group li.assessment:nth-child(even) > .flex-grade > .grade.gradient-none-bg { background-color: var(--color-surface-elevated) !important; }
            #content ul.activity-list.group li.assessment > .flex-grade > .grade.gradient-none-bg span { color: var(--color-text-secondary) !important; font-weight: 500 !important; font-size: 0.76rem !important; }
            #content ul.activity-list.group li.assessment > .content { margin: 6px 0 0 0 !important; padding: 0 !important; display: flex !important; flex-direction: column !important; align-items: flex-start !important; gap: 4px !important; }
            #content ul.activity-list.group blockquote { background: transparent !important; border: none !important; margin: 0 !important; padding: 0 !important; font-style: normal !important; font-weight: 400 !important; font-size: 0.82rem !important; line-height: 1.48 !important; color: var(--color-text-primary) !important; }
            #content ul.activity-list.group blockquote::before, #content ul.activity-list.group blockquote::after { content: none !important; display: none !important; }
            #content ul.activity-list.group blockquote p { margin: 0 0 4px 0 !important; max-width: 920px; color: var(--color-text-primary) !important; font-style: normal !important; }
            #content ul.activity-list.group blockquote p:empty { display: none !important; }
            #content ul.activity-list.group blockquote p:last-child { margin-bottom: 0 !important; }
            #content ul.activity-list.group blockquote p, #content ul.activity-list.group blockquote span { color: var(--color-text-primary) !important; background: transparent !important; font-family: inherit !important; font-size: inherit !important; font-style: normal !important; }
            #content ul.activity-list.group li.assessment > .content > a { font-size: 0.76rem !important; font-weight: 500 !important; color: var(--color-interactive-accent) !important; text-decoration: none !important; }
            @media only screen and (max-width: 40em) {
                #content ul.activity-list.group > li.subject-group:has(.grade) > a.flex-grade .content.sibling { max-width: calc(100% - 64px) !important; }
                #content ul.activity-list.group > li.subject-group .flex-grade .grade { justify-content: flex-end !important; }
                #content ul.activity-list.group > li.actions-small-1, #content ul.activity-list.group li.assessment { padding-right: 98px !important; }
                #content ul.activity-list.group > li.actions-small-1 > nav, #content ul.activity-list.group li.assessment > .flex-grade > .grade { width: 88px !important; min-width: 88px !important; }
            }
        `);
    }

    // --- EPORTFOLIO ---

    function setupEportfolioLayoutDOM() {
        if (detectPageContext() !== "eportfolio") return;
        const m = document.querySelector("#content .small-12.large-8.island"),
            s = document.querySelector("#content .small-12.large-4.island");
        if (!m || !s) return;
        const h = m.parentElement;
        if (h && s.parentElement !== h) h.appendChild(s);
        if (h) h.classList.add("aurabox-eportfolio-grid");
    }
    function styleEportfolio() {
        addCSS(`
            html[data-aurabox-page="eportfolio"] #content > .row:first-of-type { margin-bottom: 12px !important; }
            html[data-aurabox-page="eportfolio"] ul.sub-nav { display: flex !important; flex-wrap: wrap !important; gap: 4px !important; margin: 0 !important; padding: 0 !important; list-style: none !important; }
            html[data-aurabox-page="eportfolio"] ul.sub-nav > li { margin: 0 !important; float: none !important; display: flex !important; }
            html[data-aurabox-page="eportfolio"] ul.sub-nav > li > a { display: inline-flex !important; align-items: center !important; gap: 6px !important; height: 32px !important; padding: 0 11px !important; font-size: 0.8rem !important; font-weight: 500 !important; color: var(--color-text-secondary) !important; background-color: var(--color-surface-default) !important; border: none !important; white-space: nowrap !important; }
            html[data-aurabox-page="eportfolio"] ul.sub-nav > li.active > a { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; font-weight: 600 !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio { display: flex !important; flex-direction: column !important; position: relative !important; margin: 0 0 14px 0 !important; padding: 0 !important; border: none !important; overflow: hidden; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio::before, html[data-aurabox-page="eportfolio"] .row.eportfolio::after { content: none !important; display: none !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio > .small-12.columns { padding: 0 !important; margin: 0 !important; position: relative !important; width: 100% !important; float: none !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .cover-photo { height: 200px !important; background-size: cover !important; background-position: center !important; border: none !important; margin: 0 !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio > .small-12.columns > nav { position: absolute !important; top: 10px !important; right: 10px !important; z-index: 3 !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .attachzone .dzone.button { width: 34px !important; height: 34px !important; padding: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; background-color: var(--color-surface-overlay) !important; background-image: none !important; color: var(--color-text-heading) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio > .card.small-12 { position: static !important; width: 100% !important; margin: 0 !important; padding: 0 !important; background-color: var(--color-surface-default) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .card .wrap { position: static !important; display: grid !important; grid-template-columns: auto minmax(0, 1fr) !important; grid-template-rows: auto auto !important; column-gap: 14px !important; row-gap: 2px !important; align-items: center !important; padding: 12px 16px !important; background: transparent !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .card .profile-image { grid-row: 1 / 3 !important; grid-column: 1 !important; position: static !important; width: 56px !important; height: 56px !important; object-fit: cover !important; margin: 0 !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .card h1 { grid-row: 1 !important; grid-column: 2 !important; align-self: end !important; position: static !important; margin: 0 !important; font-size: 1.25rem !important; font-weight: 700 !important; color: var(--color-text-heading) !important; }
            html[data-aurabox-page="eportfolio"] .row.eportfolio .card p.meta { grid-row: 2 !important; grid-column: 2 !important; align-self: start !important; position: static !important; margin: 0 !important; font-size: 0.8rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid { display: grid !important; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr) !important; gap: 14px !important; align-items: start !important; margin: 0 !important; }
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid::before, html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid::after { content: none !important; display: none !important; }
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island { width: auto !important; margin: 0 !important; padding: 0 !important; float: none !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 14px !important; }
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island > .row, html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island > .row > .small-12.island { margin: 0 !important; padding: 0 !important; width: 100% !important; float: none !important; overflow: hidden; }
            @media only screen and (max-width: 64em) { html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid { grid-template-columns: 1fr !important; } }
            html[data-aurabox-page="eportfolio"] h2.subheader { margin: 0 !important; padding: 10px 14px !important; font-size: 0.9rem !important; font-weight: 600 !important; color: var(--color-text-heading) !important; background-color: var(--color-surface-elevated) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island > .row > .small-12.island > section { padding: 0 !important; margin: 0 !important; background-color: var(--color-surface-default) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list, html[data-aurabox-page="eportfolio"] ul.action-list { margin: 0 !important; padding: 0 !important; list-style: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list > a, html[data-aurabox-page="eportfolio"] ul.information-list h3 a:empty, html[data-aurabox-page="eportfolio"] .component-action > a, html[data-aurabox-page="eportfolio"] .component-action > section > a:not(.button) { display: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list > li.row, html[data-aurabox-page="eportfolio"] ul.action-list > li { margin: 0 !important; padding: 0 !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list > li.row:nth-of-type(odd), html[data-aurabox-page="eportfolio"] ul.action-list > li:nth-child(odd) { background-color: var(--color-surface-default) !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list > li.row:nth-of-type(even), html[data-aurabox-page="eportfolio"] ul.action-list > li:nth-child(even) { background-color: var(--color-surface-subtle) !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list > li.row::before, html[data-aurabox-page="eportfolio"] ul.information-list > li.row::after { content: none !important; display: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row > .list-item.flex-grade { display: flex !important; align-items: stretch !important; justify-content: space-between !important; padding: 0 !important; margin: 0 !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row > .list-item.flex-grade:hover, html[data-aurabox-page="eportfolio"] ul.action-list .card:hover { background-color: var(--color-surface-elevated) !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row .card.small-12.sibling { flex: 1 1 0% !important; min-width: 0 !important; padding: 10px 14px !important; margin: 0 !important; display: flex !important; flex-direction: column !important; justify-content: center !important; gap: 2px !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row .card h3 { margin: 0 !important; font-size: 0.9rem !important; font-weight: 600 !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row .card h3 a, html[data-aurabox-page="eportfolio"] ul.action-list .card h3 a { color: var(--color-text-heading) !important; text-decoration: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row .card p.meta { margin: 0 !important; font-size: 0.76rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list li.row > .list-item.flex-grade > a { flex: 0 0 96px !important; width: 96px !important; display: flex !important; align-items: stretch !important; text-decoration: none !important; }
            html[data-aurabox-page="eportfolio"] ul.information-list .flex-grade .grade { flex: 1 1 auto !important; width: 96px !important; height: 100% !important; padding: 8px 6px !important; display: flex !important; align-items: center !important; justify-content: center !important; font-size: 0.96rem !important; font-weight: 700 !important; font-variant-numeric: tabular-nums !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .component-action { background-color: var(--color-surface-subtle) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .component-action > section { display: flex !important; justify-content: flex-end !important; gap: 6px !important; padding: 8px 12px !important; background: transparent !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] .component-action .button { margin: 0 !important; padding: 6px 12px !important; font-size: 0.78rem !important; font-weight: 500 !important; color: var(--color-text-heading) !important; background-color: var(--color-surface-elevated) !important; border: none !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .card { padding: 9px 14px !important; margin: 0 !important; width: 100% !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .card h3 { margin: 0 !important; font-size: 0.88rem !important; font-weight: 600 !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .card p.meta { margin: 2px 0 0 0 !important; font-size: 0.75rem !important; color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .compact.card { padding: 0 !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .compact.card a { display: flex !important; align-items: center !important; gap: 9px !important; padding: 8px 14px !important; text-decoration: none !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .compact.card a sbx-icon { color: var(--color-text-secondary) !important; }
            html[data-aurabox-page="eportfolio"] ul.action-list .compact.card a h3 { font-size: 0.84rem !important; font-weight: 500 !important; color: var(--color-text-primary) !important; margin: 0 !important; }
            html[data-aurabox-page="eportfolio"] #profile-imageslideshow { background-color: var(--color-surface-default) !important; border: none !important; width: 100% !important; --swiper-navigation-color: var(--color-text-heading); --swiper-pagination-color: var(--color-interactive-accent); }
            html[data-aurabox-page="eportfolio"] #profile-imageslideshow .swiper-slide { display: flex !important; align-items: center !important; justify-content: center !important; padding: 12px !important; font-size: 0 !important; }
            html[data-aurabox-page="eportfolio"] #profile-imageslideshow .swiper-slide img { max-width: 100% !important; max-height: 440px !important; object-fit: contain !important; }
        `);
    }

    // --- CALENDAR & DUE WORK ---

    function styleCalendarEvent(el) {
        if (!(el instanceof HTMLElement) || el.tagName === "TR") return;
        if (!el.dataset.auraboxBaseRgb) {
            const rgb = (el.style.backgroundColor || "").match(/\d+/g);
            if (rgb && rgb.length >= 3)
                el.dataset.auraboxBaseRgb = `${rgb[0]},${rgb[1]},${rgb[2]}`;
        }
        const scheme = resolveColorScheme(theme);
        const solidMode = theme.backgroundMode === "solid";
        const surfaceAlpha = getSurfaceAlphaFloat();
        const effScale = solidMode ? 1 : Math.min(1, surfaceAlpha / 0.25);
        let headingColor = theme["accent"];
        if (el.dataset.auraboxBaseRgb) {
            const [r, g, b] = el.dataset.auraboxBaseRgb.split(",").map(Number);
            const op =
                (Math.max(16, Number(theme.timetableColorOpacity ?? 14)) /
                    100) *
                effScale;
            el.style.setProperty(
                "background-color",
                `rgba(${r}, ${g}, ${b}, ${op})`,
                "important",
            );
            el.style.setProperty("border-color", "transparent", "important");
            el.dataset.auraboxAppliedBg = el.style.backgroundColor;
            const mix =
                Math.max(
                    0,
                    Math.min(100, Number(theme.timetableHeadingMix ?? 55)),
                ) / 100;
            const [ar, ag, ab] = hexToRgb(theme["accent"]);
            const hr = Math.round(ar * (1 - mix) + r * mix),
                hg = Math.round(ag * (1 - mix) + g * mix),
                hb = Math.round(ab * (1 - mix) + b * mix);
            headingColor =
                scheme === "light"
                    ? ensureReadableGradeFg(
                          rgbToHex(hr, hg, hb),
                          blendRgb([r, g, b], hexToRgb(theme["surface"]), op),
                          scheme,
                      )
                    : `rgb(${hr}, ${hg}, ${hb})`;
        }
        const cont = el.querySelector(".event-container");
        if (cont)
            cont.style.setProperty("color", theme["text-primary"], "important");
        const time = el.querySelector("b.fc-event-title, .fc-event-time");
        if (time)
            time.style.setProperty(
                "color",
                theme["text-secondary"],
                "important",
            );
        const ttl = el.querySelector("span.fc-event-title");
        if (ttl) ttl.style.setProperty("color", headingColor, "important");
    }
    const refreshCalendarEvents = (root = document) => {
        if (root instanceof HTMLElement) {
            const h = root.classList?.contains("fc-event")
                ? root
                : root.closest?.(".fc-event");
            if (h) styleCalendarEvent(h);
        }
        (root.querySelectorAll?.(".fc-event") || []).forEach(
            styleCalendarEvent,
        );
    };
    function styleCalendarAndDueWork() {
        addCSS(`
            @media only screen and (min-width: 40.0625em) {
                html[data-aurabox-page="calendar"] #content > .row:has(#calendar, .fc), html[data-aurabox-page="calendar"] #content > .row:has(#calendar, .fc) > .island,
                html[data-aurabox-page="calendar"] #content > .row:has(#calendar, .fc) > .columns, html[data-aurabox-page="calendar"] #content > .row:has(#calendar, .fc) section,
                html[data-aurabox-page="calendar"] #calendar, html[data-aurabox-page="calendar"] #calendar > div, html[data-aurabox-page="calendar"] .fc {
                    flex: 1 1 0% !important; min-height: 0 !important; display: flex !important; flex-direction: column !important;
                }
                html[data-aurabox-page="calendar"] .fc .fc-view-harness { flex: 1 1 0% !important; min-height: 0 !important; height: auto !important; }
            }
            .fc { --fc-event-bg-color: var(--color-surface-elevated); --fc-event-border-color: transparent; --fc-event-text-color: var(--color-text-primary); --fc-border-color: transparent; }
            .fc .fc-scrollgrid, .fc .fc-scrollgrid > thead > tr > th, .fc .fc-scrollgrid > tbody > tr > td,
            .fc .fc-timegrid-slots table, .fc .fc-timegrid-cols table, .fc .fc-timegrid-cols td,
            .fc .fc-timegrid-col, .fc .fc-timegrid-slot, .fc .fc-daygrid-day, .fc .fc-daygrid-body td.fc-timegrid-axis { background-color: transparent !important; backdrop-filter: none !important; }
            .fc .fc-timegrid-slots { z-index: 1 !important; }
            .fc .fc-timegrid-cols { z-index: 2 !important; }
            .fc .fc-view-harness { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); overflow: hidden; }
            .fc .fc-col-header-cell, .fc .fc-timegrid-axis, .fc .fc-list-day-cushion { background-color: var(--color-surface-subtle) !important; backdrop-filter: none !important; }
            .fc-header-toolbar.fc-toolbar.fc-toolbar-ltr { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); padding: 8px 12px; margin-bottom: 8px !important; }
            .fc-toolbar { border: none !important; }
            .fc .fc-toolbar-title { font-size: clamp(1rem, 1.15vw, 1.25rem) !important; color: var(--color-text-heading) !important; }
            .fc .fc-button { background-color: var(--color-surface-subtle) !important; color: var(--color-text-primary) !important; border: none !important; margin: 0 2px 0 0 !important; padding: 6px 10px !important; font-size: 0.8rem !important; }
            .fc .fc-button:hover, .fc .fc-button.fc-button-active { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; }
            .fc .fc-col-header-cell a { color: var(--color-text-heading); text-decoration: none !important; }
            .fc .fc-timegrid-axis-cushion, .fc .fc-timegrid-slot-label-cushion { color: var(--color-text-secondary) !important; font-size: 0.74rem !important; }
            a.fc-daygrid-day-number { color: var(--color-text-primary); text-decoration: none !important; }
            .fc .fc-day-other .fc-daygrid-day-number { color: var(--color-text-secondary); opacity: 0.55; }
            .fc .fc-cell-shaded { background: var(--color-surface-elevated) !important; }
            .fc-theme-standard th, .fc-theme-standard td, .fc-theme-standard thead, .fc-theme-standard tbody, .fc-theme-standard .fc-divider, .fc-theme-standard .fc-row, .fc-theme-standard .fc-content, .fc-theme-standard .fc-popover, .fc-theme-standard .fc-list-view, .fc-theme-standard .fc-list-heading td, .fc .fc-row .fc-content-skeleton td, .fc-theme-standard .fc-scrollgrid, .fc-list-table td, .fc-list-table th, .fc-list-table tr, .fc-theme-standard .fc-timegrid-slot-label, .fc-theme-standard .fc-timegrid-slot-lane, .fc-theme-standard .fc-timegrid-slot-minor { border: none !important; }
            .fc-theme-standard .fc-timegrid-slots tbody tr:nth-child(4n+3) .fc-timegrid-slot-lane, .fc-theme-standard .fc-timegrid-slots tbody tr:nth-child(4n+4) .fc-timegrid-slot-lane { background-color: var(--effect-cal-slot) !important; }
            .fc-theme-standard .fc-day-sat.fc-daygrid-day, .fc-theme-standard .fc-day-sun.fc-daygrid-day { background-color: var(--effect-cal-weekend) !important; }
            .fc .fc-daygrid-day.fc-day-today, .fc .fc-timegrid-col.fc-day-today { background-color: var(--effect-cal-today) !important; }
            .fc .fc-col-header-cell.fc-day-today > div { background-color: var(--effect-cal-today-head) !important; }
            .fc .fc-col-header-cell.fc-day-today a { color: var(--color-interactive-accent) !important; font-weight: 700 !important; }
            .fc-event-main { backdrop-filter: none !important; background: transparent !important; padding: 3px 6px !important; height: 100% !important; display: flex !important; align-items: flex-start !important; overflow: hidden !important; box-sizing: border-box !important; }
            a.fc-event { background-color: var(--color-surface-elevated) !important; color: var(--color-text-primary) !important; border: none !important; }
            a.fc-event:hover { filter: brightness(1.14); }
            .fc .fc-event.sbx-related-event-muted { filter: opacity(0.55) !important; }
            .fc .fc-event.sbx-related-event-target { filter: brightness(1.2) !important; }
            .fc .event-container { padding: 0 !important; width: 100% !important; font-size: 0.72rem !important; line-height: 1.25 !important; display: flex !important; align-items: center !important; gap: 5px !important; white-space: nowrap !important; overflow: hidden !important; }
            .fc b.fc-event-title, .fc .fc-event-time { font-size: 0.72rem !important; font-weight: 400 !important; font-variant-numeric: tabular-nums !important; line-height: 1.25 !important; color: var(--color-text-secondary) !important; flex-shrink: 0 !important; padding: 0 !important; }
            .fc span.fc-event-title { font-size: 0.72rem !important; font-weight: 600 !important; line-height: 1.25 !important; min-width: 0 !important; flex: 1 1 auto !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; padding: 0 !important; }
            .fc-list-event td { background: transparent !important; }
            .fc-list-event:hover td { background-color: var(--color-surface-subtle) !important; }
            #filter_panel > section { padding: 0 !important; overflow: hidden; }
            #filter_panel .small-12.column.no-pad { background: transparent !important; padding: 0 !important; }
            #filter_panel ul.filter-dropdown { margin: 0 !important; padding: 0 !important; gap: 0 !important; display: flex !important; align-items: stretch !important; }
            #filter_panel .filter-dropdown .filter-component { border: none !important; margin: 0 !important; display: flex !important; align-items: stretch !important; }
            #filter_panel .filter-dropdown .filter-component:nth-child(odd) { background-color: var(--color-surface-default) !important; }
            #filter_panel .filter-dropdown .filter-component:nth-child(even) { background-color: var(--color-surface-subtle) !important; }
            #filter_panel li sbx-pop-out { background: transparent !important; width: 100%; }
            #filter_panel li sbx-pop-out:hover { background-color: var(--color-surface-elevated) !important; }
            #filter_panel .filter-component.btn { padding: 0 !important; }
            #filter_panel .filter-component.btn > a.button, #filter_panel .filter-component.btn > button { width: 100%; height: 100%; min-height: 40px; margin: 0 !important; padding: 8px 16px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; background: transparent !important; border: none !important; border-radius: 0 !important; }
            #filter_panel #defaults_reset { color: var(--color-text-secondary) !important; }
            #filter_panel #submit_button { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; font-weight: 600; }
            #filter_panel #submit_button:hover { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-interactive-accent) !important; }
            [data-applied-filter-tab] { background-color: var(--color-surface-elevated) !important; color: var(--color-text-primary) !important; border: none !important; }
            .flatpickr-calendar { background-color: var(--color-surface-overlay) !important; backdrop-filter: blur(var(--effect-blur-heavy)); border: none !important; color: var(--color-text-primary) !important; }
            .flatpickr-months .flatpickr-month, .flatpickr-current-month .flatpickr-monthDropdown-months, .flatpickr-months .flatpickr-prev-month, .flatpickr-months .flatpickr-next-month, span.flatpickr-weekday { background: transparent !important; color: var(--color-text-heading) !important; fill: var(--color-text-heading) !important; }
            .flatpickr-day { color: var(--color-text-primary) !important; border: none !important; }
            .flatpickr-day.prevMonthDay, .flatpickr-day.nextMonthDay { color: var(--color-text-secondary) !important; opacity: 0.45; }
            .flatpickr-day:hover { background-color: var(--color-surface-subtle) !important; }
            .flatpickr-day.today { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-text-heading) !important; }
            .flatpickr-day.selected { background-color: var(--color-interactive-accent) !important; color: var(--color-interactive-accent-fg) !important; }
        `);
    }

    // --- NEWS, MODALS & AURABOX UI ---

    function styleNewsAndFeed() {
        addCSS(`
            .tabs { background: var(--color-surface-default) !important; border: none !important; }
            .tabs dd > a, .tabs .tab-title > a { color: var(--color-text-primary) !important; background: transparent !important; border: none !important; text-decoration: none !important; }
            .tabs dd > a:hover, .tabs .tab-title > a:hover, .tabs dd.active > a, .tabs .tab-title.active > a { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; border: none !important; }
            .side-nav { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); }
            .side-nav li.active > a:first-child:not(.button) { background-color: var(--color-surface-elevated) !important; color: var(--color-text-heading) !important; }
            .news-post > .small-12.island { overflow: hidden; }
            .news-post > .small-12.island > section, .news-post section.banner.content { background: transparent !important; backdrop-filter: none !important; padding: 0 !important; margin: 0 !important; }
            .news-post section.banner.content img { width: 100%; display: block; max-height: 400px; object-fit: cover; }
            .news-post section.detail.content { background-color: var(--color-surface-default) !important; backdrop-filter: blur(var(--effect-blur)) brightness(var(--effect-brightness)); padding: 22px 26px !important; }
            .news-post .title-section h1 { margin: 0 !important; }
            .news-post .meta { margin: 8px 0 18px 0 !important; padding: 0 !important; border: none !important; font-size: 0.85rem; color: var(--color-text-secondary) !important; }
            .news-post .immersive-reader-button { background: transparent !important; padding: 4px 6px !important; }
            html[data-aurabox-scheme="dark"] .news-post .immersive-reader-button img { filter: invert(0.88); }
            .news-post article, section.detail.content article, #news-component article, #news-container article { color: var(--color-text-primary) !important; font-size: 0.96rem; line-height: 1.65; }
            .news-post article p, section.detail.content article p, #news-component article p, #news-container article p { color: var(--color-text-primary) !important; margin-bottom: 0.9rem; }
            .news-post article span, .news-post article div, .news-post article li, .news-post article em, .news-post article font, section.detail.content article span, section.detail.content article div, section.detail.content article li { color: var(--color-text-primary) !important; background: transparent !important; font-family: inherit !important; }
            .news-post article strong, .news-post article b, section.detail.content article strong, section.detail.content article b { color: var(--color-text-heading) !important; background: transparent !important; }
            .news-post article a, section.detail.content article a { color: var(--color-interactive-accent) !important; }
            .feed, .feed-column, .subheader { background: transparent !important; border: none !important; }
            .subheader { color: var(--color-text-heading) !important; }
            .subheader time { color: inherit !important; }
        `);
    }
    function styleModalsAndNotifications() {
        const alphaFloat = getSurfaceAlphaFloat();
        const darkBackdrop = Number((0.68 * alphaFloat).toFixed(3));
        const lightBackdrop = Number((0.32 * alphaFloat).toFixed(3));
        addCSS(`
            body .reveal-modal, .modal__container { background-color: var(--color-surface-overlay) !important; backdrop-filter: blur(var(--effect-blur-heavy)); border: none !important; color: var(--color-text-primary) !important; }
            html[data-aurabox-scheme="dark"] .modal__background { background-color: rgba(0,0,0,${darkBackdrop}) !important; }
            html[data-aurabox-scheme="light"] .modal__background { background-color: rgba(0,0,0,${lightBackdrop}) !important; }
            .sbx-tooltip__content, .sbx-tooltip__arrow, .sbx-toast { background-color: var(--color-surface-overlay) !important; color: var(--color-text-heading) !important; border: none !important; backdrop-filter: blur(var(--effect-blur)); }
        `);
    }
    function styleAuraBoxUI() {
        addCSS(`
            #aurabox-modal, #aurabox-update-popup, #aurabox-schema-popup, #aurabox-version-popup { background-color: var(--color-surface-modal) !important; backdrop-filter: blur(14px); border: none !important; color: var(--color-text-primary) !important; font-family: sans-serif; font-size: 13px; box-sizing: border-box; }
            #aurabox-modal { width: 600px; max-width: 94vw; max-height: calc(100dvh - 24px); overflow-y: auto; padding: 14px 16px; }
            #aurabox-update-popup, #aurabox-schema-popup, #aurabox-version-popup { position: relative; width: 430px; max-width: 92vw; margin: auto; padding: 16px; line-height: 1.45; }
            #aurabox-modal strong, #aurabox-update-popup strong, #aurabox-schema-popup strong, #aurabox-version-popup strong { color: var(--color-text-heading) !important; }
            #aurabox-modal label, #aurabox-modal span, #aurabox-update-popup div, #aurabox-schema-popup div, #aurabox-version-popup div { color: var(--color-text-primary) !important; }
            #aurabox-schema-popup .aurabox-popup-title, #aurabox-version-popup .aurabox-popup-title { font-size: 14px; margin-bottom: 6px; }
            #aurabox-schema-popup .aurabox-popup-body, #aurabox-version-popup .aurabox-popup-body { font-size: 13px; }
            #aurabox-schema-popup .aurabox-popup-actions, #aurabox-version-popup .aurabox-popup-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 14px; }
            #aurabox-schema-popup button, #aurabox-version-popup button { height: 32px !important; min-height: 32px !important; max-height: 32px !important; padding: 0 12px !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: 1 !important; font-size: 12.5px !important; box-sizing: border-box !important; }
            #aurabox-modal .aurabox-modal-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; }
            #aurabox-modal .aurabox-modal-header strong { font-size: 14px; line-height: 1; }
            #aurabox-modal #aurabox-close-btn { width: 28px !important; height: 28px !important; min-width: 28px !important; min-height: 28px !important; max-width: 28px !important; max-height: 28px !important; flex: 0 0 28px !important; padding: 0 !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: 1 !important; font-size: 13px !important; box-sizing: border-box !important; }
            #aurabox-modal .aurabox-field { margin-bottom: 8px; }
            #aurabox-modal .aurabox-field label { display: block; font-size: 11.5px; line-height: 1.25; margin-bottom: 3px; color: var(--color-text-secondary) !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            #aurabox-modal .aurabox-preset-row { display: flex !important; align-items: stretch !important; gap: 6px !important; }
            #aurabox-modal .aurabox-row-bg { display: grid; grid-template-columns: 164px minmax(0, 1fr); gap: 8px; align-items: end; }
            #aurabox-modal .aurabox-row-font { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; align-items: end; }
            #aurabox-modal .aurabox-row-bg > div, #aurabox-modal .aurabox-row-font > div { min-width: 0; }
            #aurabox-modal .aurabox-seg { display: flex; gap: 4px; }
            #aurabox-modal .aurabox-seg button { flex: 1 1 0%; min-width: 0; padding: 0 8px !important; }
            #aurabox-modal input[type="text"], #aurabox-modal select { width: 100%; height: 34px !important; min-height: 34px !important; max-height: 34px !important; margin: 0 !important; padding: 0 10px !important; line-height: 1 !important; box-sizing: border-box !important; background-color: var(--color-surface-input-solid) !important; color: var(--color-text-heading) !important; border: none !important; }
            #aurabox-modal select { padding-right: 30px !important; }
            #aurabox-modal .aurabox-mono-input { font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important; font-size: 12px !important; }
            #aurabox-modal .aurabox-preset-row select { flex: 1 1 0% !important; min-width: 0 !important; }
            #aurabox-modal .aurabox-preset-row button, #aurabox-modal .aurabox-seg button { height: 34px !important; min-height: 34px !important; max-height: 34px !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: 1 !important; box-sizing: border-box !important; }
            #aurabox-modal .aurabox-preset-row button { flex: 0 0 auto !important; padding: 0 14px !important; }
            #aurabox-modal .aurabox-sliders-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; margin-bottom: 10px; }
            #aurabox-modal .aurabox-slider-cell { min-width: 0; }
            #aurabox-modal .aurabox-slider-head { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 2px; font-size: 11.5px; line-height: 1.25; }
            #aurabox-modal .aurabox-slider-head label { color: var(--color-text-secondary) !important; margin: 0 !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            #aurabox-modal .aurabox-slider-head span { color: var(--color-text-heading) !important; font-variant-numeric: tabular-nums; flex-shrink: 0; }
            #aurabox-modal input[type="range"] { width: 100%; height: 18px; background: transparent !important; accent-color: var(--color-interactive-accent) !important; border: none !important; padding: 0 !important; margin: 0 !important; cursor: pointer; display: block; }
            #aurabox-modal .aurabox-gen-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 8px; margin-bottom: 10px; background-color: color-mix(in srgb, var(--color-text-primary) 5%, transparent) !important; }
            #aurabox-modal .aurabox-gen-label { font-size: 12px; font-weight: 500; color: var(--color-text-secondary) !important; white-space: nowrap; }
            #aurabox-modal .aurabox-gen-controls { display: flex; align-items: center; gap: 6px; }
            #aurabox-modal .aurabox-gen-controls .aurabox-seg button { flex: 0 0 auto; height: 30px !important; min-height: 30px !important; max-height: 30px !important; padding: 0 11px !important; font-size: 12px !important; }
            #aurabox-modal #aurabox-gen-btn { height: 30px !important; min-height: 30px !important; max-height: 30px !important; padding: 0 12px !important; font-size: 12px !important; font-weight: 600 !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }
            #aurabox-modal .aurabox-footer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; }
            #aurabox-modal .aurabox-footer-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
            #aurabox-modal .aurabox-footer-group button { height: 32px !important; min-height: 32px !important; max-height: 32px !important; padding: 0 12px !important; margin: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: 1 !important; font-size: 12.5px !important; box-sizing: border-box !important; }
            #aurabox-modal button, #aurabox-update-popup button, #aurabox-schema-popup button, #aurabox-version-popup button { background-color: var(--color-surface-elevated-solid) !important; color: var(--color-text-heading) !important; border: none !important; cursor: pointer; }
            #aurabox-modal button[data-active="true"] { background-color: var(--color-interactive-accent) !important; color: var(--color-interactive-accent-fg) !important; font-weight: 600 !important; }
            #aurabox-modal button:hover, #aurabox-update-popup button:hover, #aurabox-schema-popup button:hover, #aurabox-version-popup button:hover { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-text-heading) !important; }
            #aurabox-modal button[data-active="true"]:hover { background-color: var(--color-interactive-accent) !important; color: var(--color-interactive-accent-fg) !important; }
            #aurabox-modal #aurabox-apply-btn { font-weight: 600 !important; padding: 0 13px !important; }
            #aurabox-modal #aurabox-save-btn, #aurabox-update-popup #aurabox-update-link, #aurabox-schema-popup .aurabox-popup-apply, #aurabox-version-popup .aurabox-popup-apply { background-color: var(--color-interactive-accent-subtle) !important; color: var(--color-text-heading) !important; font-weight: 600 !important; display: inline-flex; }
            #aurabox-modal #aurabox-save-btn { padding: 0 15px !important; }
            #aurabox-modal #aurabox-save-btn:hover, #aurabox-update-popup #aurabox-update-link:hover, #aurabox-schema-popup .aurabox-popup-apply:hover, #aurabox-version-popup .aurabox-popup-apply:hover { background-color: var(--color-interactive-accent) !important; color: var(--color-interactive-accent-fg) !important; }
            @media only screen and (max-width: 520px) {
                #aurabox-modal .aurabox-row-bg, #aurabox-modal .aurabox-row-font, #aurabox-modal .aurabox-sliders-grid { grid-template-columns: 1fr; }
                #aurabox-modal .aurabox-gen-row { flex-wrap: wrap; }
            }
        `);
    }
    // --- SELECTIVE CORNER ROUNDING ---

    function styleRounding() {
        if (clampCornerRadius(theme.cornerRadius) <= 0) return;
        addCSS(`
            #content ul.activity-list.group,
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) > .island > section,
            html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns:has(.scrollable),
            html[data-aurabox-page="eportfolio"] .row.eportfolio,
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island > .row > .small-12.island,
            html[data-aurabox-page="homepage"] #component-layout .column-left > .component-container,
            html[data-aurabox-page="homepage"] #component-layout .column-right > .component-container,
            html[data-aurabox-page="calendar"] .fc-header-toolbar.fc-toolbar.fc-toolbar-ltr,
            html[data-aurabox-page="calendar"] .fc .fc-view-harness,
            .news-post > .small-12.island, #filter_panel > section,
            body .reveal-modal, .modal__container, .flatpickr-calendar,
            .sbx-header-search__results, #account-content, .f-dropdown,
            .sbx-tooltip__content, .sbx-toast, #aurabox-modal, #aurabox-update-popup, #aurabox-schema-popup, #aurabox-version-popup,
            .c-card, .c-island, .tabs, .side-nav, .alert-box { border-radius: var(--radius-container) !important; }
            #content ul.activity-list.group,
            html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns:has(.scrollable),
            html[data-aurabox-page="eportfolio"] .row.eportfolio,
            html[data-aurabox-page="eportfolio"] .aurabox-eportfolio-grid > .island > .row > .small-12.island,
            html[data-aurabox-page="homepage"] #component-layout .column-left > .component-container,
            html[data-aurabox-page="homepage"] #component-layout .column-right > .component-container,
            html[data-aurabox-page="calendar"] .fc .fc-view-harness,
            .news-post > .small-12.island, #filter_panel > section { overflow: hidden !important; }
            #content .context-switch nav a, #content .context-switch select,
            .timetable-header-flex dl.sub-nav dd a,
            html[data-aurabox-page="eportfolio"] ul.sub-nav > li > a,
            html[data-aurabox-page="eportfolio"] .component-action .button,
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile,
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post textarea,
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post input,
            html[data-aurabox-page="homepage"] #component-layout .editPanel.socialstream-new-post .button,
            html[data-aurabox-page="homepage"] #component-layout .component-action .button,
            html[data-aurabox-page="homepage"] #component-layout ul.grid > li > .card,
            html[data-aurabox-page="homepage"] #component-layout .socialstream-attachment img,
            .fc .fc-button, #aurabox-modal input[type="text"], #aurabox-modal select, #aurabox-modal button, #aurabox-modal .aurabox-gen-row,
            #aurabox-update-popup button, #aurabox-schema-popup button, #aurabox-version-popup button, .account-menu__link, .left-off-canvas-menu ul.off-canvas-list li a,
            html[data-aurabox-page="eportfolio"] .row.eportfolio .card .profile-image,
            html[data-aurabox-page="grades"] #content > .row:has(> .island > section > ul.action-list):has(> .columns .context-switch) .card a img,
            #content ul.activity-list.group > li.actions-small-1 .compact.card img,
            html[data-aurabox-page="homepage"] #component-layout .Schoolbox_Blog_Homepage_Component_Controller .card.small-12 img,
            html[data-aurabox-page="homepage"] #component-layout [data-socialstream-row] .compact.card img { border-radius: var(--radius-control) !important; }
            a.fc-event, .flatpickr-day, [data-applied-filter-tab], *::-webkit-scrollbar-thumb { border-radius: var(--radius-sm) !important; }
            html[data-aurabox-page="timetable"] .row[data-timetable-wrapper]:not(.hide) > .small-12.columns > .scrollable,
            table.timetable th, table.timetable td, .timetable-subject, .timetable-small .island, .progress-tick,
            #content ul.activity-list.group > li, #content ul.activity-list.group > li.actions-small-1 > nav,
            #content ul.activity-list.group > li.actions-small-1 > nav > a.sbx-icon-only-button,
            #content ul.activity-list.group li.assessment > .flex-grade > .grade,
            html[data-aurabox-page="eportfolio"] ul.information-list .flex-grade .grade,
            html[data-aurabox-page="homepage"] #component-layout .component-titlebar,
            html[data-aurabox-page="homepage"] #component-layout ul.tileList > li.tile .title,
            html[data-aurabox-page="homepage"] #component-layout .empty-state,
            #filter_panel .filter-component, #filter_panel .filter-component > .button { border-radius: 0 !important; }
        `);
    }

    // --- INITIALIZATION ---

    detectPageContext();
    registerDomHandler(removeClassCardImages);
    registerDomHandler(refreshTimetableSubjects);
    registerDomHandler(refreshAllGradeElements);
    registerDomHandler(refreshCalendarEvents);

    onDomReady(() => {
        const page = detectPageContext();
        document.documentElement.appendChild(styleElement);
        setupTimetableLayoutDOM();
        setupEportfolioLayoutDOM();
        addCredits();
        runAllDomHandlers(document);
        if (page === "calendar")
            setTimeout(() => window.dispatchEvent(new Event("resize")), 100);
    });

    window.addEventListener("load", () => {
        setupEportfolioLayoutDOM();
        runAllDomHandlers(document);
        if (detectPageContext() === "calendar")
            window.dispatchEvent(new Event("resize"));
    });

    document.addEventListener("FILTER__CONTENT_LOADED", () =>
        setTimeout(() => refreshCalendarEvents(document), 0),
    );
    document.addEventListener("FILTER__LOADED", () =>
        setTimeout(() => refreshCalendarEvents(document), 0),
    );

    GM_registerMenuCommand("AuraBox", openThemeModal);

    loadSavedTheme();
    applyTheme();
    checkForUpdates();
})();
