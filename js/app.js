// --- DOM Bindings, Settings Modal, Dedicated 2-Page Print Window, Main Pipeline & Init ---

const ui = {
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    closeSettingsX: document.getElementById('closeSettingsX'),
    closeSettingsDone: document.getElementById('closeSettingsDone'),
    saveConfigBtn: document.getElementById('saveConfigBtn'),
    settingsSaveStatus: document.getElementById('settingsSaveStatus'),
    unrestrictPowderCheck: document.getElementById('unrestrictPowderLimitCheck'),
    stockSettingsTableBody: document.getElementById('stockSettingsTableBody'),
    showAddSheetBtn: document.getElementById('showAddSheetBtn'),
    addSheetFormRow: document.getElementById('addSheetFormRow'),
    cancelAddSheetBtn: document.getElementById('cancelAddSheetBtn'),
    confirmAddSheetBtn: document.getElementById('confirmAddSheetBtn'),
    newSheetCode: document.getElementById('newSheetCode'),
    newSheetThick: document.getElementById('newSheetThick'),
    newSheetLen: document.getElementById('newSheetLen'),
    newSheetWid: document.getElementById('newSheetWid'),
    newSheetCost: document.getElementById('newSheetCost'),
    newSheetDesc: document.getElementById('newSheetDesc'),
    addSheetError: document.getElementById('addSheetError'),

    drawingRef: document.getElementById('drawingRefInput'),
    uniqueRefDisplay: document.getElementById('uniqueRefDisplay'),
    printHeaderUserRef: document.getElementById('printHeaderUserRef'),
    printHeaderUniqueId: document.getElementById('printHeaderUniqueId'),
    printCuttingUserRef: document.getElementById('printCuttingUserRef'),
    printCuttingUniqueId: document.getElementById('printCuttingUniqueId'),
    screenRefRow: document.getElementById('screenRefRow'),
    screenRefOut: document.getElementById('screenRefOut'),

    hoodWidth: document.getElementById('hoodWidthInput'),
    widthSplitHint: document.getElementById('widthSplitHint'),

    printSpecStyle: document.getElementById('printSpecStyle'),
    printSpecWidth: document.getElementById('printSpecWidth'),
    printSpecMat: document.getElementById('printSpecMat'),
    printSpecRad: document.getElementById('printSpecRad'),
    printStockSummary: document.getElementById('printStockSummary'),
    printStockCost: document.getElementById('printStockCost'),

    hoodType: document.getElementById('hoodTypeSelect'),
    topSide: document.getElementById('topSideSelect'),
    topSideContainer: document.getElementById('topSideContainer'),
    topSideHint: document.getElementById('topSideHint'),
    sidebarResetBtn: document.getElementById('sidebarResetBtn'),
    profileResetDimsBtn: document.getElementById('profileResetDimsBtn'),
    customSizePanel: document.getElementById('customSizePanel'),
    customStdInputs: document.getElementById('customStdInputs'),
    customEvoInputs: document.getElementById('customEvoInputs'),
    customTopInput: document.getElementById('customTopInput'),
    customVertInput: document.getElementById('customVertInput'),
    customEvoSizeInput: document.getElementById('customEvoSizeInput'),

    feature: document.getElementById('topFeatureSelect'),
    featureLabel: document.getElementById('featureLabel'),
    thick: document.getElementById('thicknessSelect'),
    radiusInput: document.getElementById('radiusInput'),
    setbackInput: document.getElementById('setbackInput'),
    setbackContainer: document.getElementById('setbackContainer'),
    setbackEvoNote: document.getElementById('setbackEvoNote'),
    setbackHint: document.getElementById('setbackHint'),
    lipInput: document.getElementById('lipInput'),
    lipContainer: document.getElementById('lipContainer'),
    lipEvoNote: document.getElementById('lipEvoNote'),

    femaleCheck: document.getElementById('femaleCheckbox'),
    femaleLabelBox: document.getElementById('femaleLabelBox'),
    femaleAutoBadge: document.getElementById('femaleAutoBadge'),

    splitCheck: document.getElementById('splitSectionCheckbox'),
    splitBox: document.getElementById('splitSectionBox'),
    splitAutoBadge: document.getElementById('splitAutoBadge'),

    gapInput: document.getElementById('gapInput'),

    fasciaCheck: document.getElementById('fasciaCheckbox'),
    fasciaOptionsPanel: document.getElementById('fasciaOptionsPanel'),
    fasciaStyle: document.getElementById('fasciaStyleSelect'),
    fasciaHeightReadout: document.getElementById('fasciaHeightReadout'),

    planPieceBadge: document.getElementById('planPieceBadge'),

    maleOutLabel: document.getElementById('maleOutLabel'),
    maleOut: document.getElementById('maleTotalLength'),
    maleLowerRow: document.getElementById('maleLowerResultRow'),
    maleLowerOut: document.getElementById('maleLowerTotalLength'),
    femaleOutLabel: document.getElementById('femaleOutLabel'),
    femaleOut: document.getElementById('femaleTotalLength'),
    femaleRow: document.getElementById('femaleResultRow'),
    femaleLowerRow: document.getElementById('femaleLowerResultRow'),
    femaleLowerOut: document.getElementById('femaleLowerTotalLength'),
    fasciaOut: document.getElementById('fasciaTotalLength'),
    fasciaRow: document.getElementById('fasciaResultRow'),
    fasciaResultLabel: document.getElementById('fasciaResultLabel'),
    femaleFasciaOut: document.getElementById('femaleFasciaTotalLength'),
    femaleFasciaRow: document.getElementById('femaleFasciaResultRow'),

    printMaleContainer: document.getElementById('printMaleContainer'),
    printMale: document.getElementById('printMaleOut'),
    printMaleLowerContainer: document.getElementById('printMaleLowerContainer'),
    printMaleLower: document.getElementById('printMaleLowerOut'),
    printFem: document.getElementById('printFemaleOut'),
    printFemCont: document.getElementById('printFemaleContainer'),
    printFemaleLowerContainer: document.getElementById('printFemaleLowerContainer'),
    printFemaleLower: document.getElementById('printFemaleLowerOut'),
    printFascia: document.getElementById('printFasciaOut'),
    printFasciaCont: document.getElementById('printFasciaContainer'),
    printFemaleFascia: document.getElementById('printFemaleFasciaOut'),
    printFemaleFasciaCont: document.getElementById('printFemaleFasciaContainer'),

    cuttingPatternCard: document.getElementById('cuttingPatternCard'),
    printCuttingCheck: document.getElementById('printCuttingCheck'),
    downloadCuttingSvgBtn: document.getElementById('downloadCuttingSvgBtn'),
    cuttingPatternBadge: document.getElementById('cuttingPatternBadge'),
    cuttingPatternContainer: document.getElementById('cuttingPatternContainer'),

    nestingTableBody: document.getElementById('nestingTableBody'),
    totalMaterialCost: document.getElementById('totalMaterialCost'),
    nestingWarning: document.getElementById('nestingWarning'),

    inlineEditor: document.getElementById('inlineDimEditor')
};

function refreshUniqueRef() {
    currentUniqueRef = generateUniqueRef();
    updateDrawingRef();
}

function updateDrawingRef() {
    const userRef = ui.drawingRef.value.trim();
    const combinedRef = userRef ? `${userRef} | ${currentUniqueRef}` : currentUniqueRef;
    ui.uniqueRefDisplay.textContent = currentUniqueRef;
    ui.screenRefOut.textContent = combinedRef;
    if (ui.printHeaderUserRef) ui.printHeaderUserRef.textContent = userRef || '—';
    if (ui.printHeaderUniqueId) ui.printHeaderUniqueId.textContent = currentUniqueRef;
    if (ui.printCuttingUserRef) ui.printCuttingUserRef.textContent = userRef || '—';
    if (ui.printCuttingUniqueId) ui.printCuttingUniqueId.textContent = currentUniqueRef;
}

