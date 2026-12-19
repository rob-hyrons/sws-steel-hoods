// --- 2D Guillotine Sheet Nesting, Optimal Solver & Cutting Pattern SVG ---

function packPartsOnSheet(parts, sheet) {
    if (parts.length === 0) return [];
    if (parts.length === 1) {
        const p = parts[0];
        if (p.w <= sheet.len && p.h <= sheet.wid) {
            return [{ label: p.label, origW: p.w, origH: p.h, x: 0, y: 0, w: p.w, h: p.h, rotated: false }];
        }
        if (p.h <= sheet.len && p.w <= sheet.wid) {
            return [{ label: p.label, origW: p.w, origH: p.h, x: 0, y: 0, w: p.h, h: p.w, rotated: true }];
        }
        return null;
    }

    const sheetArea = sheet.len * sheet.wid;
    let totalArea = 0;
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!((p.w <= sheet.len && p.h <= sheet.wid) || (p.h <= sheet.len && p.w <= sheet.wid))) {
            return null;
        }
        totalArea += p.w * p.h;
    }
    if (totalArea > sheetArea + 1e-6) return null;

    const tryOrder = (ordered) => {
        const freeRects = [{ x: 0, y: 0, w: sheet.len, h: sheet.wid }];
        const placements = [];
        for (const p of ordered) {
            let bestIdx = -1;
            let bestOrient = null;
            let bestScore = Infinity;

            const orients = [
                { pw: p.w, ph: p.h, rotated: false },
                { pw: p.h, ph: p.w, rotated: true }
            ];
            for (let i = 0; i < freeRects.length; i++) {
                const r = freeRects[i];
                for (const o of orients) {
                    if (o.pw <= r.w + 1e-6 && o.ph <= r.h + 1e-6) {
                        const leftoverArea = (r.w * r.h) - (o.pw * o.ph);
                        if (leftoverArea < bestScore) {
                            bestScore = leftoverArea;
                            bestIdx = i;
                            bestOrient = o;
                        }
                    }
                }
            }

            if (bestIdx === -1) return null;

            const r = freeRects.splice(bestIdx, 1)[0];
            placements.push({
                label: p.label,
                origW: p.w,
                origH: p.h,
                x: r.x,
                y: r.y,
                w: bestOrient.pw,
                h: bestOrient.ph,
                rotated: bestOrient.rotated
            });

            const remRightW = r.w - bestOrient.pw;
            const remBotH = r.h - bestOrient.ph;

            if (remRightW * r.h >= remBotH * r.w) {
                if (remRightW > 0.1) freeRects.push({ x: r.x + bestOrient.pw, y: r.y, w: remRightW, h: r.h });
                if (remBotH > 0.1) freeRects.push({ x: r.x, y: r.y + bestOrient.ph, w: bestOrient.pw, h: remBotH });
            } else {
                if (remBotH > 0.1) freeRects.push({ x: r.x, y: r.y + bestOrient.ph, w: r.w, h: remBotH });
                if (remRightW > 0.1) freeRects.push({ x: r.x + bestOrient.pw, y: r.y, w: remRightW, h: bestOrient.ph });
            }
        }
        return placements;
    };

    const byMaxSide = [...parts].sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));
    let res = tryOrder(byMaxSide);
    if (res) return res;
    const byArea = [...parts].sort((a, b) => (b.w * b.h) - (a.w * a.h));
    res = tryOrder(byArea);
    if (res) return res;
    const byHeight = [...parts].sort((a, b) => b.h - a.h);
    return tryOrder(byHeight);
}

function canPackPartsOnSheet(parts, sheet) {
    return packPartsOnSheet(parts, sheet) !== null;
}

