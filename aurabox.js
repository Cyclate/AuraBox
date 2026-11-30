// ==UserScript==
// @name         AuraBox
// @namespace    http://tampermonkey.net/
// @version      v0.3.1
// @description  Theming Agent for SchoolBox
// @author       Cyclate
// @match        [SCHOOLBOX URL]/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
    "use strict";

    const VERSION = "v0.3.1";
    const VERSION_CHECK_URL =
        "https://raw.githubusercontent.com/Cyclate/AuraBox/main/latest-version.txt";
    const RELEASES_URL = "https://github.com/Cyclate/AuraBox/releases";

    const defaultTransparency = "40";

    // CONFIGURATION

    const translucentThemeKeys = [
        "background",
        "background_light",
        "background_lighter",
        "surface",
        "tableBg",
        "tableHeader",
        "selectionBg",
    ];

    const defaultTheme = {
        transparency: defaultTransparency,
        blur_amount: 10,
        timetableColorOpacity: 11,
        timetableHeadingMix: 63,
        backgroundImage: "https://w.wallhaven.cc/full/ml/wallhaven-mlr9v8.jpg",

        background: "#121113" + defaultTransparency,
        background_light: "#1f1c21" + defaultTransparency,
        background_lighter: "#2e2b31" + defaultTransparency,
        surface: "#171519" + defaultTransparency,
        border: "#121113",
        text: "#e6e3e8",
        secondaryText: "#b3abba",
        heading: "#f5f3f7",
        accent: "#a670db",
        accent_darker: "#382150",
        tableBg: "#1a181b" + defaultTransparency,
        tableHeader: "#242126" + defaultTransparency,
        inputBg: "#211f23",
        inputDisabled: "#141316",
        selectionBg: "#6629a3" + defaultTransparency,
        selectionText: "#ffffff",
        scroll_track: "#1a191a",
        scroll_thumb: "#403d42",
        scroll_thumb_hover: "#59565d",
        scroll_thumb_active: "#736f77",
        scroll_corner: "#1a191a",
    };

    const defaultGradeTheme = [
        "#995cd6",
        "#8c4dcb",
        "#8040bf",
        "#733fa6",
        "#663d8f",
        "#593a78",
        "#4d3663",
        "#403050",
    ];

    let theme = { ...defaultTheme };
    let gradeTheme = [...defaultGradeTheme];

    const styleElement = document.createElement("style");
    let observersInitialized = false;

    // --- UPDATE CHECKER ---

    function parseVersionParts(ver) {
        return String(ver || "")
            .replace(/^v/i, "")
            .split(/[^0-9]+/)
            .filter(Boolean)
            .map(Number);
    }

    function isNewerVersion(current, latest) {
        const cur = String(current || "").trim();
        const lat = String(latest || "").trim();
        if (!lat || cur === lat) return false;

        const curIsAlpha = /alpha/i.test(cur);
        const latIsAlpha = /alpha/i.test(lat);
        if (curIsAlpha && !latIsAlpha) return true;
        if (!curIsAlpha && latIsAlpha) return false;

        const curParts = parseVersionParts(cur);
        const latParts = parseVersionParts(lat);
        const len = Math.max(curParts.length, latParts.length);

        for (let i = 0; i < len; i++) {
            const a = curParts[i] || 0;
            const b = latParts[i] || 0;
            if (b > a) return true;
            if (b < a) return false;
        }
        return false;
    }

    function showUpdatePopup(latestVersion) {
        const render = () => {
            if (document.getElementById("aurabox-update-overlay")) return;

            const overlay = document.createElement("div");
            overlay.id = "aurabox-update-overlay";
            overlay.style.cssText = `
                position: fixed; inset: 0; background: rgba(0,0,0,0.72);
                z-index: 10002; display: flex; justify-content: center; align-items: center;
            `;

            const popup = document.createElement("div");
            popup.id = "aurabox-update-popup";
            popup.innerHTML = `
                <span><strong>AuraBox ${latestVersion}</strong> is out! (You have ${VERSION})</span>
                <button id="aurabox-update-link" type="button" onclick="window.open('${RELEASES_URL}', '_blank', 'noopener,noreferrer')" style="margin-left:4px; padding:4px 12px; border:1px solid #111; background:#111; color:#fff; font-weight:600; cursor:pointer;">Update</button>
                <button id="aurabox-update-dismiss" type="button" style="margin-left:10px; padding:4px 10px; border:1px solid #ccc; background:transparent; cursor:pointer;">Later</button>`;
            overlay.appendChild(popup);
            document.body.appendChild(overlay);
            document.getElementById("aurabox-update-dismiss").onclick = () =>
                overlay.remove();
            overlay.onclick = (e) => {
                if (e.target === overlay) overlay.remove();
            };
        };

        if (document.body) {
            render();
        } else {
            document.addEventListener("DOMContentLoaded", render, {
                once: true,
            });
        }
    }

    function checkForUpdates() {
        GM_xmlhttpRequest({
            method: "GET",
            url: `${VERSION_CHECK_URL}?t=${Date.now()}`,
            onload: (res) => {
                if (res.status < 200 || res.status >= 300) return;
                const latestVersion = (res.responseText || "").trim();
                if (isNewerVersion(VERSION, latestVersion)) {
                    showUpdatePopup(latestVersion);
                }
            },
        });
    }

    // --- COLOR MATH FUNCTIONS ---

    function rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b),
            min = Math.min(r, g, b);
        let h,
            s,
            l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                case b:
                    h = (r - g) / d + 4;
                    break;
            }
            h /= 6;
        }
        return [h * 360, s, l];
    }

    function hslToHex(h, s, l) {
        l /= 100;
        const a = (s * Math.min(l, 1 - l)) / 100;
        const f = (n) => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color)
                .toString(16)
                .padStart(2, "0");
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    function hexToRgb(hex) {
        if (typeof hex !== "string") return [130, 179, 232];
        const clean = hex.trim().replace("#", "");
        if (clean.length < 6) return [130, 179, 232];
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
            return [130, 179, 232];
        }
        return [r, g, b];
    }

    function applyAlphaToHex(hex, alphaHex) {
        if (typeof hex !== "string") return hex;
        const clean = hex.trim();
        if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(clean)) {
            return clean.slice(0, 7) + alphaHex;
        }
        return hex;
    }

    function toSolidHex(hex) {
        if (typeof hex !== "string") return "#12161c";
        const clean = hex.trim();
        if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(clean)) {
            return clean.slice(0, 7);
        }
        return clean;
    }

    function hexAlphaToPercent(alphaHex) {
        const parsed = parseInt(String(alphaHex || defaultTransparency), 16);
        if (Number.isNaN(parsed)) return 37;
        return Math.max(0, Math.min(100, Math.round((parsed / 255) * 100)));
    }

    function percentToHexAlpha(percent) {
        const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
        return Math.round((clamped / 100) * 255)
            .toString(16)
            .padStart(2, "0");
    }

    function setThemeTransparency(alphaHex) {
        const normalized = /^[0-9a-fA-F]{2}$/.test(String(alphaHex))
            ? String(alphaHex).toLowerCase()
            : defaultTransparency;
        theme.transparency = normalized;
        for (const key of translucentThemeKeys) {
            theme[key] = applyAlphaToHex(theme[key], normalized);
        }
    }

    // --- THEME STORAGE, GENERATION, IMPORT & EXPORT ---

    function loadSavedTheme() {
        const savedData = GM_getValue("AuraBoxTheme", null);
        if (savedData && savedData.theme) {
            theme = { ...defaultTheme, ...savedData.theme };
            if (
                Array.isArray(savedData.gradeTheme) &&
                savedData.gradeTheme.length > 0
            ) {
                gradeTheme = [...savedData.gradeTheme];
            }
        } else {
            theme = { ...defaultTheme };
            gradeTheme = [...defaultGradeTheme];
        }
    }

    function saveTheme() {
        GM_setValue("AuraBoxTheme", {
            theme,
            gradeTheme,
            timestamp: new Date().toISOString(),
        });
    }

    function generateThemeFromImage(imageUrl, onSuccess) {
        const url = (imageUrl || "").trim();
        if (!url) {
            showNotification("Background URL cannot be empty.", true);
            return;
        }

        showNotification("Generating theme from image...", false);

        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = url;

        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                canvas.width = 100;
                canvas.height = Math.max(
                    1,
                    Math.round(100 * (img.height / img.width)),
                );
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const data = ctx.getImageData(
                    0,
                    0,
                    canvas.width,
                    canvas.height,
                ).data;
                let r = 0,
                    g = 0,
                    b = 0,
                    count = 0;

                for (let i = 0; i < data.length; i += 4) {
                    if (data[i + 3] > 128) {
                        r += data[i];
                        g += data[i + 1];
                        b += data[i + 2];
                        count++;
                    }
                }

                if (count === 0) {
                    throw new Error("Image appears empty or transparent");
                }

                r = Math.floor(r / count);
                g = Math.floor(g / count);
                b = Math.floor(b / count);

                const [h, s] = rgbToHsl(r, g, b);
                const bgSat = Math.min(s * 100, 30);
                const accSat = Math.max(s * 100, 60);
                const alpha = theme.transparency || defaultTransparency;

                const generatedTheme = {
                    backgroundImage: url,
                    background: hslToHex(h, bgSat * 0.6, 7) + alpha,
                    background_light: hslToHex(h, bgSat * 0.6, 12) + alpha,
                    background_lighter: hslToHex(h, bgSat * 0.5, 18) + alpha,
                    surface: hslToHex(h, bgSat * 0.6, 9) + alpha,
                    border: hslToHex(h, bgSat * 0.6, 7),
                    text: hslToHex(h, 10, 90),
                    secondaryText: hslToHex(h, 10, 70),
                    heading: hslToHex(h, 20, 96),
                    accent: hslToHex(h, accSat, 65),
                    accent_darker: hslToHex(h, accSat * 0.7, 22),
                    tableBg: hslToHex(h, bgSat * 0.6, 10) + alpha,
                    tableHeader: hslToHex(h, bgSat * 0.6, 14) + alpha,
                    inputBg: hslToHex(h, bgSat * 0.5, 13),
                    inputDisabled: hslToHex(h, bgSat * 0.5, 8),
                    selectionBg: hslToHex(h, accSat, 40) + alpha,
                    selectionText: "#ffffff",
                    scroll_track: hslToHex(h, bgSat * 0.3, 10),
                    scroll_thumb: hslToHex(h, bgSat * 0.3, 25),
                    scroll_thumb_hover: hslToHex(h, bgSat * 0.3, 35),
                    scroll_thumb_active: hslToHex(h, bgSat * 0.3, 45),
                    scroll_corner: hslToHex(h, bgSat * 0.3, 10),
                };

                const generatedGrades = [];
                for (let i = 0; i < 8; i++) {
                    const stepL = 60 - i * 5;
                    const stepS = accSat - i * 5;
                    generatedGrades.push(
                        hslToHex(h, Math.max(stepS, 20), Math.max(stepL, 15)),
                    );
                }

                theme = { ...theme, ...generatedTheme };
                gradeTheme = generatedGrades;
                saveTheme();
                applyTheme();

                if (typeof onSuccess === "function") onSuccess();
                showNotification("Theme generated and applied!", false);
            } catch (e) {
                console.error(e);
                showNotification(
                    "Could not read image data (CORS restriction likely).",
                    true,
                );
            }
        };

        img.onerror = () => {
            showNotification("Failed to load image URL.", true);
        };
    }

    function exportTheme() {
        const exportData = {
            theme,
            gradeTheme,
            version: VERSION,
            exportDate: new Date().toISOString(),
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataUri =
            "data:application/json;charset=utf-8," +
            encodeURIComponent(dataStr);
        const filename = `AuraBox-theme-${new Date().toISOString().split("T")[0]}.json`;

        const link = document.createElement("a");
        link.setAttribute("href", dataUri);
        link.setAttribute("download", filename);
        link.click();
    }

    function parseImportedTheme(rawText) {
        const importedData = JSON.parse(rawText);
        if (
            !importedData ||
            typeof importedData !== "object" ||
            Array.isArray(importedData)
        ) {
            throw new Error("Invalid JSON structure");
        }

        let sourceColors = null;
        if (
            importedData.theme &&
            typeof importedData.theme === "object" &&
            !Array.isArray(importedData.theme)
        ) {
            sourceColors = importedData.theme;
        } else if (
            importedData.colors &&
            typeof importedData.colors === "object" &&
            !Array.isArray(importedData.colors)
        ) {
            sourceColors = importedData.colors;
        } else if (
            typeof importedData.background === "string" ||
            typeof importedData.surface === "string"
        ) {
            sourceColors = importedData;
        }

        if (!sourceColors) {
            throw new Error("No valid theme colors found");
        }

        const nextTheme = { ...defaultTheme };
        for (const key of Object.keys(defaultTheme)) {
            if (
                Object.prototype.hasOwnProperty.call(sourceColors, key) &&
                sourceColors[key] !== undefined &&
                sourceColors[key] !== null
            ) {
                nextTheme[key] = sourceColors[key];
            }
        }

        let nextGrades = [...gradeTheme];
        if (Array.isArray(importedData.gradeTheme)) {
            const validGrades = importedData.gradeTheme
                .filter((c) => typeof c === "string")
                .map((c) => c.trim())
                .filter((c) => c.startsWith("#"));
            if (validGrades.length > 0) {
                nextGrades = validGrades;
            }
        }

        return { nextTheme, nextGrades };
    }

    function importTheme(onSuccess) {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json,application/json";

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const { nextTheme, nextGrades } = parseImportedTheme(
                        ev.target.result,
                    );
                    theme = nextTheme;
                    gradeTheme = nextGrades;

                    saveTheme();
                    applyTheme();
                    if (typeof onSuccess === "function") onSuccess();
                    showNotification("Theme imported and applied!");
                } catch (err) {
                    console.error("AuraBox import error:", err);
                    showNotification("Invalid theme file format.", true);
                }
            };
            reader.onerror = () => {
                showNotification("Failed to read file.", true);
            };
            reader.readAsText(file);
        };

        input.click();
    }

    function resetTheme() {
        if (confirm("Reset AuraBox to default theme?")) {
            GM_setValue("AuraBoxTheme", null);
            window.location.reload();
        }
    }

    // --- BAREBONES UI ---

    function openThemeModal() {
        if (document.getElementById("aurabox-modal-overlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "aurabox-modal-overlay";
        overlay.style.cssText = `
            position: fixed; inset: 0; background: rgba(0,0,0,0.65);
            z-index: 10001; display: flex; justify-content: center; align-items: center;
        `;

        const box = document.createElement("div");
        box.id = "aurabox-modal";
        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <strong style="font-size:14px;">AuraBox ${VERSION}</strong>
                <button id="aurabox-close-btn" type="button" style="padding:3px 9px;">✕</button>
            </div>

            <div style="margin-bottom:10px;">
                <label style="display:block; margin-bottom:4px;">Background Image URL</label>
                <input id="aurabox-bg-input" type="text" style="width:100%; padding:6px; box-sizing:border-box;">
            </div>

            <div style="margin-bottom:12px;">
                <label style="display:block; margin-bottom:4px;">Grade Colors (hex, comma-separated)</label>
                <input id="aurabox-grades-input" type="text" style="width:100%; padding:6px; box-sizing:border-box; font-family:monospace;">
            </div>

            <div style="margin-bottom:10px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
                    <label for="aurabox-transparency-slider">Default Transparency</label>
                    <span id="aurabox-transparency-val"></span>
                </div>
                <input id="aurabox-transparency-slider" type="range" min="0" max="100" step="1" style="width:100%;">
            </div>

            <div style="margin-bottom:10px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
                    <label for="aurabox-tt-color-slider">Timetable Class Colour</label>
                    <span id="aurabox-tt-color-val"></span>
                </div>
                <input id="aurabox-tt-color-slider" type="range" min="0" max="100" step="1" style="width:100%;">
            </div>

            <div style="margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
                    <label for="aurabox-tt-heading-slider">Timetable Heading Mix (Accent ↔ Class)</label>
                    <span id="aurabox-tt-heading-val"></span>
                </div>
                <input id="aurabox-tt-heading-slider" type="range" min="0" max="100" step="1" style="width:100%;">
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:space-between;">
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button id="aurabox-gen-btn" type="button" style="padding:6px 10px;">Generate</button>
                    <button id="aurabox-import-btn" type="button" style="padding:6px 10px;">Import</button>
                    <button id="aurabox-export-btn" type="button" style="padding:6px 10px;">Export</button>
                    <button id="aurabox-reset-btn" type="button" style="padding:6px 10px;">Reset</button>
                </div>
                <button id="aurabox-save-btn" type="button" style="padding:6px 14px; font-weight:bold;">Save</button>
            </div>
        `;

        overlay.appendChild(box);
        document.body.appendChild(overlay);

        const bgInput = document.getElementById("aurabox-bg-input");
        const gradesInput = document.getElementById("aurabox-grades-input");
        const transparencySlider = document.getElementById(
            "aurabox-transparency-slider",
        );
        const transparencyVal = document.getElementById(
            "aurabox-transparency-val",
        );
        const ttColorSlider = document.getElementById(
            "aurabox-tt-color-slider",
        );
        const ttColorVal = document.getElementById("aurabox-tt-color-val");
        const ttHeadingSlider = document.getElementById(
            "aurabox-tt-heading-slider",
        );
        const ttHeadingVal = document.getElementById("aurabox-tt-heading-val");

        const syncLabels = () => {
            transparencyVal.textContent = `${transparencySlider.value}%`;
            ttColorVal.textContent = `${ttColorSlider.value}%`;
            ttHeadingVal.textContent = `${ttHeadingSlider.value}%`;
        };

        const syncInputs = () => {
            bgInput.value = theme.backgroundImage;
            gradesInput.value = gradeTheme.join(", ");
            transparencySlider.value = String(
                hexAlphaToPercent(theme.transparency),
            );
            ttColorSlider.value = String(
                Math.max(
                    0,
                    Math.min(100, Number(theme.timetableColorOpacity ?? 10)),
                ),
            );
            ttHeadingSlider.value = String(
                Math.max(
                    0,
                    Math.min(100, Number(theme.timetableHeadingMix ?? 50)),
                ),
            );
            syncLabels();
        };
        syncInputs();

        const cancelAndClose = () => {
            loadSavedTheme();
            applyTheme();
            overlay.remove();
        };

        document.getElementById("aurabox-close-btn").onclick = cancelAndClose;
        overlay.onclick = (e) => {
            if (e.target === overlay) cancelAndClose();
        };

        transparencySlider.oninput = () => {
            setThemeTransparency(percentToHexAlpha(transparencySlider.value));
            syncLabels();
            applyTheme();
        };

        ttColorSlider.oninput = () => {
            theme.timetableColorOpacity = Number(ttColorSlider.value);
            syncLabels();
            applyTheme();
        };

        ttHeadingSlider.oninput = () => {
            theme.timetableHeadingMix = Number(ttHeadingSlider.value);
            syncLabels();
            applyTheme();
        };

        document.getElementById("aurabox-gen-btn").onclick = () => {
            generateThemeFromImage(bgInput.value, syncInputs);
        };

        document.getElementById("aurabox-import-btn").onclick = () => {
            importTheme(syncInputs);
        };

        document.getElementById("aurabox-export-btn").onclick = () => {
            exportTheme();
        };

        document.getElementById("aurabox-reset-btn").onclick = () => {
            resetTheme();
        };

        document.getElementById("aurabox-save-btn").onclick = () => {
            const nextBg = bgInput.value.trim();
            if (!nextBg) {
                showNotification("Background URL cannot be empty.", true);
                return;
            }

            const parsedGrades = gradesInput.value
                .split(",")
                .map((c) => c.trim())
                .filter((c) => c.startsWith("#"));

            if (parsedGrades.length === 0) {
                showNotification(
                    "Enter at least one valid #hex grade color.",
                    true,
                );
                return;
            }

            theme.backgroundImage = nextBg;
            gradeTheme = parsedGrades;
            setThemeTransparency(percentToHexAlpha(transparencySlider.value));
            theme.timetableColorOpacity = Number(ttColorSlider.value);
            theme.timetableHeadingMix = Number(ttHeadingSlider.value);

            saveTheme();
            applyTheme();
            overlay.remove();
            showNotification("Settings saved and applied.");
        };
    }

    function showNotification(message, isError = false) {
        const notification = document.createElement("div");
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed; top: 16px; right: 16px; padding: 10px 14px;
            background: ${isError ? "#c0392b" : "#27ae60"};
            color: #fff; z-index: 10002;
            font-family: sans-serif; font-size: 13px;
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    // --- MAIN STYLING ENGINE ---

    let cssBuffer = [];

    function addCSS(css) {
        cssBuffer.push(css);
    }

    function applyTheme() {
        cssBuffer = [];

        styleAll();
        styleNavbar();
        styleClassesPage();
        styleClass();
        styleScrollBar();
        styleTimetablePage();
        styleGradesPage();
        stylePortfolioSelector();
        styleDueWorkPage();
        styleNewsPage();
        styleHomePage();
        styleLeftSideBar();
        styleProfileMenu();
        styleCalendar();
        styleNotificationsSettings();
        styleLearningPage();
        styleFeedPage();
        styleSearch();
        styleAuraBoxUI();

        styleElement.textContent = cssBuffer.join("\n");
        if (!styleElement.isConnected) {
            document.documentElement.appendChild(styleElement);
        }

        addCredits();
        observersInitialized = true;
    }

    // --- COMPONENT STYLING FUNCTIONS ---

    function styleAuraBoxUI() {
        const modalBg = applyAlphaToHex(toSolidHex(theme.surface), "e6");
        const btnBg = toSolidHex(theme.background_lighter);
        const btnBorder = toSolidHex(theme.secondaryText);
        const inputBorder = toSolidHex(theme.accent_darker);

        addCSS(`
            #aurabox-modal, #aurabox-update-popup {
                background-color: ${modalBg} !important;
                backdrop-filter: blur(14px);
                border: 1px solid ${theme.accent} !important;
                padding: 16px;
                color: ${theme.text} !important;
                font-family: sans-serif;
                font-size: 13px;
            }
            #aurabox-modal {
                width: 460px;
                max-width: 92vw;
            }
            #aurabox-update-popup {
                position: relative;
                width: 430px;
                max-width: 92vw;
                margin: auto;
            }
            #aurabox-modal strong, #aurabox-update-popup strong {
                color: ${theme.heading} !important;
            }
            #aurabox-modal label, #aurabox-modal span, #aurabox-update-popup div {
                color: ${theme.text} !important;
            }
            #aurabox-modal input[type="text"] {
                background-color: ${toSolidHex(theme.inputBg)} !important;
                color: ${theme.heading} !important;
                border: 1px solid ${inputBorder} !important;
            }
            #aurabox-modal input[type="text"]:focus {
                border-color: ${theme.accent} !important;
            }
            #aurabox-modal input[type="range"] {
                background-color: transparent !important;
                accent-color: ${theme.accent} !important;
                border: none !important;
                padding: 0 !important;
                margin: 2px 0 0 0 !important;
                cursor: pointer;
            }
            #aurabox-modal button, #aurabox-update-popup button {
                background-color: ${btnBg} !important;
                color: ${theme.heading} !important;
                border: 1px solid ${btnBorder} !important;
                transition: background-color 0.12s, border-color 0.12s;
            }
            #aurabox-modal button:hover, #aurabox-update-popup button:hover {
                background-color: ${theme.accent_darker} !important;
                border-color: ${theme.accent} !important;
                color: ${theme.heading} !important;
            }
            #aurabox-modal #aurabox-save-btn, #aurabox-update-popup #aurabox-update-link {
                background-color: ${theme.accent_darker} !important;
                border: 1px solid ${theme.accent} !important;
                color: ${theme.heading} !important;
                display: inline-block;
            }
            #aurabox-modal #aurabox-save-btn:hover, #aurabox-update-popup #aurabox-update-link:hover {
                background-color: ${theme.accent} !important;
                color: ${toSolidHex(theme.background)} !important;
            }
        `);
    }

    function styleSearch() {
        addCSS(`
            .c-card {
                background-color:${theme.surface};
                backdrop-filter: blur(calc(1.8 * ${theme.blur_amount}px)) grayscale(0.9) brightness(0.7);
                color:${theme.text};
            }
            .c-card em {
                color:${theme.text};
            }
            .c-island {
                background-color: ${theme.surface};
                backdrop-filter: blur(${theme.blur_amount}px);
            }
            .search-result {
                background-color:transparent !important;
            }
            .search-result:hover {
                background-color:${theme.surface} !important;
            }
            .selected-item {
                background-color:transparent !important;
            }
        `);
    }

    function styleFeedPage() {
        addCSS(`
            .feed, .feed-column {
                background-color: transparent;
            }
            .subheader time {
                color: inherit !important;
            }
            .subheader {
                background-color: transparent !important;
                border: none !important;
                color: ${theme.heading} !important;
            }
        `);
    }

    function styleLearningPage() {}

    function styleNotificationsSettings() {
        addCSS(`
            body:not(.sbx-body) input:not(.plain):checked+label.input-toggle {
                background-color: ${theme.accent_darker} !important;
                border: 1px solid ${theme.accent} !important;
            }
            .input-toggle:hover {
                background-color: ${theme.accent_darker} !important;
            }
            .input-toggle {
                transition: background 0.15s, border-color 0.15s !important;
            }
        `);
    }

    function styleCalendar() {
        addCSS(`
            body .reveal-modal {
                background-color:${theme.surface};
                backdrop-filter:blur(calc(1.8 * ${theme.blur_amount}px));
            }
            .fc-event-main {
                backdrop-filter:brightness(0.2) saturate(2);
            }
            a.fc-event {
                border: 1px solid ${theme.accent_darker} !important;
            }
            tr.fc-event {
                border: none !important;
            }
            .fc-event-main div b {
                color: ${theme.text} !important;
            }
            .fc-event-main div span {
                color: ${theme.accent} !important;
            }
            .fc-day-today {
                background-color: ${theme.selectionBg} !important;
            }
        `);
    }

    function styleLeftSideBar() {
        addCSS(`
            #left-menu {
                background: ${theme.surface};
                backdrop-filter: blur(calc(1.8 * ${theme.blur_amount}px)) grayscale(0.9) brightness(0.7);
            }
            #side-menu-mysubjects li a {
                transition:color 0.15s;
            }
        `);
    }

    function styleProfileMenu() {
        addCSS(`
            #account-content {
                background: ${theme.surface};
                backdrop-filter: blur(calc(1.8 * ${theme.blur_amount}px)) grayscale(0.9) brightness(0.7);
            }
            #account-content li {
                color: ${theme.heading};
            }
            #account-content li a {
                color: ${theme.heading};
                border: 1px solid transparent;
            }
            #account-content li a:hover {
                border: 1px solid ${theme.accent};
                background: ${theme.accent_darker};
            }
        `);
    }

    function styleHomePage() {
        addCSS(`
            .component-action section {
                background: ${theme.surface};
            }
            .fc .fc-cell-shaded {
                background: ${theme.surface}
            }
        `);

        function changeSpanStylesToColorText() {
            const spans = document.querySelectorAll("span");
            spans.forEach((span) => {
                if (
                    span.closest(".timetable-subject a") ||
                    span.closest("#aurabox-modal") ||
                    span.closest("#aurabox-update-popup")
                ) {
                    return;
                }
                span.style.color = theme.text;
            });
        }

        if (document.readyState === "loading") {
            if (!observersInitialized) {
                document.addEventListener(
                    "DOMContentLoaded",
                    changeSpanStylesToColorText,
                );
            }
        } else {
            changeSpanStylesToColorText();
        }
    }

    function styleNewsPage() {
        addCSS(`
            .tabs {
                background: ${theme.surface};
                border: none;
                outline: none;
            }
            .tabs dd>a, .tabs .tab-title>a {
                color: ${theme.text}
            }
            .side-nav li.active>a:first-child:not(.button):not(.adtp-btn):not(button):not([type=submit]):not(a.submit):not(button.submit):not(.show-ckeditor-button) {
                background-color: ${theme.surface};
                color: ${theme.text};
            }
            .side-nav li a:not(.button):not(.adtp-btn):not(button):not([type=submit]):not(a.submit):not(button.submit):not(.show-ckeditor-button) {
                color: ${theme.text}
            }
            .side-nav li a:not(.button):not(.adtp-btn):not(button):not([type=submit]):not(a.submit):not(button.submit):not(.show-ckeditor-button):hover, .side-nav li a:not(.button):not(.adtp-btn):not(button):not([type=submit]):not(a.submit):not(button.submit):not(.show-ckeditor-button):focus {
                color: ${theme.accent}
            }
            .side-nav {
                background-color: ${theme.surface}
            }
            .fc-theme-standard th, .fc-theme-standard td, .fc-theme-standard thead, .fc-theme-standard tbody, .fc-theme-standard .fc-divider, .fc-theme-standard .fc-row, .fc-theme-standard .fc-content, .fc-theme-standard .fc-popover, .fc-theme-standard .fc-list-view, .fc-theme-standard .fc-list-heading td, .fc .fc-row .fc-content-skeleton td {
                border: none;
            }
            .tabs dd a {
                transition:background 0.15s, border-color 0.15s;
                border-bottom: 2px solid transparent;
                background-color:transparent !important;
            }
            .tabs dd a:hover {
                background-color: ${theme.accent_darker} !important;
                border-bottom: 2px solid ${theme.accent};
            }
            #news-component article p, #news-container article p {
                color: ${theme.text};
            }
            #news-component article p span, #news-container article p span {
                color: ${theme.text} !important;
                background-color:transparent !important;
            }
        `);
    }

    function addCredits() {
        function addTimetableCredits() {
            const subNavDL = document.querySelector("dl.sub-nav");
            if (!subNavDL || subNavDL.querySelector(".aurabox-credits")) return;

            const dd1 = document.createElement("dd");
            dd1.className = "aurabox-credits";
            dd1.innerHTML = `<a class="credit-button">AuraBox ${VERSION}</a>`;

            const dd2 = document.createElement("dd");
            dd2.className = "aurabox-credits";
            dd2.innerHTML = `<a class="credit-button" href="https://github.com/Cyclate/AuraBox/wiki" target="_blank">AuraBox Wiki</a>`;

            const firstDD = subNavDL.querySelector("dd");
            subNavDL.insertBefore(dd1, firstDD);
            subNavDL.appendChild(dd2);
        }

        function addCreditsAfterLoad() {
            const footerList = document.querySelector("#footer ul");
            if (footerList && !footerList.querySelector(".aurabox-credits")) {
                const newListItem = document.createElement("li");
                newListItem.className = "aurabox-credits";
                newListItem.textContent = `AuraBox ${VERSION}`;
                footerList.appendChild(newListItem);
            }
        }

        if (document.readyState === "loading") {
            if (!observersInitialized) {
                document.addEventListener("DOMContentLoaded", () => {
                    addTimetableCredits();
                    addCreditsAfterLoad();
                });
            }
        } else {
            addTimetableCredits();
            addCreditsAfterLoad();
        }
    }

    function styleDueWorkPage() {
        addCSS(`
            .fc-header-toolbar.fc-toolbar.fc-toolbar-ltr {
                background-color: ${theme.surface};
            }
            .fc-toolbar .fc-button:hover, .fc-toolbar .fc-button.fc-button-active {
                color: ${theme.text} !important;
            }
            .fc-toolbar {
                border: none;
            }
            .filter-dropdown .filter-component {
                border: none;
                color: ${theme.text};
            }
            li sbx-pop-out {
                background-color: ${theme.background_light} !important;
            }
            .fc .fc-col-header-cell a {
                color: ${theme.heading}
            }
            a.fc-daygrid-day-number {
                color: ${theme.text}
            }
            .button, .adtp-btn, .attachzone .dzone.adtp-btn, .dropzone-wrap .dzone.adtp-btn, .show-ckeditor-button, .attachzone .dzone.show-ckeditor-button, .dropzone-wrap .dzone.show-ckeditor-button, .flex-list.buttons a, .flex-list.buttons button, .attachzone .flex-list.buttons a.dzone, .flex-list.buttons .attachzone a.dzone, .attachzone .flex-list.buttons button.dzone, .flex-list.buttons .attachzone button.dzone, .dropzone-wrap .flex-list.buttons a.dzone, .flex-list.buttons .dropzone-wrap a.dzone, .dropzone-wrap .flex-list.buttons button.dzone, .flex-list.buttons .dropzone-wrap button.dzone, [type=submit], .flex-list.buttons a.submit, .flex-list.buttons button.submit, a.submit, button.submit, .attachzone .dzone[type=submit], .attachzone a.dzone.submit, .attachzone button.dzone.submit, .dropzone-wrap .dzone[type=submit], .dropzone-wrap a.dzone.submit, .dropzone-wrap button.dzone.submit, button, .attachzone button.dzone, .dropzone-wrap button.dzone, .attachzone .dropzone-wrap button.dzone, .dropzone-wrap .attachzone button.dzone, .context-switch nav a, .avatar-switch nav a, .attachzone .dzone.button, .attachzone button.dzone, .attachzone button.dzone, .attachzone .context-switch nav a.dzone, .attachzone .avatar-switch nav a.dzone, .context-switch nav .attachzone a.dzone, .avatar-switch nav .attachzone a.dzone, .dropzone-wrap .dzone.button, .dropzone-wrap button.dzone, .dropzone-wrap button.dzone, .dropzone-wrap .context-switch nav a.dzone, .dropzone-wrap .avatar-switch nav a.dzone, .context-switch nav .dropzone-wrap a.dzone, .avatar-switch nav .dropzone-wrap a.dzone {
                color: ${theme.text}
            }
            .checklist.item.filter-component {
                background-color: ${theme.surface}
            }
            .small-12.column.no-pad {
                background-color: ${theme.surface}
            }
        `);
    }

    function styleClass() {
        addCSS(`
            #component-layout .column-top .component-titlebar {
                background-color: ${theme.background};
            }

            .island section {
                background: ${theme.surface};
                background-color: ${theme.surface} !important;
                backdrop-filter: blur(5px);
            }

            #component-layout .column-right .island section {
                background: transparent;
            }

            .VueTables__wrapper, .VueTables__table-footer, .filters[data-v-053bbdac], .VueTables__search, #component-layout .column-left .island section, .empty-state, .empty-state-flex-centered, #component-layout .column-right .component-titlebar, .editPanel.socialstream-new-post, #component-layout .column-left .component-titlebar, .calendar-list>li, .marking-input-list>li, .weather-list>li, .weather-forecast>li, .action-list>li, ul.az-list>li, ul.az-error-list>li, .resource-list>li, .permission-list>li, .news-list>li, .subject-list>li, .activity-list>li, .information-list>li {
                border: 0px;
                background-color: ${theme.background};
            }

            ul.grid.small-block-grid-1.medium-block-grid-2 {
                background-color: ${theme.background};
            }
            .component-action section {
                border: 0px;
            }

            .breadcrumb li.active span:not([href]), #component-layout .column-left .island section {
                color: ${theme.text};
            }

            input:not([type]), input[type=text], input[type=password], input[type=date], input[type=datetime], input[type=datetime-local], input[type=month], input[type=week], input[type=email], input[type=number], input[type=search], input[type=tel], input[type=time], input[type=url], input[type=color], textarea, input:hover, textarea:hover, select:hover {
                border: 0px;
            }

            .breadcrumb li a[href], .breadcrumb li span[href] {
                background-color: ${theme.background_light};
            }

            .breadcrumb li.active span, .breadcrumb li.active span:after{
                background-color: ${theme.background_lighter};
                border: 0px;
            }

            .breadcrumb li a[href]:after, .breadcrumb li span[href]:after {
                border-left: .4rem solid ${theme.background_light};
            }

            .breadcrumb li a:before, .breadcrumb li span:before {
                border-left: .4rem solid ${theme.background_lighter};
            }

            .breadcrumb li a[href]:hover, .breadcrumb li span[href]:hover {
                background-color: ${theme.background_lighter};
            }

            .breadcrumb li a[href]:hover:after {
                border-left-color: ${theme.background_lighter};
            }

            .sbx-button[data-v-4b5a0ce8] {
                fill: ${theme.accent} !important;
            }

            .sbx-button__icon[data-v-4b5a0ce8]:hover {
                fill: ${theme.heading};
                background-color: ${theme.background_light};
            }

            section div.small-12 div.actions-small-1 nav {
                display: none !important;
            }

            .context-switch .semester select, .avatar-switch .semester select, .context-switch .subject select, .avatar-switch .subject select {
                margin: 0px;
                height: 44px;
            }

            div.list-item a:hover {
                background: ${theme.background_light};
            }

            .card.compact {
                padding-right: 0px;
            }
        `);
    }

    function styleClassesPage() {
        removeClassCards();
        styleCards();
    }

    function styleCards() {
        addCSS(`
            div.card-content.classes.actions-small-1 {
                background-color: transparent;
            }

            a[data-semester-switch], .context-switch nav a {
                background-color: ${theme.surface};
            }

            .context-switch nav a[disabled] {
                background-color: ${theme.inputDisabled};
            }
        `);
    }

    function removeClassCards() {
        if (observersInitialized) return;

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (!(node instanceof HTMLElement)) return;
                    if (node.classList?.contains("card-class-image")) {
                        node.remove();
                    }
                    const targets =
                        node.querySelectorAll?.("div.card-class-image") || [];
                    targets.forEach((el) => el.remove());
                });
            });
        });

        observer.observe(document, { childList: true, subtree: true });
    }

    function styleAll() {
        addCSS(`
            *, *::before, *::after {
                box-shadow: none !important;
                outline: none !important;
            }

            * {
                border: none;
            }

            label, body, html, header, nav, .navbar, .sidebar, .footer, .panel, .card, .content, .main, span {
                color: ${theme.text};
            }

            body, html, section.main {
                background-color: ${theme.background} !important;
                background-image: url('${theme.backgroundImage}') !important;
                background-size: cover !important;
                background-attachment: fixed !important;
                background-position: center !important;
                background-repeat: no-repeat !important;
                font-weight: 500;
            }

            .sidebar, .footer, .panel, .card, .content, .main {
                background-color: transparent !important;
                border-color: ${theme.border} !important;
                border: 0px;
            }

            h1, h2, h3, h4, h5, h6 {
                color: ${theme.heading} !important;
                font-weight: 600;
            }

            a, .link, .btn-link {
                color: ${theme.accent};
            }

            a:hover {
                color: ${theme.text};
            }

            table, td {
                background-color: ${theme.tableBg} !important;
                color: ${theme.text} !important;
                border: 0px solid ${theme.border} !important;
                backdrop-filter: blur(${theme.blur_amount}px);
            }

            th {
                background-color: ${theme.tableHeader} !important;
                color: ${theme.heading} !important;
                border-color: ${theme.border} !important;
                font-weight: 600;
            }

            table thead {
                background-color: transparent;
            }

            input, select, textarea, input::placeholder {
                background-color: ${theme.inputBg} !important;
                color: ${theme.heading} !important;
                border: 0px;
            }

            ::selection {
                background: ${theme.selectionBg};
                color: ${theme.selectionText};
            }

            header, nav, .navbar, .hybrid-bar, #container, ul#top-menu, a.logo, a#left-off-canvas-toggle, #footer, .tab-bar, .tab_bar {
                background-color: transparent !important;
                background: transparent !important;
                border: 0px;
            }

            button, .button, input[type="button"], input[type="submit"] {
                background-color: ${theme.surface} !important;
                color: ${theme.text} !important;
                cursor: pointer;
            }

            button:hover, .button:hover, input[type="button"]:hover, input[type="submit"]:hover {
                background-color: ${theme.tableHeader} !important;
                color: ${theme.heading} !important;
                border-color: ${theme.accent} !important;
            }

            button:focus, .button:focus, input[type="button"]:focus, input[type="submit"]:focus {
                outline: none;
            }

            button:active, .button:active, input[type="button"]:active, input[type="submit"]:active {
                background-color: ${theme.background} !important;
                color: ${theme.accent} !important;
                border-color: ${theme.accent} !important;
            }

            button:disabled, .button:disabled, input[type="button"]:disabled, input[type="submit"]:disabled {
                background-color: ${theme.border} !important;
                color: #666 !important;
                cursor: not-allowed;
                opacity: 0.6;
            }

            time, p.meta {
                color: ${theme.secondaryText};
            }

            dd a {
                background-color: ${theme.surface} !important;
                color: ${theme.accent};
                border: 0px;
                text-decoration: none !important;
            }

            dd a:hover {
                background-color: ${theme.tableHeader} !important;
                color: ${theme.text} !important;
            }

            :root {
                --content-ui-hover: ${theme.background_light};
                --content-ui-foreground: ${theme.text};
                --content-ui-background: ${theme.background_light};
                --color-text-primary: ${theme.text};
                --accent-foreground: ${theme.accent};
            }

            .alert-box {
                background-color: ${theme.accent_darker};
                border: 1px solid ${theme.accent};
                color: ${theme.text};
            }
        `);
    }

    function styleNavbar() {
        addCSS(`
            .hybrid-bar .top-menu li a:before, span[data-unread-count], a#notification-toggle::before, .hybrid-bar .top-menu li span{
                color: ${theme.secondaryText};
            }

            .hybrid-bar .top-menu li > a:hover,
            .hybrid-bar .top-menu li > a:focus,
            .hybrid-bar .top-menu li > a:focus-visible {
                background-color: transparent !important;
                color: ${theme.heading} !important;
                text-decoration: none;
            }

            .hybrid-bar .top-menu li > a:hover::before,
            .hybrid-bar .top-menu li > a:hover span,
            .hybrid-bar .top-menu li > a:focus::before,
            .hybrid-bar .top-menu li > a:focus span {
                color: ${theme.heading} !important;
            }

            .hybrid-bar .top-menu li > a.navthis {
                background: transparent !important;
                color: ${theme.heading} !important;
            }

            .c-search-input input[type=text].c-search-input__field, div.c-header-search__results {
                border: 0px;
            }

            .off-canvas-list.second-nav, .profile-drop {
                background-color: ${theme.surface} !important;
            }

            .left-off-canvas-menu ul.off-canvas-list li a:hover {
                background-color: transparent;
            }

            .left-off-canvas-menu {
                background: ${theme.surface};
            }
            ul.off-canvas-list li a:not([data-pwa-action=retryNotifPrompt]) {
                color: ${theme.accent};
            }
            .left-off-canvas-menu ul.off-canvas-list li a:hover {
                color: ${theme.heading};
                background-color: ${theme.background_light};
            }
        `);
    }

    function styleTimetableSubject(div) {
        if (!(div instanceof HTMLElement)) return;
        const anchor = div.querySelector("a");
        if (!anchor) return;

        if (!div.dataset.auraboxBaseRgb) {
            const rawColor = div.style.backgroundColor;
            if (!rawColor) return;
            const rgb = rawColor.match(/\d+/g);
            if (!rgb || rgb.length < 3) return;
            div.dataset.auraboxBaseRgb = `${rgb[0]},${rgb[1]},${rgb[2]}`;
        }

        const [r, g, b] = div.dataset.auraboxBaseRgb.split(",").map(Number);
        const opacity =
            Math.max(
                0,
                Math.min(100, Number(theme.timetableColorOpacity ?? 10)),
            ) / 100;
        div.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${opacity})`;

        const mix =
            Math.max(
                0,
                Math.min(100, Number(theme.timetableHeadingMix ?? 50)),
            ) / 100;
        const [ar, ag, ab] = hexToRgb(theme.accent);
        const hr = Math.round(ar * (1 - mix) + r * mix);
        const hg = Math.round(ag * (1 - mix) + g * mix);
        const hb = Math.round(ab * (1 - mix) + b * mix);
        const headingColor = `rgb(${hr}, ${hg}, ${hb})`;

        anchor.style.setProperty("color", headingColor, "important");
    }

    function refreshTimetableSubjects(root = document) {
        if (
            root instanceof HTMLElement &&
            root.classList?.contains("timetable-subject")
        ) {
            styleTimetableSubject(root);
        }
        const subjectDivs = root.querySelectorAll?.(".timetable-subject") || [];
        subjectDivs.forEach(styleTimetableSubject);
    }

    function styleTimetablePage() {
        styleTimetableSelector();
        timeTableTransparency();
        insertActiveShading();
        optimizeTimetableLayout();
    }

    function timeTableTransparency() {
        if (!observersInitialized) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node instanceof HTMLElement) {
                            refreshTimetableSubjects(node);
                        }
                    });
                });
            });

            observer.observe(document, { childList: true, subtree: true });
        } else {
            refreshTimetableSubjects(document);
        }
    }

    function optimizeTimetableLayout() {
        addCSS(`
            table.timetable td {
                padding: 0px !important;
                height: 1px !important;
                vertical-align: top !important;
            }

            table.timetable td > div {
                height: 100% !important;
                width: 100% !important;
            }

            .timetable-subject {
                height: 100% !important;
                width: 100% !important;
                min-height: 40px !important;
                padding: 6px !important;
                box-sizing: border-box !important;
                margin: 0 !important;
                border-radius: 0 !important;
            }

            .timetable-subject a {
                font-size: 0.9em;
                font-weight: bold;
                display: block;
            }
            .timetable-subject a * {
                color: inherit !important;
            }
            .timetable-subject div {
                font-size: 0.8em;
                line-height: 1.2;
            }

            table.timetable th {
                padding: 4px !important;
            }

            .timetable-header-flex dl.sub-nav {
                margin: 0 !important;
            }

            .timetable-header-flex {
                display: flex !important;
                justify-content: space-between !important;
                align-items: center !important;
            }

            .timetable-header-flex dl.sub-nav {
                margin-left: auto !important;
                display: flex !important;
                gap: 0rem;
            }

            div#container {
                display: flex;
                flex-direction: column;
            }

            div#content {
                display: flex;
                flex-direction: column;
                flex: 1;
            }

            .row[data-timetable-wrapper], .row[data-timetable-wrapper] > div.small-12.columns, .row[data-timetable-wrapper] > div.small-12.columns > .scrollable, .row[data-timetable-wrapper] > div.small-12.columns > .scrollable > timetable {
                flex: 1;
                display: flex;
                flex-direction: column;
            }
            .timetable {
                background-color:transparent !important;
                backdrop-filter:none;
                border-spacing:3px;
            }
            .timetable tbody th, .timetable thead th {
                border-color:transparent !important;
                backdrop-filter:blur(${theme.blur_amount}px);
            }
            .timetable tbody td, timetable thead td {
                backdrop-filter:blur(${theme.blur_amount}px);
            }
        `);

        const moveHeader = () => {
            const subNav = document.querySelector("dl.sub-nav");
            const originalTitle = document.querySelector(
                "h1[data-timetable-title]",
            );

            if (
                subNav &&
                originalTitle &&
                !document.querySelector(".timetable-header-flex")
            ) {
                const container = subNav.parentElement;
                const flexWrapper = document.createElement("div");
                flexWrapper.className = "timetable-header-flex";
                container.insertBefore(flexWrapper, subNav);
                flexWrapper.appendChild(originalTitle);
                flexWrapper.appendChild(subNav);
            }
        };

        function removeFirstColumn(selector) {
            const wrapper = document.querySelector(selector);
            if (!wrapper) return;
            const firstCol = wrapper.querySelector(".small-12.columns");
            if (firstCol) {
                firstCol.remove();
            }
        }

        if (document.readyState === "loading") {
            if (!observersInitialized) {
                document.addEventListener("DOMContentLoaded", () => {
                    moveHeader();
                    removeFirstColumn("div.row[data-timetable-wrapper]");
                    removeFirstColumn("div.row-hide[data-timetable-wrapper]");
                });
            }
        } else {
            moveHeader();
        }
    }

    function insertActiveShading() {
        addCSS(`
            th.timetable-day-active {
                background-color: ${theme.background_lighter} !important;
            }
            .timetable td .timetable-subject-active {
                border: .125rem solid ${theme.background_lighter};
            }
            .timetable td .timetable-subject-active::before {
                display: none;
            }
        `);
    }

    function styleTimetableSelector() {
        addCSS(`
            a[data-timetable-selector], .sub-nav dd a {
                background-color: ${theme.surface} !important;
                color: ${theme.accent};
                border: 0px;
                text-decoration: none !important;
            }

            a.credit-button {
                color: ${theme.heading} !important;
            }

            a[data-timetable-selector]:hover, a.credit-button:hover, .sub-nav dd a:hover {
                background-color: ${theme.tableHeader} !important;
                color: ${theme.text} !important;
            }

            .sub-nav li.active a, .sub-nav dd.active a {
                background-color: ${theme.surface} !important;
                color: ${theme.accent};
                border: 0px;
                text-decoration: none !important;
            }
        `);
    }

    function styleScrollBar() {
        addCSS(`
            :root {
                --scroll-track: ${theme.scroll_track};
                --scroll-thumb: ${theme.scroll_thumb};
                --scroll-thumb-hover: ${theme.scroll_thumb_hover};
                --scroll-thumb-active: ${theme.scroll_thumb_active};
                --scroll-corner: ${theme.scroll_thumb_hover};
            }

            * {
                scrollbar-width: thin;
                scrollbar-color: var(--scroll-thumb) var(--scroll-track);
            }

            *::-webkit-scrollbar {
                width: 12px;
                height: 12px;
            }

            *::-webkit-scrollbar-track {
                background: var(--scroll-track);
            }

            *::-webkit-scrollbar-thumb {
                background: var(--scroll-thumb);
                border: 0px solid var(--scroll-track);
                border-radius: 0px;
            }

            *::-webkit-scrollbar-thumb:hover {
                background: var(--scroll-thumb-hover);
            }

            *::-webkit-scrollbar-thumb:active {
                background: var(--scroll-thumb-active);
            }

            *::-webkit-scrollbar-corner {
                background: var(--scroll-corner);
            }
        `);
    }

    function styleGradeElement(el, color) {
        el.style.setProperty("border-color", color, "important");
        el.style.setProperty("background-color", color + "96", "important");
        el.style.setProperty("background-image", "none", "important");
        el.style.setProperty("fill", color, "important");
    }

    function refreshAllGradeElements(root = document) {
        for (let i = 1; i <= 10; i++) {
            const index = Math.max(0, Math.min(gradeTheme.length - 1, 10 - i));
            const color = gradeTheme[index];
            if (
                root instanceof HTMLElement &&
                root.classList?.contains(`gradient-${i}-bg`)
            ) {
                styleGradeElement(root, color);
            }
            const descendants =
                root.querySelectorAll?.(`div.gradient-${i}-bg`) || [];
            descendants.forEach((el) => styleGradeElement(el, color));
        }
    }

    function styleGradesPage() {
        if (!observersInitialized) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node instanceof HTMLElement) {
                            refreshAllGradeElements(node);
                        }
                    });
                });
            });

            observer.observe(document.documentElement, {
                childList: true,
                subtree: true,
            });
        } else {
            refreshAllGradeElements(document);
        }

        addCSS(`
            blockquote {
                background-color: ${theme.background_light};
                border-left: 6px solid ${theme.accent} !important;
                color: ${theme.text};
                font-weight: 400;
            }
            blockquote:before {
                color: ${theme.accent};
            }

            blockquote p {
                color:inherit;
            }

            .activity-list.group {
                border-bottom: 1rem solid ${theme.background};
            }

            div.flex-grade div.small-12 a p {
                color: ${theme.text} !important;
                font-weight: 500;
            }

            .flex-grade .grade {
                border: 1px solid;
                background-color:transparent !important;
            }
        `);
    }

    function stylePortfolioSelector() {
        addCSS(`
            .sub-nav li a, .sub-nav dd a {
                background-color: ${theme.surface} !important;
                color: ${theme.accent};
                border: 0px;
                text-decoration: none !important;
                backdrop-filter: blur(${theme.blur_amount}px);
            }
            a[data-timetable-selector]:hover, a.credit-button:hover, .sub-nav dd a:hover {
                background-color: ${theme.tableHeader} !important;
                color: ${theme.text} !important;
            }
        `);
    }

    // --- INITIALIZATION ---

    GM_registerMenuCommand("AuraBox", openThemeModal);

    loadSavedTheme();
    applyTheme();
    checkForUpdates();
})();