// --- Dedicated 2-Page Print Window (Drawings Only + Reference/Unique ID) ---
function printReport() {
    currentUniqueRef = generateUniqueRef();
    updateDrawingRef();

    // Clear any temporary bend highlight before capturing print snapshots
    const prevSelected = selectedBend;
    if (selectedBend) {
        selectedBend = null;
        redrawProfileOnly();
        redrawFlatOnly();
    }

    const userRef = ui.drawingRef.value.trim() || '—';
    const uid = currentUniqueRef;
    const includePage2 = !ui.printCuttingCheck || ui.printCuttingCheck.checked;

    const profileImgUrl = profileCanvas.toDataURL('image/png');
    const planImgUrl = planCanvas.toDataURL('image/png');
    const flatImgUrl = flatCanvas.toDataURL('image/png');

    const cuttingSvgEl = document.getElementById('hoodCuttingPatternSvg');
    const cuttingHtml = cuttingSvgEl
        ? cuttingSvgEl.outerHTML
        : '<div style="padding:20px;color:#b91c1c;font-family:sans-serif;font-size:13px;">No cutting pattern available (part exceeds sheet size).</div>';

    if (prevSelected) {
        selectedBend = prevSelected;
        redrawProfileOnly();
        redrawFlatOnly();
    }

    const printWin = window.open('', '_blank');
    if (!printWin) {
        // Fallback if pop-ups are blocked
        window.print();
        return;
    }

    const page2Html = includePage2 ? `
        <section class="sheet-page">
            <div class="ref-bar">
                <div><span class="lbl">Drawing Reference:</span> <span class="val">${escapeHtml(userRef)}</span></div>
                <div><span class="lbl">Unique ID:</span> <span class="val">${escapeHtml(uid)}</span></div>
            </div>
            <div class="box full-box">
                <div class="box-title">Sheet Cutting Pattern</div>
                <div class="box-body svg-body">${cuttingHtml}</div>
            </div>
        </section>
    ` : '';

    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Drawing ${escapeHtml(uid)}</title>
<style>
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
        margin: 0;
        padding: 0;
        background: #cbd5e1;
        font-family: Arial, Helvetica, sans-serif;
        color: #0f172a;
    }
    .toolbar {
        position: sticky;
        top: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: #0f172a;
        color: #f8fafc;
        font-size: 13px;
    }
    .toolbar-actions { display: flex; gap: 10px; }
    .btn {
        border: none;
        border-radius: 6px;
        padding: 8px 14px;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
    }
    .btn-print { background: #2563eb; color: #ffffff; }
    .btn-print:hover { background: #1d4ed8; }
    .btn-close { background: #334155; color: #f8fafc; }
    .btn-close:hover { background: #475569; }
    .pages-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 16px;
    }
    .sheet-page {
        width: 297mm;
        height: 209mm;
        background: #ffffff;
        padding: 7mm;
        display: flex;
        flex-direction: column;
        gap: 5px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.25);
        overflow: hidden;
    }
    .ref-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1.5px solid #000000;
        padding-bottom: 4px;
        font-size: 12px;
        flex-shrink: 0;
    }
    .ref-bar .lbl {
        font-size: 9.5px;
        font-weight: 700;
        text-transform: uppercase;
        color: #475569;
        margin-right: 4px;
    }
    .ref-bar .val {
        font-family: "Courier New", monospace;
        font-weight: 700;
        font-size: 13px;
        color: #000000;
    }
    .page1-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
    }
    .left-col {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 0;
    }
    .box {
        border: 1px solid #000000;
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: #ffffff;
    }
    .profile-box { flex: 2.3; }
    .plan-box { flex: 1; }
    .flat-box { height: 100%; }
    .full-box { flex: 1; min-height: 0; }
    .box-title {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        padding: 3px 6px;
        border-bottom: 1px solid #cbd5e1;
        background: #f8fafc;
        flex-shrink: 0;
    }
    .box-body {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 4px;
        overflow: hidden;
    }
    .box-body img {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
        display: block;
    }
    .svg-body svg {
        width: 100%;
        height: 100%;
        max-height: 100%;
        border: none !important;
        display: block;
    }
    @media print {
        html, body { background: #ffffff !important; }
        .toolbar { display: none !important; }
        .pages-wrap { padding: 0 !important; gap: 0 !important; display: block !important; }
        .sheet-page {
            box-shadow: none !important;
            margin: 0 !important;
            page-break-after: always;
            break-after: page;
        }
        .sheet-page:last-child {
            page-break-after: auto;
            break-after: auto;
        }
    }
</style>
</head>
<body>
    <div class="toolbar">
        <span>Print Preview &mdash; Drawing Ref: <strong>${escapeHtml(userRef)}</strong> | ID: <strong>${escapeHtml(uid)}</strong></span>
        <div class="toolbar-actions">
            <button type="button" id="pwPrintBtn" class="btn btn-print">Print / Save as PDF</button>
            <button type="button" id="pwCloseBtn" class="btn btn-close">Close</button>
        </div>
    </div>
    <div class="pages-wrap">
        <section class="sheet-page">
            <div class="ref-bar">
                <div><span class="lbl">Drawing Reference:</span> <span class="val">${escapeHtml(userRef)}</span></div>
                <div><span class="lbl">Unique ID:</span> <span class="val">${escapeHtml(uid)}</span></div>
            </div>
            <div class="page1-grid">
                <div class="left-col">
                    <div class="box profile-box">
                        <div class="box-title">Section Profile</div>
                        <div class="box-body"><img src="${profileImgUrl}" alt="Section Profile"></div>
                    </div>
                    <div class="box plan-box">
                        <div class="box-title">Plan View (Top-Down Width &amp; Overlaps)</div>
                        <div class="box-body"><img src="${planImgUrl}" alt="Plan View"></div>
                    </div>
                </div>
                <div class="box flat-box">
                    <div class="box-title">Flat Pattern Layout</div>
                    <div class="box-body"><img src="${flatImgUrl}" alt="Flat Pattern Layout"></div>
                </div>
            </div>
        </section>
        ${page2Html}
    </div>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(docHtml);
    printWin.document.close();

    const triggerPrint = () => {
        const pBtn = printWin.document.getElementById('pwPrintBtn');
        const cBtn = printWin.document.getElementById('pwCloseBtn');
        if (pBtn) pBtn.onclick = () => printWin.print();
        if (cBtn) cBtn.onclick = () => printWin.close();
        printWin.focus();
        printWin.print();
    };

    const imgs = Array.from(printWin.document.images || []);
    if (imgs.length === 0) {
        setTimeout(triggerPrint, 120);
    } else {
        Promise.all(
            imgs.map(img => img.complete
                ? Promise.resolve()
                : new Promise(res => { img.onload = res; img.onerror = res; }))
        ).then(() => setTimeout(triggerPrint, 80));
    }
}

// --- Cutting Pattern Print Toggle & SVG Export ---
ui.printCuttingCheck.addEventListener('change', () => {
    if (ui.printCuttingCheck.checked) {
        ui.cuttingPatternCard.classList.remove('no-print');
        ui.cuttingPatternCard.classList.add('print-cutting-page');
    } else {
        ui.cuttingPatternCard.classList.add('no-print');
        ui.cuttingPatternCard.classList.remove('print-cutting-page');
    }
});