function packPartsFastHeuristic(partsList, availableSheets) {
    const singleSheet = availableSheets.find(s => canPackPartsOnSheet(partsList, s));
    if (singleSheet) {
        const placements = packPartsOnSheet(partsList, singleSheet) || [];
        return {
            groups: [{
                sheet: singleSheet,
                qty: 1,
                partBundles: [partsList.map(p => `${p.label} (${p.w.toFixed(0)}×${p.h.toFixed(0)})`).join(' + ')]
            }],
            instances: [{ sheet: singleSheet, parts: partsList, placements }],
            totalCost: singleSheet.cost,
            totalSheets: 1,
            warnings: []
        };
    }

    const oversized = partsList.filter(p => !availableSheets.some(s => canPackPartsOnSheet([p], s)));
    if (oversized.length > 0) {
        return {
            groups: [],
            instances: [],
            totalCost: 0,
            totalSheets: 0,
            warnings: oversized.map(p => `${p.label} (${p.w.toFixed(0)} × ${p.h.toFixed(1)} mm) exceeds selected ${availableSheets[0].t} mm sheet dimensions.`)
        };
    }

    const orderings = [
        [...partsList].sort((a, b) => (b.w * b.h) - (a.w * a.h)),
        [...partsList].sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h)),
        [...partsList].sort((a, b) => b.w - a.w || b.h - a.h),
        [...partsList].sort((a, b) => b.h - a.h || b.w - a.w)
    ];

    let bestBins = null;
    let bestCost = Infinity;

    for (const ordered of orderings) {
        const bins = [];
        for (const p of ordered) {
            let bestBinIdx = -1;
            let bestUpgradeSheet = null;
            let bestDeltaCost = Infinity;
            let bestSlack = Infinity;

            for (let i = 0; i < bins.length; i++) {
                const candParts = [...bins[i].parts, p];
                const sheet = availableSheets.find(s => canPackPartsOnSheet(candParts, s));
                if (sheet) {
                    const delta = sheet.cost - bins[i].sheet.cost;
                    const usedArea = candParts.reduce((acc, cp) => acc + cp.w * cp.h, 0);
                    const slack = (sheet.len * sheet.wid) - usedArea;
                    if (delta < bestDeltaCost - 1e-6 || (Math.abs(delta - bestDeltaCost) <= 1e-6 && slack < bestSlack)) {
                        bestDeltaCost = delta;
                        bestSlack = slack;
                        bestBinIdx = i;
                        bestUpgradeSheet = sheet;
                    }
                }
            }

            if (bestBinIdx !== -1) {
                bins[bestBinIdx].parts.push(p);
                bins[bestBinIdx].sheet = bestUpgradeSheet;
            } else {
                const newSheet = availableSheets.find(s => canPackPartsOnSheet([p], s));
                bins.push({ sheet: newSheet, parts: [p] });
            }
        }

        const cost = bins.reduce((sum, b) => sum + b.sheet.cost, 0);
        if (!bestBins || bins.length < bestBins.length || (bins.length === bestBins.length && cost < bestCost - 1e-6)) {
            bestBins = bins;
            bestCost = cost;
        }
    }

    const instances = bestBins.map(b => ({
        sheet: b.sheet,
        parts: b.parts,
        placements: packPartsOnSheet(b.parts, b.sheet) || []
    }));

    const groupMap = new Map();
    instances.forEach(b => {
        const code = b.sheet.code;
        if (!groupMap.has(code)) {
            groupMap.set(code, { sheet: b.sheet, qty: 0, partBundles: [] });
        }
        const g = groupMap.get(code);
        g.qty += 1;
        g.partBundles.push(b.parts.map(p => `${p.label} (${p.w.toFixed(0)}×${p.h.toFixed(0)})`).join(' + '));
    });

    return {
        groups: Array.from(groupMap.values()),
        instances,
        totalCost: bestCost,
        totalSheets: instances.length,
        warnings: []
    };
}

