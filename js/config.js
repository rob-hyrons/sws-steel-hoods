// --- Global Constants & Catalog Configuration ---
const CONFIG_STORAGE_KEY = 'sws_hood_generator_config_v1';
const CONFIG_REVISION = 2;

const CONSTANTS = {
    standardSize: 300,
    standardSetback: 110,
    standardLip: 30,
    minFoldLength: 15,
    feature: 50,
    evoFeature: 30,
    evoLip: 30,
    lowerTopLip: 25,
    fasciaReturn: 30,
    kFactor: 0.45,
    defaultMaxSheetWidth: 3000,
    overlap: 250,
    minFemaleWidth: 1000,
    powderMaxEndPlate: 450
};

const STANDARD_SIZES = [250, 300, 350, 400, 450, 500, 550, 600];
const EVO_SIZES = [300, 350, 400, 450];
const EVO_SETBACKS = {
    300: 100,
    350: 120,
    400: 135,
    450: 135
};

const TAN_22_5 = Math.tan(Math.PI / 8);

// === SHEET_STOCK_START ===
let DEFAULT_UNRESTRICT_POWDER = false;
let SHEET_STOCK = [
    { code: "CS960S0", desc: "0.9mm Galvanised Steel Sheet 1.5m x 1m", t: 0.9, len: 1500, wid: 1000, cost: 10.07 },
    { code: "CS961S0", desc: "0.9mm Galvanised Steel Sheet 2m x 1m", t: 0.9, len: 2000, wid: 1000, cost: 13.42 },
    { code: "CS962S0", desc: "0.9mm Galvanised Steel Sheet 2m x 1.25m", t: 0.9, len: 2000, wid: 1250, cost: 16.78 },
    { code: "CS963S0", desc: "0.9mm Galvanised Steel Sheet 3m x 1m", t: 0.9, len: 3000, wid: 1000, cost: 20.14 },
    { code: "CS967S0", desc: "0.9mm Galvanised Steel Sheet 2.5m x 1.25", t: 0.9, len: 2500, wid: 1250, cost: 24.62 },
    { code: "CS970S0", desc: "1.5mm Galvanised Steel Sheet 1.5m x 1m", t: 1.5, len: 1500, wid: 1000, cost: 15.54 },
    { code: "CS971S0", desc: "1.5mm Galvanised Steel Sheet 2.25m x 1m", t: 1.5, len: 2250, wid: 1000, cost: 23.31 },
    { code: "CS972S0", desc: "1.5mm Galv Steel Sheet 2.25m x 1.25m", t: 1.5, len: 2250, wid: 1250, cost: 29.14 },
    { code: "CS973S0", desc: "1.5mm Galv Steel Sheet 3m x 1.5m", t: 1.5, len: 3000, wid: 1500, cost: 46.63 },
    { code: "CS905S0", desc: "0.9mm Galvanised Steel Sheet 3m x 1.5m", t: 0.9, len: 3000, wid: 1500, cost: 29.37 }
];
// === SHEET_STOCK_END ===

(function restoreLocalConfig() {
    try {
        const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.revision === 'number' && parsed.revision >= CONFIG_REVISION) {
            if (Array.isArray(parsed.stock) && parsed.stock.length > 0) {
                SHEET_STOCK = parsed.stock.map(s => ({
                    code: String(s.code),
                    desc: String(s.desc),
                    t: Number(s.t),
                    len: Number(s.len),
                    wid: Number(s.wid),
                    cost: Number(s.cost),
                    enabled: s.enabled !== false
                }));
            }
            if (typeof parsed.unrestrictPowder === 'boolean') {
                DEFAULT_UNRESTRICT_POWDER = parsed.unrestrictPowder;
            }
        }
    } catch (err) {
        // Ignore storage errors
    }
})();

function saveConfigToLocalStorage(unrestrictPowder) {
    try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({
            revision: CONFIG_REVISION,
            unrestrictPowder: !!unrestrictPowder,
            stock: SHEET_STOCK.map(s => ({
                code: s.code,
                desc: s.desc,
                t: s.t,
                len: s.len,
                wid: s.wid,
                cost: Number(s.cost),
                enabled: s.enabled !== false
            }))
        }));
    } catch (err) {
        // Ignore storage errors
    }
}

// --- Shared Utilities ---
function generateUniqueRef() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rnd = '';
    for (let i = 0; i < 4; i++) {
        rnd += chars[Math.floor(Math.random() * chars.length)];
    }
    return `SWS-HD-${yy}${mm}${dd}-${rnd}`;
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function roundHalfMm(val) {
    return (Math.round(Number(val) * 2) / 2).toFixed(1);
}

function getEvoDefaultSetback(size) {
    if (EVO_SETBACKS[size] !== undefined) return EVO_SETBACKS[size];
    if (size <= 325) return 100;
    if (size <= 375) return 120;
    return 135;
}

function calculateBendDeduction(t, r, angle) {
    const rad = (angle * Math.PI) / 180;
    const ba = rad * (r + (CONSTANTS.kFactor * t));
    const osb = Math.tan(rad / 2) * (r + t);
    return (2 * osb) - ba;
}

function computeFlatLength(segments, bendAngles, t, r) {
    const segSum = segments.reduce((a, b) => a + b, 0);
    const totalBD = bendAngles.reduce((acc, ang) => acc + calculateBendDeduction(t, r, ang), 0);
    return segSum - totalBD;
}

// --- Shared Application State ---
let currentUniqueRef = generateUniqueRef();

let profileState = { scale: 1.0, panX: 50, panY: 50 };
let flatState = { scale: 1.0, panX: 88, panY: 45 };
let autoScaleProfile = true;
let autoScaleFlat = true;

let manualFemaleChecked = false;
let manualSplitChecked = false;
let customFeatureLen = null;
let customFasciaReturnLen = null;
let customEvoOverrides = {};

let profileDimHitboxes = [];
let profileBadgeHitboxes = [];
let hoveredDimKey = null;
let hoveredBadge = null;
let selectedBend = null;
let lastFrameState = null;
let lastNestingResult = null;