ui.downloadCuttingSvgBtn.addEventListener('click', () => {
    const svgEl = document.getElementById('hoodCuttingPatternSvg');
    if (!svgEl) {
        alert('No cutting pattern SVG is available to download.');
        return;
    }
    const widthVal = Math.round(parseFloat(ui.hoodWidth.value) || 3000);
    const styleVal = ui.hoodType.value;
    const svgText = svgEl.outerHTML;
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CuttingPattern-${styleVal}-${widthVal}mm.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// --- Stock Settings Table & Config Export ---
function renderStockSettingsTable() {
    ui.stockSettingsTableBody.innerHTML = '';
    SHEET_STOCK.forEach((sheet) => {
        if (sheet.enabled === undefined) sheet.enabled = true;
        const tr = document.createElement('tr');
        tr.className = sheet.enabled ? 'bg-white' : 'bg-slate-50 opacity-50';

        const tdCheck = document.createElement('td');
        tdCheck.className = 'py-2 px-3 text-center';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = sheet.enabled;
        cb.className = 'w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer';
        cb.title = 'Untick to remove this sheet';
        cb.addEventListener('change', () => {
            sheet.enabled = cb.checked;
            saveConfigToLocalStorage(ui.unrestrictPowderCheck.checked);
            renderStockSettingsTable();
            update();
        });
        tdCheck.appendChild(cb);

        const tdCode = document.createElement('td');
        tdCode.className = 'py-2 px-2 font-mono font-bold text-slate-900' + (sheet.enabled ? '' : ' line-through');
        tdCode.textContent = sheet.code;

        const tdThick = document.createElement('td');
        tdThick.className = 'py-2 px-2 font-mono text-slate-600 whitespace-nowrap';
        tdThick.textContent = `${sheet.t} mm`;

        const tdSize = document.createElement('td');
        tdSize.className = 'py-2 px-2 font-mono text-slate-600 whitespace-nowrap';
        tdSize.textContent = `${sheet.len} × ${sheet.wid}`;

        const tdDesc = document.createElement('td');
        tdDesc.className = 'py-2 px-2 text-slate-700' + (sheet.enabled ? '' : ' line-through');
        tdDesc.textContent = sheet.desc;

        const tdCost = document.createElement('td');
        tdCost.className = 'py-2 px-3 text-right';
        const costInput = document.createElement('input');
        costInput.type = 'number';
        costInput.step = '0.01';
        costInput.min = '0';
        costInput.value = Number(sheet.cost).toFixed(2);
        costInput.className = 'w-20 p-1 bg-slate-50 border border-slate-300 rounded text-right font-mono text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none';
        costInput.addEventListener('change', () => {
            const v = parseFloat(costInput.value);
            if (!isNaN(v) && v >= 0) {
                sheet.cost = Math.round(v * 100) / 100;
                costInput.value = sheet.cost.toFixed(2);
                saveConfigToLocalStorage(ui.unrestrictPowderCheck.checked);
                update();
            }
        });
        tdCost.appendChild(costInput);

        tr.append(tdCheck, tdCode, tdThick, tdSize, tdDesc, tdCost);
        ui.stockSettingsTableBody.appendChild(tr);
    });
}

function openSettingsModal() {
    renderStockSettingsTable();
    ui.settingsSaveStatus.textContent = 'Changes apply immediately & save to browser storage.';
    ui.settingsSaveStatus.className = 'text-xs text-slate-500';
    ui.settingsModal.classList.remove('hidden');
    ui.settingsModal.classList.add('flex');
}

function closeSettingsModal() {
    ui.settingsModal.classList.add('hidden');
    ui.settingsModal.classList.remove('flex');
}

ui.settingsBtn.addEventListener('click', openSettingsModal);
ui.closeSettingsX.addEventListener('click', closeSettingsModal);
ui.closeSettingsDone.addEventListener('click', closeSettingsModal);
ui.settingsModal.addEventListener('click', (e) => {
    if (e.target === ui.settingsModal) closeSettingsModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !ui.settingsModal.classList.contains('hidden')) {
        closeSettingsModal();
    }
});

ui.showAddSheetBtn.addEventListener('click', () => {
    ui.addSheetError.classList.add('hidden');
    ui.addSheetFormRow.classList.remove('hidden');
    ui.newSheetCode.focus();
});
ui.cancelAddSheetBtn.addEventListener('click', () => {
    ui.addSheetFormRow.classList.add('hidden');
    ui.addSheetError.classList.add('hidden');
});

ui.newSheetDesc.addEventListener('input', () => {
    const desc = ui.newSheetDesc.value;
    const thickMatch = desc.match(/(0\.9|1\.5)\s*mm/i);
    if (thickMatch) ui.newSheetThick.value = thickMatch[1];

    const dimMatch = desc.match(/(\d+(?:\.\d+)?)\s*(m|mm)?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(m|mm)?/i);
    if (dimMatch) {
        const v1 = parseFloat(dimMatch[1]);
        const u1 = (dimMatch[2] || '').toLowerCase();
        const v2 = parseFloat(dimMatch[3]);
        const u2 = (dimMatch[4] || '').toLowerCase();
        const toMm = (val, unit) => {
            if (unit === 'mm') return Math.round(val);
            if (unit === 'm' || val < 20) return Math.round(val * 1000);
            return Math.round(val);
        };
        if (!ui.newSheetLen.value) ui.newSheetLen.value = toMm(v1, u1 || u2);
        if (!ui.newSheetWid.value) ui.newSheetWid.value = toMm(v2, u2 || u1);
    }
});

ui.confirmAddSheetBtn.addEventListener('click', () => {
    const code = ui.newSheetCode.value.trim().toUpperCase();
    const t = parseFloat(ui.newSheetThick.value);
    const len = parseFloat(ui.newSheetLen.value);
    const wid = parseFloat(ui.newSheetWid.value);
    const cost = parseFloat(ui.newSheetCost.value);
    let desc = ui.newSheetDesc.value.trim();

    if (!code) {
        ui.addSheetError.textContent = 'Please enter a Stock Code.';
        ui.addSheetError.classList.remove('hidden');
        return;
    }
    if (isNaN(len) || len < 100 || isNaN(wid) || wid < 100) {
        ui.addSheetError.textContent = 'Please enter valid Sheet Length and Width in mm.';
        ui.addSheetError.classList.remove('hidden');
        return;
    }
    if (isNaN(cost) || cost < 0) {
        ui.addSheetError.textContent = 'Please enter a valid Cost (£).';
        ui.addSheetError.classList.remove('hidden');
        return;
    }
    if (!desc) {
        desc = `${t}mm Galvanised Steel Sheet ${(len / 1000)}m x ${(wid / 1000)}m`;
    }

    const normLen = Math.max(len, wid);
    const normWid = Math.min(len, wid);

    SHEET_STOCK.push({
        code,
        desc,
        t,
        len: normLen,
        wid: normWid,
        cost: Math.round(cost * 100) / 100,
        enabled: true
    });

    ui.newSheetCode.value = '';
    ui.newSheetLen.value = '';
    ui.newSheetWid.value = '';
    ui.newSheetCost.value = '';
    ui.newSheetDesc.value = '';
    ui.addSheetError.classList.add('hidden');
    ui.addSheetFormRow.classList.add('hidden');

    saveConfigToLocalStorage(ui.unrestrictPowderCheck.checked);
    renderStockSettingsTable();
    update();
    ui.settingsSaveStatus.textContent = `Added ${code}. Click "Save & Download config.js" to update js/config.js.`;
    ui.settingsSaveStatus.className = 'text-xs font-semibold text-blue-700';
});

function buildExportedConfigJs(revision, unrestrictPowder) {
    const formattedRows = SHEET_STOCK.map(s =>
        `    { code: ${JSON.stringify(s.code)}, desc: ${JSON.stringify(s.desc)}, t: ${s.t}, len: ${s.len}, wid: ${s.wid}, cost: ${Number(s.cost).toFixed(2)} }`
    ).join(',\n');

    return `// --- Global Constants & Catalog Configuration ---
const CONFIG_STORAGE_KEY = 'sws_hood_generator_config_v1';
const CONFIG_REVISION = ${revision};

const CONSTANTS = ${JSON.stringify(CONSTANTS, null, 4)};

const STANDARD_SIZES = ${JSON.stringify(STANDARD_SIZES)};
const EVO_SIZES = ${JSON.stringify(EVO_SIZES)};
const EVO_SETBACKS = ${JSON.stringify(EVO_SETBACKS, null, 4)};

const TAN_22_5 = Math.tan(Math.PI / 8);

// === SHEET_STOCK_START ===
let DEFAULT_UNRESTRICT_POWDER = ${!!unrestrictPowder};
let SHEET_STOCK = [
${formattedRows}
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
    return \`SWS-HD-\${yy}\${mm}\${dd}-\${rnd}\`;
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
`;
}

ui.saveConfigBtn.addEventListener('click', () => {
    SHEET_STOCK = SHEET_STOCK.filter(s => s.enabled !== false).map(s => ({
        code: s.code,
        desc: s.desc,
        t: s.t,
        len: s.len,
        wid: s.wid,
        cost: Number(s.cost.toFixed(2))
    }));

    const unrestrict = !!ui.unrestrictPowderCheck.checked;
    const newRev = Date.now();
    try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({
            revision: newRev,
            unrestrictPowder: unrestrict,
            stock: SHEET_STOCK
        }));
    } catch (err) {
        // Ignore storage errors
    }

    renderStockSettingsTable();
    update();

    const jsOutput = buildExportedConfigJs(newRev, unrestrict);
    const blob = new Blob([jsOutput], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    ui.settingsSaveStatus.textContent = `Downloaded config.js with ${SHEET_STOCK.length} sheet(s) — replace js/config.js to save permanently.`;
    ui.settingsSaveStatus.className = 'text-xs font-bold text-emerald-700';
});

// --- Custom Dimension Helpers (Enforcing Minimum 15 mm Foldable Leg) ---
function hasAnyCustomDimension() {
    const isEvo = (ui.hoodType.value === '3sided_evo' || ui.hoodType.value === '2sided_evo');
    if (ui.topSide.value === 'custom') return true;
    if (customFeatureLen !== null) return true;
    if (customFasciaReturnLen !== null) return true;
    if (Object.keys(customEvoOverrides).length > 0) return true;
    if (!isEvo) {
        const sb = parseFloat(ui.setbackInput.value);
        const lp = parseFloat(ui.lipInput.value);
        if (sb !== CONSTANTS.standardSetback || lp !== CONSTANTS.standardLip) return true;
    }
    return false;
}

function updateResetButtonsState() {
    const isCustom = hasAnyCustomDimension();
    if (isCustom) {
        ui.sidebarResetBtn.classList.remove('hidden');
        ui.profileResetDimsBtn.className = "px-2.5 h-8 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100 font-bold text-amber-800 text-xs flex items-center justify-center shadow-sm transition";
    } else {
        ui.sidebarResetBtn.classList.add('hidden');
        ui.profileResetDimsBtn.className = "px-2.5 h-8 bg-white border border-slate-300 rounded hover:bg-slate-100 font-semibold text-slate-600 text-xs flex items-center justify-center shadow-sm transition";
    }
}

function resetCustomDimensions() {
    customEvoOverrides = {};
    customFeatureLen = null;
    customFasciaReturnLen = null;

    ui.setbackInput.value = CONSTANTS.standardSetback;
    ui.lipInput.value = CONSTANTS.standardLip;
    ui.customTopInput.value = CONSTANTS.standardSize;
    ui.customVertInput.value = CONSTANTS.standardSize;
    ui.customEvoSizeInput.value = CONSTANTS.standardSize;
    ui.topSide.value = String(CONSTANTS.standardSize);

    syncHoodStyleUI();
    autoScaleProfile = true;
    autoScaleFlat = true;
    update();
}