function computeOptimalSheetNesting(partsList, t) {
    const N = partsList.length;
    if (N === 0) return { groups: [], instances: [], totalCost: 0, totalSheets: 0, warnings: [] };

    const availableSheets = SHEET_STOCK
        .filter(s => s.enabled !== false && Math.abs(s.t - t) < 0.05)
        .sort((a, b) => (a.cost - b.cost) || ((a.len * a.wid) - (b.len * b.wid)));

    if (availableSheets.length === 0) {
        return { groups: [], instances: [], totalCost: 0, totalSheets: 0, warnings: [`No ${t} mm sheets are currently ticked in Settings.`] };
    }

    if (N > 10) {
        return packPartsFastHeuristic(partsList, availableSheets);
    }

    const totalMasks = 1 << N;
    const bestSingle = new Array(totalMasks).fill(null);

    for (let mask = 1; mask < totalMasks; mask++) {
        const subParts = [];
        for (let i = 0; i < N; i++) {
            if (mask & (1 << i)) subParts.push(partsList[i]);
        }

        const chosen = availableSheets.find(s => canPackPartsOnSheet(subParts, s));
        if (chosen) {
            bestSingle[mask] = { sheet: chosen, parts: subParts };
        }
    }

    const dpSheets = new Array(totalMasks).fill(Infinity);
    const dpCost = new Array(totalMasks).fill(Infinity);
    const dpChoice = new Array(totalMasks).fill(null);
    dpSheets[0] = 0;
    dpCost[0] = 0;

    for (let mask = 1; mask < totalMasks; mask++) {
        if (bestSingle[mask]) {
            dpSheets[mask] = 1;
            dpCost[mask] = bestSingle[mask].sheet.cost;
            dpChoice[mask] = { sub: mask, entry: bestSingle[mask] };
            continue;
        }
        for (let sub = mask; sub > 0; sub = (sub - 1) & mask) {
            if (!bestSingle[sub]) continue;
            const rem = mask ^ sub;
            if (!isFinite(dpSheets[rem])) continue;

            const candSheets = dpSheets[rem] + 1;
            const candCost = dpCost[rem] + bestSingle[sub].sheet.cost;

            const fewerSheets = candSheets < dpSheets[mask];
            const sameSheetsCheaper = (candSheets === dpSheets[mask]) && (candCost < dpCost[mask] - 1e-6);

            if (fewerSheets || sameSheetsCheaper) {
                dpSheets[mask] = candSheets;
                dpCost[mask] = candCost;
                dpChoice[mask] = { sub, entry: bestSingle[sub] };
            }
        }
    }

    const fullMask = totalMasks - 1;
    if (!isFinite(dpCost[fullMask])) {
        const warnings = partsList
            .filter((_, idx) => !bestSingle[1 << idx])
            .map(p => `${p.label} (${p.w.toFixed(0)} × ${p.h.toFixed(1)} mm) exceeds selected ${t} mm sheet dimensions.`);
        return { groups: [], instances: [], totalCost: 0, totalSheets: 0, warnings };
    }

    const sheetInstances = [];
    let cur = fullMask;
    while (cur > 0) {
        const c = dpChoice[cur];
        const placements = packPartsOnSheet(c.entry.parts, c.entry.sheet) || [];
        sheetInstances.push({
            sheet: c.entry.sheet,
            parts: c.entry.parts,
            placements
        });
        cur ^= c.sub;
    }

    const groupMap = new Map();
    sheetInstances.forEach(inst => {
        const code = inst.sheet.code;
        if (!groupMap.has(code)) {
            groupMap.set(code, {
                sheet: inst.sheet,
                qty: 0,
                partBundles: []
            });
        }
        const g = groupMap.get(code);
        g.qty += 1;
        g.partBundles.push(inst.parts.map(p => `${p.label} (${p.w.toFixed(0)}×${p.h.toFixed(0)})`).join(' + '));
    });

    return {
        groups: Array.from(groupMap.values()),
        instances: sheetInstances,
        totalCost: dpCost[fullMask],
        totalSheets: sheetInstances.length,
        warnings: []
    };
}

// --- Dynamic Width Splitting (Prioritizes fewest width pieces FIRST, then fewest sheets, then cost) ---
function getMaxWidthForHeight(sheet, reqH) {
    return Math.max(reqH <= sheet.wid ? sheet.len : 0, reqH <= sheet.len ? sheet.wid : 0);
}

function buildAlternatingChain(totalW, k, totalFemW) {
    const OV = CONSTANTS.overlap;
    const numFem = k - 1;
    let totalMaleW = totalW + 2 * numFem * OV - totalFemW;
    let femTotal = totalFemW;

    if (k === 2 && (totalMaleW % 2 !== 0) && femTotal + 1 <= numFem * 10000) {
        femTotal += 1;
        totalMaleW -= 1;
    }

    const maleWidths = [];
    let remM = totalMaleW;
    for (let i = 0; i < k; i++) {
        const w = (i === k - 1) ? remM : Math.floor(remM / (k - i));
        maleWidths.push(w);
        remM -= w;
    }

    const femWidths = [];
    let remF = femTotal;
    for (let i = 0; i < numFem; i++) {
        const w = (i === numFem - 1) ? remF : Math.floor(remF / (numFem - i));
        femWidths.push(w);
        remF -= w;
    }

    const pieces = [];
    let cursor = 0;
    for (let i = 0; i < k; i++) {
        const mw = maleWidths[i];
        pieces.push({
            type: 'male',
            width: mw,
            xStart: cursor,
            xEnd: cursor + mw,
            label: k > 1 ? `Male ${i + 1}` : 'Male'
        });
        cursor += mw;
        if (i < numFem) {
            const fw = femWidths[i];
            const fStart = cursor - OV;
            pieces.push({
                type: 'female',
                width: fw,
                xStart: fStart,
                xEnd: fStart + fw,
                label: numFem > 1 ? `Female ${i + 1}` : 'Female'
            });
            cursor = fStart + fw - OV;
        }
    }
    return pieces;
}

function optimizeWidthPlansForSection(totalWidth, t, maleHeights, femHeights, fasciaData, forceFemale) {
    const OV = CONSTANTS.overlap;
    const MIN_F = CONSTANTS.minFemaleWidth;
    const activeSheets = SHEET_STOCK.filter(s => s.enabled !== false && Math.abs(s.t - t) < 0.05);

    const reqMaleH = Math.max(...maleHeights, fasciaData ? fasciaData.flatLen : 0);
    const reqFemH = Math.max(...femHeights, (fasciaData && fasciaData.female) ? fasciaData.female.flatLen : 0);

    const maleCapsSet = new Set();
    const femCapsSet = new Set();
    activeSheets.forEach(s => {
        const mc = getMaxWidthForHeight(s, reqMaleH);
        if (mc > 0) maleCapsSet.add(mc);
        const fc = getMaxWidthForHeight(s, reqFemH);
        if (fc > 0) femCapsSet.add(fc);
    });

    const maleCaps = Array.from(maleCapsSet).sort((a, b) => a - b);
    const femCaps = Array.from(femCapsSet).sort((a, b) => a - b);
    const maxMaleCap = maleCaps.length ? maleCaps[maleCaps.length - 1] : 0;
    const maxFemCap = femCaps.length ? femCaps[femCaps.length - 1] : 0;

    const candidatePlans = [];
    const seenKeys = new Set();
    const addPlan = (pieces) => {
        if (!pieces || pieces.length === 0) return;
        if (pieces.some(p => p.width < 1)) return;
        const key = pieces.map(p => `${p.type}:${p.width}`).join('|');
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        candidatePlans.push(pieces);
    };

    if (!forceFemale && totalWidth <= maxMaleCap) {
        addPlan([{ type: 'male', width: totalWidth, xStart: 0, xEnd: totalWidth, label: 'Male' }]);
    }

    if (totalWidth < 1750 && forceFemale && totalWidth <= maxMaleCap && totalWidth <= maxFemCap) {
        addPlan([
            { type: 'male', width: totalWidth, xStart: 0, xEnd: totalWidth, label: 'Male' },
            { type: 'female', width: totalWidth, xStart: 0, xEnd: totalWidth, label: 'Female' }
        ]);
    } else if (totalWidth >= 1750 && maxMaleCap > 0 && maxFemCap > 0) {
        maleCaps.forEach(mCap => {
            const maleW = Math.min(mCap, totalWidth - MIN_F + OV);
            const femW = totalWidth - maleW + OV;
            if (maleW >= 500 && maleW <= maxMaleCap && femW >= MIN_F && femW <= maxFemCap) {
                addPlan([
                    { type: 'male', width: maleW, xStart: 0, xEnd: maleW, label: 'Male' },
                    { type: 'female', width: femW, xStart: maleW - OV, xEnd: totalWidth, label: 'Female' }
                ]);
            }
        });
        femCaps.forEach(fCap => {
            if (fCap < MIN_F) return;
            const femW = Math.min(fCap, totalWidth - 500 + OV);
            const maleW = totalWidth - femW + OV;
            if (maleW >= 500 && maleW <= maxMaleCap && femW >= MIN_F && femW <= maxFemCap) {
                addPlan([
                    { type: 'male', width: maleW, xStart: 0, xEnd: maleW, label: 'Male' },
                    { type: 'female', width: femW, xStart: maleW - OV, xEnd: totalWidth, label: 'Female' }
                ]);
            }
        });
    }

    if (maxMaleCap > 0 && maxFemCap >= MIN_F) {
        const maxK = Math.min(6, Math.ceil(totalWidth / 1000) + 1);
        for (let k = 2; k <= maxK; k++) {
            const numFem = k - 1;
            const maxReach = k * maxMaleCap + numFem * maxFemCap - 2 * numFem * OV;
            const minReach = k * 500 + numFem * MIN_F - 2 * numFem * OV;
            if (totalWidth > maxReach || totalWidth < minReach) continue;

            const sumAll = totalWidth + 2 * numFem * OV;

            maleCaps.forEach(mCap => {
                const totalFemW = Math.max(numFem * MIN_F, sumAll - k * mCap);
                const pieces = buildAlternatingChain(totalWidth, k, totalFemW);
                const valid = pieces.every(p => p.type === 'male'
                    ? (p.width >= 500 && p.width <= maxMaleCap)
                    : (p.width >= MIN_F && p.width <= maxFemCap));
                if (valid) addPlan(pieces);
            });

            femCaps.forEach(fCap => {
                if (fCap < MIN_F) return;
                const totalFemW = Math.min(numFem * fCap, sumAll - k * 500);
                if (totalFemW < numFem * MIN_F) return;
                const pieces = buildAlternatingChain(totalWidth, k, totalFemW);
                const valid = pieces.every(p => p.type === 'male'
                    ? (p.width >= 500 && p.width <= maxMaleCap)
                    : (p.width >= MIN_F && p.width <= maxFemCap));
                if (valid) addPlan(pieces);
            });
        }
    }

    candidatePlans.sort((a, b) => a.length - b.length);
    let bestResult = null;
    let currentPieceCount = null;

    for (const pieces of candidatePlans) {
        if (bestResult && pieces.length > currentPieceCount) break;
        currentPieceCount = pieces.length;

        const parts = [];
        pieces.forEach(p => {
            const hList = p.type === 'male' ? maleHeights : femHeights;
            hList.forEach((hVal, idx) => {
                const suffix = hList.length === 2 ? (idx === 0 ? ' Upper' : ' Lower') : '';
                parts.push({ label: `${p.label}${suffix} Hood`, w: p.width, h: hVal });
            });
        });
        if (fasciaData) {
            pieces.forEach(p => {
                const h = (p.type === 'female' && fasciaData.female) ? fasciaData.female.flatLen : fasciaData.flatLen;
                parts.push({ label: `${p.label} Fascia`, w: p.width, h });
            });
        }

        const nesting = computeOptimalSheetNesting(parts, t);
        if (nesting.groups.length === 0) continue;

        const score = {
            numPieces: pieces.length,
            totalSheets: nesting.totalSheets,
            cost: nesting.totalCost
        };

        if (
            !bestResult ||
            score.totalSheets < bestResult.score.totalSheets ||
            (score.totalSheets === bestResult.score.totalSheets && (score.cost - bestResult.score.cost) < -0.005)
        ) {
            bestResult = { pieces, nesting, score };
        }
    }

    return { bestResult, maxMaleCap, maxFemCap };
}