function applyCustomDimension(key, val) {
    const MIN_FOLD = CONSTANTS.minFoldLength;
    const hoodStyle = ui.hoodType.value;
    const isEvo = (hoodStyle === '3sided_evo' || hoodStyle === '2sided_evo');
    if (val <= 0 && key !== 'setback') return;

    if (key === 'fascia_r') {
        customFasciaReturnLen = Math.max(MIN_FOLD, val);
    } else if (isEvo) {
        const curSize = ui.topSide.value === 'custom'
            ? (parseFloat(ui.customEvoSizeInput.value) || 300)
            : (parseInt(ui.topSide.value, 10) || 300);

        if (key === 'evo_size') {
            ui.customEvoSizeInput.value = Math.max(80, val);
            ui.topSide.value = 'custom';
            customEvoOverrides = {};
            syncHoodStyleUI();
        } else if (key === 'evo_top') {
            customEvoOverrides.top = Math.max(MIN_FOLD, val);
        } else if (key === 'evo_vert') {
            customEvoOverrides.vert = Math.max(MIN_FOLD, val);
        } else if (key === 'evo_chamfer') {
            customEvoOverrides.chamferLeg = Math.max(MIN_FOLD, val) / Math.SQRT2;
        } else if (key === 'evo_bot') {
            const currentTop = customEvoOverrides.top !== undefined ? customEvoOverrides.top : 0.75 * curSize;
            const clampedBot = Math.max(MIN_FOLD, Math.min(currentTop, val));
            customEvoOverrides.setback = Math.max(0, currentTop - clampedBot);
        } else if (key === 'setback') {
            const currentTop = customEvoOverrides.top !== undefined ? customEvoOverrides.top : 0.75 * curSize;
            const maxSb = Math.max(0, currentTop - MIN_FOLD);
            customEvoOverrides.setback = Math.max(0, Math.min(maxSb, val));
        } else if (key === 'lip') {
            customEvoOverrides.lip = Math.max(MIN_FOLD, val);
        } else if (key === 'feature') {
            customEvoOverrides.feature = Math.max(MIN_FOLD, val);
        }
        syncHoodStyleUI();
    } else {
        const curTop = ui.topSide.value === 'custom'
            ? (parseFloat(ui.customTopInput.value) || 300)
            : (parseInt(ui.topSide.value, 10) || 300);
        const curVert = ui.topSide.value === 'custom'
            ? (parseFloat(ui.customVertInput.value) || 300)
            : (parseInt(ui.topSide.value, 10) || 300);

        if (key === 'std_top') {
            ui.customTopInput.value = Math.max(MIN_FOLD, val);
            ui.customVertInput.value = curVert;
            ui.topSide.value = 'custom';
            syncHoodStyleUI();
        } else if (key === 'std_vert') {
            ui.customTopInput.value = curTop;
            ui.customVertInput.value = Math.max(MIN_FOLD, val);
            ui.topSide.value = 'custom';
            syncHoodStyleUI();
        } else if (key === 'std_bot') {
            const clampedBot = Math.max(MIN_FOLD, Math.min(curTop, val));
            ui.setbackInput.value = Math.max(0, Math.round((curTop - clampedBot) * 10) / 10);
        } else if (key === 'setback') {
            const maxSb = Math.max(0, curTop - MIN_FOLD);
            ui.setbackInput.value = Math.max(0, Math.min(maxSb, val));
        } else if (key === 'lip') {
            ui.lipInput.value = Math.max(MIN_FOLD, val);
        } else if (key === 'feature') {
            customFeatureLen = Math.max(MIN_FOLD, val);
        }
    }

    autoScaleProfile = true;
    autoScaleFlat = true;
    update();
}

// --- UI Sync ---
function syncFasciaUI() {
    if (ui.fasciaCheck.checked) {
        ui.fasciaOptionsPanel.classList.remove('hidden');
    } else {
        ui.fasciaOptionsPanel.classList.add('hidden');
    }
}

function syncHoodStyleUI(prevStyle) {
    const hoodStyle = ui.hoodType.value;
    const isEvo = (hoodStyle === '3sided_evo' || hoodStyle === '2sided_evo');
    const isTwoSided = (hoodStyle === '2sided' || hoodStyle === '2sided_evo');
    const allowedSizes = isEvo ? EVO_SIZES : STANDARD_SIZES;
    const prevVal = ui.topSide.value;
    let currentSize = prevVal === 'custom' ? 'custom' : (parseInt(prevVal, 10) || 300);

    if (prevStyle && prevStyle !== hoodStyle) {
        if (currentSize === 'custom') {
            currentSize = isEvo
                ? Math.min(450, Math.max(300, parseInt(ui.customEvoSizeInput.value, 10) || 300))
                : 300;
        }
        customEvoOverrides = {};
    }

    if (currentSize !== 'custom' && !allowedSizes.includes(currentSize)) {
        currentSize = currentSize < allowedSizes[0]
            ? allowedSizes[0]
            : allowedSizes[allowedSizes.length - 1];
    }

    ui.topSide.innerHTML = '';
    allowedSizes.forEach(s => {
        const opt = document.createElement('option');
        opt.value = String(s);
        opt.textContent = s === 300 ? '300 mm (Standard)' : `${s} mm`;
        if (currentSize === s) opt.selected = true;
        ui.topSide.appendChild(opt);
    });
    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = 'Custom...';
    if (currentSize === 'custom') customOpt.selected = true;
    ui.topSide.appendChild(customOpt);

    const isCustom = ui.topSide.value === 'custom';
    if (isCustom) {
        ui.customSizePanel.classList.remove('hidden');
        if (isEvo) {
            ui.customStdInputs.classList.add('hidden');
            ui.customEvoInputs.classList.remove('hidden');
        } else {
            ui.customStdInputs.classList.remove('hidden');
            ui.customEvoInputs.classList.add('hidden');
        }
    } else {
        ui.customSizePanel.classList.add('hidden');
        const numVal = parseInt(ui.topSide.value, 10) || 300;
        ui.customTopInput.value = numVal;
        ui.customVertInput.value = numVal;
        ui.customEvoSizeInput.value = numVal;
    }

    if (isTwoSided) {
        ui.splitCheck.checked = false;
        ui.splitCheck.disabled = true;
        ui.splitBox.classList.add('opacity-50');
        ui.splitAutoBadge.classList.add('hidden');
    } else {
        ui.splitBox.classList.remove('opacity-50');
    }

    if (isEvo) {
        ui.topSideHint.textContent = 'Evo sizes: 300 – 450 mm, or Custom / click dims';
        ui.setbackInput.disabled = true;
        ui.lipInput.disabled = true;
        ui.setbackContainer.classList.add('opacity-60');
        ui.lipContainer.classList.add('opacity-60');
        ui.setbackEvoNote.classList.remove('hidden');
        ui.lipEvoNote.classList.remove('hidden');
        const refSize = isCustom ? (parseFloat(ui.customEvoSizeInput.value) || 300) : currentSize;
        const activeSetback = customEvoOverrides.setback !== undefined ? customEvoOverrides.setback : getEvoDefaultSetback(refSize);
        ui.setbackHint.textContent = `Fixed by Evo size: ${activeSetback} mm`;
    } else {
        ui.topSideHint.textContent = 'Sets Top Depth & Front Height (or click dims on drawing)';
        ui.setbackInput.disabled = false;
        ui.lipInput.disabled = false;
        ui.setbackContainer.classList.remove('opacity-60');
        ui.lipContainer.classList.remove('opacity-60');
        ui.setbackEvoNote.classList.add('hidden');
        ui.lipEvoNote.classList.add('hidden');
        ui.setbackHint.textContent = 'Horizontal distance from Wall to Lip';
    }
}

// --- Input Event Listeners ---
let lastStyle = ui.hoodType.value;
const changeInputs = [
    ui.hoodType, ui.topSide, ui.feature, ui.thick, ui.femaleCheck, ui.splitCheck,
    ui.unrestrictPowderCheck,
    ui.gapInput, ui.lipInput, ui.setbackInput, ui.radiusInput,
    ui.customTopInput, ui.customVertInput, ui.customEvoSizeInput,
    ui.fasciaCheck, ui.fasciaStyle, ui.hoodWidth
];
changeInputs.forEach(el => el.addEventListener('change', () => {
    if (el === ui.hoodType) {
        syncHoodStyleUI(lastStyle);
        lastStyle = ui.hoodType.value;
        selectedBend = null;
    } else if (el === ui.topSide) {
        if (ui.topSide.value !== 'custom') customEvoOverrides = {};
        syncHoodStyleUI();
    } else if (el === ui.femaleCheck) {
        manualFemaleChecked = ui.femaleCheck.checked;
    } else if (el === ui.splitCheck) {
        manualSplitChecked = ui.splitCheck.checked;
        selectedBend = null;
    } else if (el === ui.lipInput) {
        const lv = parseFloat(ui.lipInput.value);
        if (!isNaN(lv) && lv < CONSTANTS.minFoldLength) {
            ui.lipInput.value = CONSTANTS.minFoldLength;
        }
    } else if (el === ui.unrestrictPowderCheck) {
        saveConfigToLocalStorage(ui.unrestrictPowderCheck.checked);
    } else if (el === ui.fasciaCheck) {
        syncFasciaUI();
        selectedBend = null;
    } else if (el === ui.feature || el === ui.fasciaStyle) {
        selectedBend = null;
    }
    autoScaleProfile = true;
    autoScaleFlat = true;
    update();
}));

[
    ui.gapInput, ui.lipInput, ui.setbackInput, ui.radiusInput,
    ui.customTopInput, ui.customVertInput, ui.customEvoSizeInput, ui.hoodWidth
].forEach(el => {
    el.addEventListener('input', () => { update(); });
});
ui.drawingRef.addEventListener('input', updateDrawingRef);