// --- Cutting Pattern SVG Renderer ---
function getPieceColors(label) {
    const l = String(label || '').toLowerCase();
    if (l.includes('female') && l.includes('fascia')) {
        return { fill: 'rgba(147, 51, 234, 0.16)', stroke: '#9333ea', text: '#6b21a8' };
    }
    if (l.includes('fascia')) {
        return { fill: 'rgba(234, 88, 12, 0.16)', stroke: '#ea580c', text: '#9a3412' };
    }
    if (l.includes('female') && l.includes('lower')) {
        return { fill: 'rgba(190, 18, 60, 0.16)', stroke: '#be123c', text: '#881337' };
    }
    if (l.includes('lower')) {
        return { fill: 'rgba(8, 145, 178, 0.16)', stroke: '#0891b2', text: '#155e75' };
    }
    if (l.includes('female')) {
        return { fill: 'rgba(220, 38, 38, 0.16)', stroke: '#dc2626', text: '#991b1b' };
    }
    return { fill: 'rgba(37, 99, 235, 0.16)', stroke: '#2563eb', text: '#1e40af' };
}

function buildCuttingPatternSVG(nesting) {
    const instances = (nesting && nesting.instances) || [];
    if (!instances.length) {
        return '<div class="text-xs text-red-600 font-semibold py-2">No cutting pattern available (part exceeds available sheet dimensions).</div>';
    }

    const svgW = 860;
    const padL = 56;
    const padR = 24;
    const sheetGapY = 58;
    const headerH = 38;
    const footerPad = 24;

    const blocks = [];
    let curY = 12;

    instances.forEach((inst, idx) => {
        const s = inst.sheet;
        const placements = inst.placements && inst.placements.length
            ? inst.placements
            : (packPartsOnSheet(inst.parts, s) || []);
        const scale = Math.min((svgW - padL - padR) / s.len, 270 / s.wid);
        const drawW = s.len * scale;
        const drawH = s.wid * scale;
        const sheetX = padL + ((svgW - padL - padR) - drawW) / 2;
        const sheetY = curY + headerH;

        const sheetArea = s.len * s.wid;
        const usedArea = placements.reduce((sum, p) => sum + (p.w * p.h), 0);
        const utilPct = sheetArea > 0 ? ((usedArea / sheetArea) * 100).toFixed(1) : '0.0';

        const partsSvg = placements.map(p => {
            const px = sheetX + p.x * scale;
            const py = sheetY + p.y * scale;
            const pw = p.w * scale;
            const ph = p.h * scale;
            const col = getPieceColors(p.label);
            const dimStr = `${p.origW.toFixed(0)} × ${p.origH.toFixed(1)} mm${p.rotated ? ' ↻90°' : ''}`;
            const cx = px + pw / 2;
            const cy = py + ph / 2;
            const fSz = Math.min(11.5, Math.max(8, Math.min(ph * 0.34, pw * 0.085)));

            const textSvg = ph >= 36
                ? `<text x="${cx.toFixed(1)}" y="${(cy - 5).toFixed(1)}" text-anchor="middle" font-size="${fSz.toFixed(1)}" font-weight="700" font-family="sans-serif" fill="${col.text}">${escapeHtml(p.label)}</text>
                   <text x="${cx.toFixed(1)}" y="${(cy + fSz + 1).toFixed(1)}" text-anchor="middle" font-size="${Math.max(8, fSz - 1).toFixed(1)}" font-weight="600" font-family="monospace" fill="${col.text}">${escapeHtml(dimStr)}</text>`
                : `<text x="${cx.toFixed(1)}" y="${(cy + 3).toFixed(1)}" text-anchor="middle" font-size="${fSz.toFixed(1)}" font-weight="700" font-family="sans-serif" fill="${col.text}">${escapeHtml(p.label)} (${escapeHtml(dimStr)})</text>`;

            return `
                <rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="${col.fill}" stroke="${col.stroke}" stroke-width="1.8" />
                ${textSvg}
            `;
        }).join('');

        blocks.push(`
            <g>
                <text x="${sheetX.toFixed(1)}" y="${(curY + 14).toFixed(1)}" font-size="12" font-weight="700" font-family="sans-serif" fill="#0f172a">
                    Sheet ${idx + 1} of ${instances.length}: ${escapeHtml(s.code)} — ${escapeHtml(s.desc)} (£${s.cost.toFixed(2)} • ${utilPct}% used)
                </text>
                <text x="${(sheetX + drawW / 2).toFixed(1)}" y="${(sheetY - 7).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569" font-family="monospace">
                    ${s.len} mm
                </text>
                <text x="${(sheetX - 10).toFixed(1)}" y="${(sheetY + drawH / 2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569" font-family="monospace" transform="rotate(-90 ${(sheetX - 10).toFixed(1)} ${(sheetY + drawH / 2).toFixed(1)})">
                    ${s.wid} mm
                </text>
                <rect x="${sheetX.toFixed(1)}" y="${sheetY.toFixed(1)}" width="${drawW.toFixed(1)}" height="${drawH.toFixed(1)}" fill="url(#offcutHatch)" stroke="#334155" stroke-width="2" />
                ${partsSvg}
            </g>
        `);

        curY = sheetY + drawH + sheetGapY;
    });

    const totalH = Math.max(180, curY - sheetGapY + footerPad);

    return `
        <svg id="hoodCuttingPatternSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${totalH.toFixed(0)}" width="100%" style="background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;">
            <defs>
                <pattern id="offcutHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="10" height="10" fill="#f8fafc" />
                    <line x1="0" y1="0" x2="0" y2="10" stroke="#e2e8f0" stroke-width="2" />
                </pattern>
            </defs>
            ${blocks.join('')}
        </svg>
    `;
}