// --- Render Nesting Table & Cutting Pattern Drawing ---
function renderNestingResults(nesting) {
    lastNestingResult = nesting;
    ui.nestingTableBody.innerHTML = '';

    if (nesting.groups.length === 0) {
        ui.nestingTableBody.innerHTML = '<tr><td colspan="6" class="py-3 text-center text-red-600 font-semibold">No selected sheet size fits an oversized part.</td></tr>';
        ui.totalMaterialCost.textContent = '—';
        ui.printStockSummary.textContent = 'Part exceeds available sheet size';
        ui.printStockCost.textContent = '—';
    } else {
        const printParts = [];
        nesting.groups.forEach(g => {
            const s = g.sheet;
            const subCost = s.cost * g.qty;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="py-2 pr-3 font-bold text-slate-900">${escapeHtml(s.code)}</td>
                <td class="py-2 pr-3 font-sans text-slate-700">${escapeHtml(s.desc)}</td>
                <td class="py-2 pr-3 text-center font-bold text-blue-700">${g.qty}</td>
                <td class="py-2 pr-3 font-sans text-slate-600">${escapeHtml(g.partBundles.join(' | '))}</td>
                <td class="py-2 pr-3 text-right">£${s.cost.toFixed(2)}</td>
                <td class="py-2 text-right font-bold text-slate-900">£${subCost.toFixed(2)}</td>
            `;
            ui.nestingTableBody.appendChild(tr);
            printParts.push(`${g.qty}× ${s.code} (${(s.len / 1000)}×${(s.wid / 1000)}m £${s.cost.toFixed(2)})`);
        });
        ui.totalMaterialCost.textContent = `£${nesting.totalCost.toFixed(2)}`;
        ui.printStockSummary.textContent = printParts.join(' + ');
        ui.printStockCost.textContent = `£${nesting.totalCost.toFixed(2)}`;
    }

    if (nesting.warnings.length > 0) {
        ui.nestingWarning.textContent = 'Note: ' + nesting.warnings.join(' ');
        ui.nestingWarning.classList.remove('hidden');
    } else {
        ui.nestingWarning.classList.add('hidden');
    }

    if (ui.cuttingPatternContainer) {
        ui.cuttingPatternContainer.innerHTML = buildCuttingPatternSVG(nesting);
    }
    if (ui.cuttingPatternBadge) {
        const nSheets = nesting.totalSheets || 0;
        ui.cuttingPatternBadge.textContent = `${nSheets} Sheet${nSheets === 1 ? '' : 's'}`;
    }
}

// --- Main Calculation & Render Pipeline ---
function update() {
    const MIN_FOLD = CONSTANTS.minFoldLength;
    const hoodStyle = ui.hoodType.value;
    const isTwoSidedStd = hoodStyle === '2sided';
    const isThreeSidedEvo = hoodStyle === '3sided_evo';
    const isTwoSidedEvo = hoodStyle === '2sided_evo';
    const isTwoSidedAny = isTwoSidedStd || isTwoSidedEvo;
    const isEvoAny = isThreeSidedEvo || isTwoSidedEvo;
    const isCustomSize = ui.topSide.value === 'custom';

    updateResetButtonsState();

    const totalWidth = Math.max(100, parseFloat(ui.hoodWidth.value) || 3000);

    let size, epTop, epVert;
    if (isEvoAny) {
        size = isCustomSize
            ? Math.max(80, parseFloat(ui.customEvoSizeInput.value) || 300)
            : (parseInt(ui.topSide.value, 10) || 300);
        epTop = size;
        epVert = size;
    } else if (isCustomSize) {
        epTop = Math.max(MIN_FOLD, parseFloat(ui.customTopInput.value) || 300);
        epVert = Math.max(MIN_FOLD, parseFloat(ui.customVertInput.value) || 300);
        size = Math.max(epTop, epVert);
    } else {
        size = parseInt(ui.topSide.value, 10) || 300;
        epTop = size;
        epVert = size;
    }

    const featureType = ui.feature.value;
    const t = parseFloat(ui.thick.value);
    const radiusVal = parseFloat(ui.radiusInput.value) || 3.0;
    const gap = parseFloat(ui.gapInput.value) || 1.0;

    let lipVal, setbackVal;
    if (isEvoAny) {
        lipVal = Math.max(MIN_FOLD, customEvoOverrides.lip !== undefined ? customEvoOverrides.lip : CONSTANTS.evoLip);
        setbackVal = customEvoOverrides.setback !== undefined ? customEvoOverrides.setback : getEvoDefaultSetback(size);
    } else {
        lipVal = Math.max(MIN_FOLD, parseFloat(ui.lipInput.value) || 30);
        setbackVal = parseFloat(ui.setbackInput.value);
        if (isNaN(setbackVal)) setbackVal = 0;
        setbackVal = Math.max(0, Math.min(setbackVal, Math.max(0, epTop - MIN_FOLD)));
    }

    ui.featureLabel.innerText = isTwoSidedAny ? "Ceiling Fixing Flange" : "Wall Upstand";

    const fOffset = gap + t;
    const lowerTopLip = CONSTANTS.lowerTopLip;

    let maleExt, femExt, maleInt;
    let maleSegs = [];
    let femaleSegs = [];
    let bendDirs = [];
    let bendAngles = [];

    let upperMaleSegs = [], upperMaleDirs = [], upperMaleAngles = [];
    let lowerMaleSegs = [], lowerMaleDirs = [], lowerMaleAngles = [];
    let upperFemSegs = [], lowerFemSegs = [];

    if (isThreeSidedEvo) {
        const featVal = Math.max(MIN_FOLD, customEvoOverrides.feature !== undefined ? customEvoOverrides.feature : CONSTANTS.evoFeature);
        const chamferLeg = Math.max(MIN_FOLD / Math.SQRT2, customEvoOverrides.chamferLeg !== undefined ? customEvoOverrides.chamferLeg : (0.25 * size));
        const topInt = Math.max(MIN_FOLD, customEvoOverrides.top !== undefined ? customEvoOverrides.top : (0.75 * size));
        const vertInt = Math.max(MIN_FOLD, customEvoOverrides.vert !== undefined ? customEvoOverrides.vert : (0.50 * size));
        const chamferInt = chamferLeg * Math.SQRT2;

        setbackVal = Math.max(0, Math.min(setbackVal, Math.max(0, topInt - MIN_FOLD)));
        epTop = topInt + chamferLeg;
        epVert = vertInt + (2 * chamferLeg);
        const botInt = Math.max(MIN_FOLD, topInt - setbackVal);

        maleInt = { top: topInt, chamfer: chamferInt, vert: vertInt, bot: botInt, chamferLeg };

        maleExt = {
            feature: featVal,
            top: topInt + (t * TAN_22_5),
            chamfer: chamferInt + (2 * t * TAN_22_5),
            vert: vertInt + (2 * t * TAN_22_5),
            bot: botInt + (t * TAN_22_5),
            lip: lipVal
        };

        if (featureType === 'upstand') {
            maleSegs.push(maleExt.feature); bendDirs.push("UP"); bendAngles.push(90);
        } else if (featureType === 'inverted') {
            maleSegs.push(maleExt.feature); bendDirs.push("DOWN"); bendAngles.push(90);
        }
        maleSegs.push(maleExt.top);     bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.chamfer); bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.vert);    bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.chamfer); bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.bot);     bendDirs.push("UP");   bendAngles.push(90);
        maleSegs.push(maleExt.lip);

        let fTopLen = topInt + ((t + fOffset) * TAN_22_5);
        if (featureType === 'upstand') fTopLen -= fOffset;
        else if (featureType === 'inverted') fTopLen += fOffset;

        femExt = {
            feature: Math.max(MIN_FOLD, featVal - fOffset),
            top: Math.max(MIN_FOLD, fTopLen),
            chamfer: maleExt.chamfer + (2 * fOffset * TAN_22_5),
            vert: maleExt.vert + (2 * fOffset * TAN_22_5),
            bot: Math.max(MIN_FOLD, maleExt.bot - (fOffset * (1 - TAN_22_5))),
            lip: Math.max(MIN_FOLD, lipVal - fOffset)
        };

        if (featureType !== 'none') femaleSegs.push(femExt.feature);
        femaleSegs.push(femExt.top, femExt.chamfer, femExt.vert, femExt.chamfer, femExt.bot, femExt.lip);

        if (featureType === 'upstand') {
            upperMaleSegs.push(maleExt.feature); upperMaleDirs.push("UP"); upperMaleAngles.push(90);
            upperFemSegs.push(femExt.feature);
        } else if (featureType === 'inverted') {
            upperMaleSegs.push(maleExt.feature); upperMaleDirs.push("DOWN"); upperMaleAngles.push(90);
            upperFemSegs.push(femExt.feature);
        }
        upperMaleSegs.push(maleExt.top);
        upperFemSegs.push(femExt.top);

        lowerMaleSegs = [lowerTopLip + (t * TAN_22_5), maleExt.chamfer, maleExt.vert, maleExt.chamfer, maleExt.bot, maleExt.lip];
        lowerMaleDirs = ["DOWN", "DOWN", "DOWN", "DOWN", "UP"];
        lowerMaleAngles = [45, 45, 45, 45, 90];

        lowerFemSegs = [lowerTopLip + ((t + fOffset) * TAN_22_5), femExt.chamfer, femExt.vert, femExt.chamfer, femExt.bot, femExt.lip];
    } else if (isTwoSidedEvo) {
        const featVal = Math.max(MIN_FOLD, customEvoOverrides.feature !== undefined ? customEvoOverrides.feature : CONSTANTS.evoFeature);
        const chamferLeg = Math.max(MIN_FOLD / Math.SQRT2, customEvoOverrides.chamferLeg !== undefined ? customEvoOverrides.chamferLeg : (0.25 * size));
        const topInt = Math.max(MIN_FOLD, customEvoOverrides.top !== undefined ? customEvoOverrides.top : (0.75 * size));
        const vertInt = Math.max(MIN_FOLD, customEvoOverrides.vert !== undefined ? customEvoOverrides.vert : (0.75 * size));
        const chamferInt = chamferLeg * Math.SQRT2;

        setbackVal = Math.max(0, Math.min(setbackVal, Math.max(0, topInt - MIN_FOLD)));
        epTop = topInt + chamferLeg;
        epVert = vertInt + chamferLeg;
        const botInt = Math.max(MIN_FOLD, topInt - setbackVal);

        maleInt = { top: topInt, chamfer: chamferInt, vert: vertInt, bot: botInt, chamferLeg };

        maleExt = {
            feature: featVal,
            vert: vertInt + t + (t * TAN_22_5),
            chamfer: chamferInt + (2 * t * TAN_22_5),
            bot: botInt + (t * TAN_22_5),
            lip: lipVal
        };

        if (featureType !== 'none') {
            maleSegs.push(maleExt.feature); bendDirs.push("UP"); bendAngles.push(90);
        }
        maleSegs.push(maleExt.vert);    bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.chamfer); bendDirs.push("DOWN"); bendAngles.push(45);
        maleSegs.push(maleExt.bot);     bendDirs.push("UP");   bendAngles.push(90);
        maleSegs.push(maleExt.lip);

        const fVert = (featureType === 'none')
            ? (maleExt.vert + (fOffset * TAN_22_5))
            : (maleExt.vert - (fOffset * (1 - TAN_22_5)));

        femExt = {
            feature: Math.max(MIN_FOLD, featVal - fOffset),
            vert: Math.max(MIN_FOLD, fVert),
            chamfer: maleExt.chamfer + (2 * fOffset * TAN_22_5),
            bot: Math.max(MIN_FOLD, maleExt.bot - (fOffset * (1 - TAN_22_5))),
            lip: Math.max(MIN_FOLD, lipVal - fOffset)
        };

        if (featureType !== 'none') femaleSegs.push(femExt.feature);
        femaleSegs.push(femExt.vert, femExt.chamfer, femExt.bot, femExt.lip);
    } else {
        const featVal = Math.max(MIN_FOLD, customFeatureLen !== null ? customFeatureLen : CONSTANTS.feature);
        const epBotReturn = Math.max(MIN_FOLD, epTop - setbackVal);

        let mTopLen = epTop + t;
        let fTopLen = epTop + t;

        if (!isTwoSidedStd) {
            if (featureType === 'none') {
                mTopLen = epTop + t;
                fTopLen = epTop + t + fOffset;
            } else if (featureType === 'inverted') {
                mTopLen = epTop + t;
                fTopLen = mTopLen + (2 * fOffset);
            }
        }

        maleInt = { top: epTop, vert: epVert, bot: epBotReturn };
        maleExt = {
            feature: featVal,
            top: mTopLen,
            vert: maleInt.vert + (2 * t),
            bot: maleInt.bot + t,
            lip: lipVal
        };

        if (isTwoSidedStd) {
            if (featureType !== 'none') {
                maleSegs.push(maleExt.feature); bendDirs.push("UP"); bendAngles.push(90);
            }
            maleSegs.push(maleExt.vert); bendDirs.push("DOWN"); bendAngles.push(90);
            maleSegs.push(maleExt.bot);  bendDirs.push("UP");   bendAngles.push(90);
            maleSegs.push(maleExt.lip);
        } else {
            if (featureType === 'upstand') {
                maleSegs.push(maleExt.feature); bendDirs.push("UP"); bendAngles.push(90);
            } else if (featureType === 'inverted') {
                maleSegs.push(maleExt.feature); bendDirs.push("DOWN"); bendAngles.push(90);
            }
            maleSegs.push(maleExt.top);  bendDirs.push("DOWN"); bendAngles.push(90);
            maleSegs.push(maleExt.vert); bendDirs.push("DOWN"); bendAngles.push(90);
            maleSegs.push(maleExt.bot);  bendDirs.push("UP");   bendAngles.push(90);
            maleSegs.push(maleExt.lip);
        }

        let fVert, fBot, fFeature;
        if (isTwoSidedStd) {
            fVert = maleExt.vert;
            fBot = maleExt.bot;
            fFeature = Math.max(MIN_FOLD, featVal - fOffset);
            if (featureType === 'none') {
                fVert = maleExt.vert + fOffset;
                fBot = maleExt.bot;
            }
        } else {
            fVert = maleExt.vert + (2 * fOffset);
            fBot = maleExt.bot;
            fFeature = Math.max(MIN_FOLD, featVal - fOffset);
        }

        femExt = {
            feature: fFeature,
            top: fTopLen,
            vert: fVert,
            bot: fBot,
            lip: Math.max(MIN_FOLD, lipVal - fOffset)
        };

        if (isTwoSidedStd) {
            if (featureType !== 'none') femaleSegs.push(femExt.feature);
            femaleSegs.push(femExt.vert, femExt.bot, femExt.lip);
        } else {
            if (featureType !== 'none') femaleSegs.push(femExt.feature);
            femaleSegs.push(femExt.top, femExt.vert, femExt.bot, femExt.lip);

            if (featureType === 'upstand') {
                upperMaleSegs.push(maleExt.feature); upperMaleDirs.push("UP"); upperMaleAngles.push(90);
                upperFemSegs.push(femExt.feature);
            } else if (featureType === 'inverted') {
                upperMaleSegs.push(maleExt.feature); upperMaleDirs.push("DOWN"); upperMaleAngles.push(90);
                upperFemSegs.push(femExt.feature);
            }
            upperMaleSegs.push(maleExt.top);
            upperFemSegs.push(femExt.top);

            lowerMaleSegs = [lowerTopLip, maleExt.vert, maleExt.bot, maleExt.lip];
            lowerMaleDirs = ["DOWN", "DOWN", "UP"];
            lowerMaleAngles = [90, 90, 90];

            lowerFemSegs = [lowerTopLip, femExt.vert, femExt.bot, femExt.lip];
        }
    }

    const maleFlat = computeFlatLength(maleSegs, bendAngles, t, radiusVal);
    const femaleFlat = computeFlatLength(femaleSegs, bendAngles, t, radiusVal);

    const maleUpperFlat = upperMaleSegs.length ? computeFlatLength(upperMaleSegs, upperMaleAngles, t, radiusVal) : 0;
    const maleLowerFlat = lowerMaleSegs.length ? computeFlatLength(lowerMaleSegs, lowerMaleAngles, t, radiusVal) : 0;
    const femUpperFlat = upperFemSegs.length ? computeFlatLength(upperFemSegs, upperMaleAngles, t, radiusVal) : 0;
    const femLowerFlat = lowerFemSegs.length ? computeFlatLength(lowerFemSegs, lowerMaleAngles, t, radiusVal) : 0;

    // --- Fascia Base Calculations ---
    ui.fasciaHeightReadout.textContent = `Height matches End Plate: ${epVert.toFixed(0)} mm`;
    const hasFascia = ui.fasciaCheck.checked;
    let fasciaData = null;
    if (hasFascia) {
        const fStyle = ui.fasciaStyle.value;
        const fHeight = epVert;
        const fReturn = Math.max(MIN_FOLD, customFasciaReturnLen !== null ? customFasciaReturnLen : CONSTANTS.fasciaReturn);

        const fSegs = (fStyle === 'c_section')
            ? [fReturn + t, fHeight + (2 * t), fReturn + t]
            : [fReturn + t, fHeight + t];
        const fDirs = (fStyle === 'c_section') ? ["DOWN", "DOWN"] : ["DOWN"];
        const fAngles = (fStyle === 'c_section') ? [90, 90] : [90];
        const fFlat = computeFlatLength(fSegs, fAngles, t, radiusVal);

        const ffSegs = (fStyle === 'c_section')
            ? [fReturn + t + fOffset, fHeight + (2 * t) + (2 * fOffset), fReturn + t + fOffset]
            : [fReturn + t + fOffset, fHeight + t + fOffset];
        const ffFlat = computeFlatLength(ffSegs, fAngles, t, radiusVal);

        fasciaData = {
            style: fStyle,
            height: fHeight,
            returnLen: fReturn,
            segs: fSegs,
            bendDirs: fDirs,
            bendAngles: fAngles,
            flatLen: fFlat,
            female: {
                segs: ffSegs,
                bendDirs: fDirs,
                bendAngles: fAngles,
                flatLen: ffFlat
            }
        };
    }

    // --- Powder Coating Limitation (> 450 mm End Plate) & Single-Sheet Priority ---
    const powderLimitExceeded = !ui.unrestrictPowderCheck.checked && (Math.max(epTop, epVert) > CONSTANTS.powderMaxEndPlate);
    const forceTwoPiece = !isTwoSidedAny && (manualSplitChecked || powderLimitExceeded);

    const onePieceOpt = forceTwoPiece
        ? { bestResult: null, maxMaleCap: 0 }
        : optimizeWidthPlansForSection(totalWidth, t, [maleFlat], [femaleFlat], fasciaData, manualFemaleChecked);

    const needTwoPieceCheck = !isTwoSidedAny && (
        forceTwoPiece ||
        !onePieceOpt.bestResult ||
        onePieceOpt.bestResult.pieces.length > 1
    );

    const twoPieceOpt = needTwoPieceCheck
        ? optimizeWidthPlansForSection(totalWidth, t, [maleUpperFlat, maleLowerFlat], [femUpperFlat, femLowerFlat], fasciaData, manualFemaleChecked)
        : { bestResult: null, maxMaleCap: 0 };

    let isSplitSection = false;
    let autoSplitSection = false;
    let splitAutoReason = '';
    let chosenOpt = onePieceOpt;

    if (!isTwoSidedAny) {
        const oneRes = onePieceOpt.bestResult;
        const twoRes = twoPieceOpt.bestResult;

        if (manualSplitChecked) {
            isSplitSection = true;
            chosenOpt = twoPieceOpt;
        } else if (powderLimitExceeded) {
            isSplitSection = true;
            autoSplitSection = true;
            splitAutoReason = 'powder';
            chosenOpt = twoPieceOpt;
        } else if (!oneRes && twoRes) {
            isSplitSection = true;
            autoSplitSection = true;
            splitAutoReason = 'sheet';
            chosenOpt = twoPieceOpt;
        } else if (oneRes && twoRes && oneRes.pieces.length > 1 && twoRes.pieces.length === 1) {
            isSplitSection = true;
            autoSplitSection = true;
            splitAutoReason = 'sheet';
            chosenOpt = twoPieceOpt;
        }
    }

    let finalNesting, finalPieces, hasFemale, autoFemale;
    if (chosenOpt && chosenOpt.bestResult) {
        finalPieces = chosenOpt.bestResult.pieces;
        finalNesting = chosenOpt.bestResult.nesting;
        hasFemale = finalPieces.some(p => p.type === 'female');
        autoFemale = !manualFemaleChecked && hasFemale;
    } else {
        const fallbackCap = (chosenOpt && chosenOpt.maxMaleCap > 0) ? chosenOpt.maxMaleCap : CONSTANTS.defaultMaxSheetWidth;
        if (!manualFemaleChecked && totalWidth <= fallbackCap) {
            finalPieces = [{ type: 'male', width: totalWidth, xStart: 0, xEnd: totalWidth, label: 'Male' }];
        } else if (totalWidth <= 2 * fallbackCap - CONSTANTS.overlap) {
            const mw = Math.min(fallbackCap, Math.max(500, totalWidth - CONSTANTS.minFemaleWidth + CONSTANTS.overlap));
            const fw = Math.max(CONSTANTS.minFemaleWidth, totalWidth - mw + CONSTANTS.overlap);
            finalPieces = [
                { type: 'male', width: mw, xStart: 0, xEnd: mw, label: 'Male' },
                { type: 'female', width: fw, xStart: mw - CONSTANTS.overlap, xEnd: totalWidth, label: 'Female' }
            ];
        } else {
            finalPieces = buildAlternatingChain(totalWidth, 2, Math.max(CONSTANTS.minFemaleWidth, totalWidth + 2 * CONSTANTS.overlap - 2 * fallbackCap));
        }
        hasFemale = finalPieces.some(p => p.type === 'female');
        autoFemale = !manualFemaleChecked && hasFemale;

        const fbParts = [];
        finalPieces.forEach(p => {
            const hList = isSplitSection ? (p.type === 'male' ? [maleUpperFlat, maleLowerFlat] : [femUpperFlat, femLowerFlat]) : [p.type === 'male' ? maleFlat : femaleFlat];
            hList.forEach((hv, idx) => {
                const sfx = hList.length === 2 ? (idx === 0 ? ' Upper' : ' Lower') : '';
                fbParts.push({ label: `${p.label}${sfx} Hood`, w: p.width, h: hv });
            });
        });
        if (fasciaData) {
            finalPieces.forEach(p => {
                const h = (p.type === 'female' && fasciaData.female) ? fasciaData.female.flatLen : fasciaData.flatLen;
                fbParts.push({ label: `${p.label} Fascia`, w: p.width, h });
            });
        }
        finalNesting = computeOptimalSheetNesting(fbParts, t);
    }

    const widthPlan = { pieces: finalPieces, hasFemale, autoFemale };

    if (!hasFemale) {
        femaleSegs = [];
        upperFemSegs = [];
        lowerFemSegs = [];
        if (fasciaData) fasciaData.female = null;
    }

    if (isTwoSidedAny) {
        ui.splitCheck.checked = false;
        ui.splitCheck.disabled = true;
        ui.splitAutoBadge.classList.add('hidden');
    } else if (autoSplitSection) {
        ui.splitCheck.checked = true;
        ui.splitCheck.disabled = true;
        ui.splitAutoBadge.classList.remove('hidden');
        ui.splitAutoBadge.textContent = splitAutoReason === 'powder' ? 'Auto (>450)' : 'Auto';
    } else {
        ui.splitCheck.disabled = false;
        ui.splitCheck.checked = manualSplitChecked;
        ui.splitAutoBadge.classList.add('hidden');
    }

    if (autoFemale) {
        ui.femaleCheck.checked = true;
        ui.femaleCheck.disabled = true;
        ui.femaleAutoBadge.classList.remove('hidden');
        ui.femaleAutoBadge.textContent = 'Auto';
        ui.femaleLabelBox.classList.add('opacity-90');
    } else {
        ui.femaleCheck.disabled = false;
        ui.femaleCheck.checked = manualFemaleChecked;
        ui.femaleAutoBadge.classList.add('hidden');
        ui.femaleLabelBox.classList.remove('opacity-90');
    }

    const malePieces = widthPlan.pieces.filter(p => p.type === 'male');
    const femalePieces = widthPlan.pieces.filter(p => p.type === 'female');
    const splitSummaryText = widthPlan.pieces.map(p => `${p.label}: ${p.width.toFixed(0)}`).join(' + ');

    if (widthPlan.pieces.length === 1) {
        if (isSplitSection) {
            ui.widthSplitHint.textContent = splitAutoReason === 'powder'
                ? `1 width (${totalWidth.toFixed(0)} mm) — 2-piece (>450 mm powder coat limit)`
                : `1 width (${totalWidth.toFixed(0)} mm) — 2-piece Upper/Lower section`;
        } else {
            ui.widthSplitHint.textContent = `1 piece (${totalWidth.toFixed(0)} mm) — single-sheet full width`;
        }
    } else {
        ui.widthSplitHint.textContent = `${widthPlan.pieces.length} pieces (${splitSummaryText}) — 250 mm overlap`;
    }
    ui.planPieceBadge.textContent = `${widthPlan.pieces.length} Piece${widthPlan.pieces.length > 1 ? 's' : ''} (${malePieces.length}M${femalePieces.length ? ' + ' + femalePieces.length + 'F' : ''})${isSplitSection ? ' · Split Sec' : ''}`;

    if (isSplitSection) {
        ui.maleOutLabel.textContent = 'Male Upper Flat';
        ui.maleOut.innerText = roundHalfMm(maleUpperFlat) + " mm";
        ui.maleLowerRow.classList.remove('hidden');
        ui.maleLowerOut.innerText = roundHalfMm(maleLowerFlat) + " mm";

        ui.printMaleContainer.innerHTML = `M-Up: <span id="printMaleOut" class="font-mono font-bold">${roundHalfMm(maleUpperFlat)} mm</span>`;
        ui.printMaleLowerContainer.classList.remove('hidden');
        ui.printMaleLower.innerText = roundHalfMm(maleLowerFlat) + " mm";

        if (hasFemale) {
            ui.femaleRow.classList.remove('hidden');
            ui.femaleOutLabel.textContent = 'Female Upper Flat';
            ui.femaleOut.innerText = roundHalfMm(femUpperFlat) + " mm";
            ui.femaleLowerRow.classList.remove('hidden');
            ui.femaleLowerOut.innerText = roundHalfMm(femLowerFlat) + " mm";

            ui.printFemCont.style.display = 'inline';
            ui.printFemCont.innerHTML = `F-Up: <span id="printFemaleOut" class="font-mono font-bold">${roundHalfMm(femUpperFlat)} mm</span>`;
            ui.printFemaleLowerContainer.classList.remove('hidden');
            ui.printFemaleLower.innerText = roundHalfMm(femLowerFlat) + " mm";
        } else {
            ui.femaleRow.classList.add('hidden');
            ui.femaleLowerRow.classList.add('hidden');
            ui.printFemCont.style.display = 'none';
            ui.printFemaleLowerContainer.classList.add('hidden');
        }
    } else {
        ui.maleOutLabel.textContent = 'Male Flat';
        ui.maleOut.innerText = roundHalfMm(maleFlat) + " mm";
        ui.maleLowerRow.classList.add('hidden');

        ui.printMaleContainer.innerHTML = `Male: <span id="printMaleOut" class="font-mono font-bold">${roundHalfMm(maleFlat)} mm</span>`;
        ui.printMaleLowerContainer.classList.add('hidden');

        if (hasFemale) {
            ui.femaleRow.classList.remove('hidden');
            ui.femaleOutLabel.textContent = 'Female Flat';
            ui.femaleOut.innerText = roundHalfMm(femaleFlat) + " mm";
            ui.femaleLowerRow.classList.add('hidden');

            ui.printFemCont.style.display = 'inline';
            ui.printFemCont.innerHTML = `Fem: <span id="printFemaleOut" class="font-mono font-bold">${roundHalfMm(femaleFlat)} mm</span>`;
            ui.printFemaleLowerContainer.classList.add('hidden');
        } else {
            ui.femaleRow.classList.add('hidden');
            ui.femaleLowerRow.classList.add('hidden');
            ui.printFemCont.style.display = 'none';
            ui.printFemaleLowerContainer.classList.add('hidden');
        }
    }

    if (fasciaData) {
        ui.fasciaRow.classList.remove('hidden');
        ui.fasciaResultLabel.textContent = fasciaData.style === 'c_section' ? 'Fascia Flat (C-Sec)' : 'Fascia Flat (Std)';
        ui.fasciaOut.innerText = roundHalfMm(fasciaData.flatLen) + " mm";
        ui.printFasciaCont.style.display = 'inline';
        ui.printFascia.innerText = roundHalfMm(fasciaData.flatLen) + " mm";

        if (fasciaData.female) {
            ui.femaleFasciaRow.classList.remove('hidden');
            ui.femaleFasciaOut.innerText = roundHalfMm(fasciaData.female.flatLen) + " mm";
            ui.printFemaleFasciaCont.style.display = 'inline';
            ui.printFemaleFascia.innerText = roundHalfMm(fasciaData.female.flatLen) + " mm";
        } else {
            ui.femaleFasciaRow.classList.add('hidden');
            ui.printFemaleFasciaCont.style.display = 'none';
        }
    } else {
        ui.fasciaRow.classList.add('hidden');
        ui.printFasciaCont.style.display = 'none';
        ui.femaleFasciaRow.classList.add('hidden');
        ui.printFemaleFasciaCont.style.display = 'none';
    }

    if (selectedBend) {
        if (!hasFemale && (selectedBend.part === 'female' || selectedBend.part === 'female_upper' || selectedBend.part === 'female_lower')) selectedBend = null;
        if (!fasciaData && (selectedBend?.part === 'fascia' || selectedBend?.part === 'female_fascia')) selectedBend = null;
        if (fasciaData && !fasciaData.female && selectedBend?.part === 'female_fascia') selectedBend = null;
    }

    renderNestingResults(finalNesting);

    const styleNames = {
        '3sided': '3-Sided',
        '2sided': '2-Sided',
        '3sided_evo': '3-Sided Evo',
        '2sided_evo': '2-Sided Evo'
    };
    const splitSuffix = isSplitSection ? ' [2-Pc]' : '';
    const fasciaSuffix = fasciaData ? ` + ${fasciaData.style === 'c_section' ? 'C-Fascia' : 'Std Fascia'}` : '';
    ui.printSpecStyle.textContent = `${styleNames[hoodStyle]} (${epTop.toFixed(0)}×${epVert.toFixed(0)})${splitSuffix}${fasciaSuffix}`;
    ui.printSpecWidth.textContent = `${totalWidth.toFixed(0)} mm (${splitSummaryText})`;
    ui.printSpecMat.textContent = `${t} mm Galv`;
    ui.printSpecRad.textContent = `${radiusVal.toFixed(1)} mm`;
    updateDrawingRef();

    const splitRaise = isSplitSection ? 14 : 0;
    if (autoScaleProfile) {
        const pW = ctxP.canvas.width;
        const pH = ctxP.canvas.height;
        const botWorldY = isTwoSidedAny ? (t + epVert + t) : (epVert + 2 * t + (hasFemale ? fOffset : 0));
        const setbackWorldY = Math.max(epVert + 65, botWorldY + lipVal + 24);

        const minX = 0;
        let hoodRightX = epTop + t + (hasFemale ? fOffset : 0) + (featureType === 'inverted' && !isTwoSidedAny ? fOffset : 0);
        if (isTwoSidedAny && featureType !== 'none') {
            hoodRightX = Math.max(hoodRightX, epTop + t + maleExt.feature + (hasFemale ? fOffset : 0));
        }

        let maxX = hoodRightX;
        let minY = (isTwoSidedAny
            ? -10
            : (featureType === 'upstand' ? -maleExt.feature : (hasFemale ? -fOffset : 0))) - splitRaise;
        let maxY = Math.max(botWorldY + lipVal, setbackWorldY);

        if (fasciaData) {
            const gapToFascia = isEvoAny ? 140 : 115;
            const fasciaX = hoodRightX + gapToFascia;
            const fasciaTopY = t;
            const fasciaOuterBotY = fasciaTopY + fasciaData.height + (fasciaData.style === 'c_section' ? 2 * t : t) + (fasciaData.female ? fOffset : 0);

            maxX = Math.max(maxX, fasciaX + fasciaData.returnLen + t);
            minY = Math.min(minY, fasciaTopY - (fasciaData.female ? fOffset : 0) - 18);
            maxY = Math.max(maxY, fasciaOuterBotY);
        }

        const worldW = Math.max(50, maxX - minX);
        const worldH = Math.max(50, maxY - minY);

        const padLeft = Math.max(pW * 0.10, (!isTwoSidedAny && featureType !== 'none') ? 120 : pW * 0.10);
        const padRight = pW * 0.10;
        const padTop = pH * 0.10;
        const padBottom = pH * 0.10;

        const innerW = pW - padLeft - padRight;
        const innerH = pH - padTop - padBottom;

        profileState.scale = Math.min(innerW / worldW, innerH / worldH);
        profileState.panX = padLeft + (innerW - (worldW * profileState.scale)) / 2 - (minX * profileState.scale);
        profileState.panY = padTop + (innerH - (worldH * profileState.scale)) / 2 - (minY * profileState.scale);
    }

    if (autoScaleFlat) {
        const barW = 360;
        const fW = ctxF.canvas.width;
        const fH = ctxF.canvas.height;
        const colPx = 26;
        const leftLabelPad = 88;

        let totalWorldH = 0;
        let fixedPyH = 45 + 50;
        let maxRowFixedPxW = 0;
        let maxStripsInRow = hasFemale ? 2 : 1;

        if (isSplitSection) {
            const r1H = Math.max(maleUpperFlat, hasFemale ? femUpperFlat : 0, 80);
            const r2H = Math.max(maleLowerFlat, hasFemale ? femLowerFlat : 0, 120);
            const r3H = fasciaData ? Math.max(fasciaData.flatLen, fasciaData.female ? fasciaData.female.flatLen : 0) : 0;
            totalWorldH = r1H + r2H + r3H;
            fixedPyH = fasciaData ? (45 + 95 + 95 + 50) : (45 + 95 + 50);

            const uFolds = upperMaleAngles.length;
            const lFolds = lowerMaleAngles.length;
            const r1W = leftLabelPad + ((uFolds + 2) * colPx) + (hasFemale ? (95 + ((uFolds + 2) * colPx)) : 0) + 25;
            const r2W = leftLabelPad + ((lFolds + 2) * colPx) + (hasFemale ? (95 + ((lFolds + 2) * colPx)) : 0) + 25;
            maxRowFixedPxW = Math.max(r1W, r2W);
        } else {
            const row1MaxL = Math.max(maleFlat, hasFemale ? femaleFlat : 0, 150);
            const row2MaxL = fasciaData ? Math.max(fasciaData.flatLen, fasciaData.female ? fasciaData.female.flatLen : 0) : 0;
            totalWorldH = row1MaxL + row2MaxL;
            fixedPyH = fasciaData ? (45 + 105 + 50) : (45 + 50);

            const mFolds = bendAngles.length;
            maxRowFixedPxW = leftLabelPad + ((mFolds + 2) * colPx) + (hasFemale ? (95 + ((mFolds + 2) * colPx)) : 0) + 25;
        }

        if (fasciaData) {
            const fFolds = fasciaData.bendAngles.length;
            const rFW = leftLabelPad + ((fFolds + 2) * colPx) + (fasciaData.female ? (95 + ((fFolds + 2) * colPx)) : 0) + 25;
            maxRowFixedPxW = Math.max(maxRowFixedPxW, rFW);
        }

        const fSY = (fH - fixedPyH) / Math.max(150, totalWorldH);
        const fSX = Math.max(120, fW - maxRowFixedPxW) / (maxStripsInRow * barW);

        flatState.scale = Math.max(0.12, Math.min(fSX, fSY));
        flatState.panX = leftLabelPad;
        flatState.panY = 45;
    }

    lastFrameState = {
        maleExt, femExt, featureType, t, hasFemale, hoodStyle, gap,
        epTop, epVert, maleInt, setbackVal,
        maleSegs, femaleSegs, maleFlat, femaleFlat, bendDirs, bendAngles, radiusVal,
        upperMaleSegs, upperMaleDirs, upperMaleAngles, maleUpperFlat,
        lowerMaleSegs, lowerMaleDirs, lowerMaleAngles, maleLowerFlat,
        upperFemSegs, femUpperFlat, lowerFemSegs, femLowerFlat,
        isSplitSection, fasciaData, widthPlan, totalWidth
    };

    drawProfile(maleExt, femExt, featureType, t, radiusVal, hasFemale, hoodStyle, gap, epTop, epVert, maleInt, setbackVal, fasciaData, isSplitSection);
    drawPlanView(widthPlan, totalWidth, epTop);
    drawFlat(lastFrameState);
}

// --- Immediate Init ---
function initApp() {
    ui.unrestrictPowderCheck.checked = !!DEFAULT_UNRESTRICT_POWDER;
    syncHoodStyleUI();
    syncFasciaUI();
    updateDrawingRef();
    update();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}