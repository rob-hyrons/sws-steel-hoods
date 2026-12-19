// --- Canvas Setup, Pan/Zoom, Interactive Hitboxes & 2D Drawings ---

const profileCanvas = document.getElementById('profileCanvas');
const planCanvas = document.getElementById('planCanvas');
const flatCanvas = document.getElementById('flatCanvas');
const ctxP = profileCanvas.getContext('2d');
const ctxPlan = planCanvas.getContext('2d');
const ctxF = flatCanvas.getContext('2d');
const inlineEditorEl = document.getElementById('inlineDimEditor');

let activeEditHit = null;

// --- Canvas Coordinate Helpers ---
function getCanvasCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
    };
}

function toProfileScreen(x, y) {
    return {
        x: (x * profileState.scale) + profileState.panX,
        y: (y * profileState.scale) + profileState.panY
    };
}

function toFlatScreen(x, y) {
    return {
        x: (x * flatState.scale) + flatState.panX,
        y: (y * flatState.scale) + flatState.panY
    };
}

// --- Middle-Mouse Pan & Scroll-Wheel Zoom ---
function attachPanZoom(canvas, getState, setAutoScaleFalse, redrawFn) {
    let isPanning = false;
    let panStartClientX = 0;
    let panStartClientY = 0;
    let startPanX = 0;
    let startPanY = 0;

    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 1) {
            e.preventDefault();
            closeInlineEditor(false);
            const state = getState();
            isPanning = true;
            panStartClientX = e.clientX;
            panStartClientY = e.clientY;
            startPanX = state.panX;
            startPanY = state.panY;
            canvas.style.cursor = 'grabbing';
        }
    });

    canvas.addEventListener('auxclick', (e) => {
        if (e.button === 1) e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isPanning) return;
        const rect = canvas.getBoundingClientRect();
        const dx = (e.clientX - panStartClientX) * (canvas.width / rect.width);
        const dy = (e.clientY - panStartClientY) * (canvas.height / rect.height);
        const state = getState();
        state.panX = startPanX + dx;
        state.panY = startPanY + dy;
        setAutoScaleFalse();
        redrawFn();
    });

    window.addEventListener('mouseup', (e) => {
        if (isPanning && e.button === 1) {
            isPanning = false;
            canvas.style.cursor = 'default';
        }
    });

    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        closeInlineEditor(false);
        const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
        const state = getState();
        const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        const newScale = Math.max(0.1, Math.min(10, state.scale * zoomFactor));
        const worldX = (pt.x - state.panX) / state.scale;
        const worldY = (pt.y - state.panY) / state.scale;

        state.scale = newScale;
        state.panX = pt.x - worldX * newScale;
        state.panY = pt.y - worldY * newScale;
        setAutoScaleFalse();
        redrawFn();
    }, { passive: false });

    return () => isPanning;
}

const isProfilePanning = attachPanZoom(
    profileCanvas,
    () => profileState,
    () => { autoScaleProfile = false; },
    () => { if (lastFrameState) redrawProfileOnly(); }
);

attachPanZoom(
    flatCanvas,
    () => flatState,
    () => { autoScaleFlat = false; },
    () => { if (lastFrameState) redrawFlatOnly(); }
);

function zoomAroundCenter(canvas, state, factor) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const newScale = Math.max(0.1, Math.min(10, state.scale * factor));
    const wx = (cx - state.panX) / state.scale;
    const wy = (cy - state.panY) / state.scale;
    state.scale = newScale;
    state.panX = cx - wx * newScale;
    state.panY = cy - wy * newScale;
}

function changeProfileZoom(factor) {
    zoomAroundCenter(profileCanvas, profileState, factor);
    autoScaleProfile = false;
    redrawProfileOnly();
}

function changeFlatZoom(factor) {
    zoomAroundCenter(flatCanvas, flatState, factor);
    autoScaleFlat = false;
    redrawFlatOnly();
}

function resetProfileView() {
    autoScaleProfile = true;
    update();
}

function resetFlatView() {
    autoScaleFlat = true;
    update();
}

function redrawProfileOnly() {
    if (!lastFrameState) return;
    const s = lastFrameState;
    drawProfile(
        s.maleExt, s.femExt, s.featureType, s.t, s.radiusVal, s.hasFemale,
        s.hoodStyle, s.gap, s.epTop, s.epVert, s.maleInt, s.setbackVal,
        s.fasciaData, s.isSplitSection
    );
}

function redrawFlatOnly() {
    if (!lastFrameState) return;
    drawFlat(lastFrameState);
}

// --- Interactive Canvas Hitboxes (Dimensions & Bend Badges) ---
function findDimHitbox(cx, cy) {
    for (let i = profileDimHitboxes.length - 1; i >= 0; i--) {
        const b = profileDimHitboxes[i];
        if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
            return b;
        }
    }
    return null;
}

function findBadgeHitbox(cx, cy) {
    for (let i = profileBadgeHitboxes.length - 1; i >= 0; i--) {
        const b = profileBadgeHitboxes[i];
        const dx = cx - b.cx;
        const dy = cy - b.cy;
        if ((dx * dx + dy * dy) <= (b.r * b.r)) {
            return b;
        }
    }
    return null;
}

profileCanvas.addEventListener('mousemove', (e) => {
    if (isProfilePanning()) return;
    const pt = getCanvasCoords(profileCanvas, e.clientX, e.clientY);
    const badgeHit = findBadgeHitbox(pt.x, pt.y);
    const dimHit = badgeHit ? null : findDimHitbox(pt.x, pt.y);

    const newBadge = badgeHit ? { part: badgeHit.part, index: badgeHit.index } : null;
    const newDimKey = dimHit ? dimHit.key : null;

    const badgeChanged = (newBadge?.part !== hoveredBadge?.part) || (newBadge?.index !== hoveredBadge?.index);
    const dimChanged = newDimKey !== hoveredDimKey;

    profileCanvas.style.cursor = (badgeHit || dimHit) ? 'pointer' : 'default';
    if (badgeChanged || dimChanged) {
        hoveredBadge = newBadge;
        hoveredDimKey = newDimKey;
        if (lastFrameState) redrawProfileOnly();
    }
});

profileCanvas.addEventListener('mouseleave', () => {
    if (isProfilePanning()) return;
    if (hoveredDimKey !== null || hoveredBadge !== null) {
        hoveredDimKey = null;
        hoveredBadge = null;
        profileCanvas.style.cursor = 'default';
        if (lastFrameState) redrawProfileOnly();
    }
});

profileCanvas.addEventListener('click', (e) => {
    if (e.button !== 0) return;
    const pt = getCanvasCoords(profileCanvas, e.clientX, e.clientY);

    const badgeHit = findBadgeHitbox(pt.x, pt.y);
    if (badgeHit) {
        closeInlineEditor(false);
        if (selectedBend && selectedBend.part === badgeHit.part && selectedBend.index === badgeHit.index) {
            selectedBend = null;
        } else {
            selectedBend = { part: badgeHit.part, index: badgeHit.index };
        }
        if (lastFrameState) {
            redrawProfileOnly();
            redrawFlatOnly();
        }
        return;
    }

    const dimHit = findDimHitbox(pt.x, pt.y);
    if (dimHit) {
        openInlineEditor(dimHit);
        return;
    }

    closeInlineEditor(false);
    if (selectedBend) {
        selectedBend = null;
        if (lastFrameState) {
            redrawProfileOnly();
            redrawFlatOnly();
        }
    }
});

function openInlineEditor(hit) {
    activeEditHit = hit;
    const rect = profileCanvas.getBoundingClientRect();
    const scaleX = rect.width / profileCanvas.width;
    const scaleY = rect.height / profileCanvas.height;
    const screenX = rect.left + (hit.mx * scaleX);
    const screenY = rect.top + (hit.my * scaleY);

    inlineEditorEl.min = hit.key === 'setback' ? '0' : String(CONSTANTS.minFoldLength);
    inlineEditorEl.value = Number(hit.value.toFixed(1));
    inlineEditorEl.style.left = `${Math.max(8, Math.min(window.innerWidth - 104, screenX - 48))}px`;
    inlineEditorEl.style.top = `${Math.max(8, Math.min(window.innerHeight - 36, screenY - 14))}px`;
    inlineEditorEl.classList.remove('hidden');
    inlineEditorEl.focus();
    inlineEditorEl.select();
}

function closeInlineEditor(commit) {
    if (inlineEditorEl.classList.contains('hidden')) return;
    const hit = activeEditHit;
    const rawVal = parseFloat(inlineEditorEl.value);
    inlineEditorEl.classList.add('hidden');
    activeEditHit = null;

    if (commit && hit && !isNaN(rawVal) && rawVal >= 0) {
        applyCustomDimension(hit.key, rawVal);
    }
}

inlineEditorEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        closeInlineEditor(true);
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeInlineEditor(false);
    }
});
inlineEditorEl.addEventListener('blur', () => closeInlineEditor(true));

// --- Plan View Drawing ---
function drawPlanView(widthPlan, totalWidth, epTop) {
    const w = ctxPlan.canvas.width;
    const h = ctxPlan.canvas.height;
    ctxPlan.clearRect(0, 0, w, h);

    const padL = 65;
    const padR = 65;
    const scaleX = (w - padL - padR) / Math.max(100, totalWidth);

    const boxH = Math.max(52, Math.min(82, epTop * 0.22));
    const boxTopY = 58;
    const boxBotY = boxTopY + boxH;

    ctxPlan.beginPath();
    ctxPlan.strokeStyle = "#94a3b8";
    ctxPlan.lineWidth = 1;
    ctxPlan.moveTo(padL - 20, boxTopY - 6);
    ctxPlan.lineTo(padL + totalWidth * scaleX + 20, boxTopY - 6);
    ctxPlan.stroke();
    ctxPlan.fillStyle = "#64748b";
    ctxPlan.font = "10px Inter";
    ctxPlan.textAlign = "left";
    ctxPlan.fillText("Wall Face (Top-Down View)", padL - 18, boxTopY - 12);

    const pieces = widthPlan.pieces;

    pieces.filter(p => p.type === 'male').forEach(p => {
        const x1 = padL + p.xStart * scaleX;
        const pw = p.width * scaleX;
        ctxPlan.fillStyle = "rgba(37, 99, 235, 0.12)";
        ctxPlan.strokeStyle = "#2563eb";
        ctxPlan.lineWidth = 2;
        ctxPlan.fillRect(x1, boxTopY, pw, boxH);
        ctxPlan.strokeRect(x1, boxTopY, pw, boxH);

        ctxPlan.fillStyle = "#1d4ed8";
        ctxPlan.font = "bold 11px Inter";
        ctxPlan.textAlign = "center";
        ctxPlan.textBaseline = "middle";
        ctxPlan.fillText(`${p.label}: ${p.width.toFixed(0)} mm`, x1 + pw / 2, boxTopY + boxH / 2);
    });

    pieces.filter(p => p.type === 'female').forEach(p => {
        const x1 = padL + p.xStart * scaleX;
        const pw = p.width * scaleX;
        const femPadY = 6;
        ctxPlan.fillStyle = "rgba(220, 38, 38, 0.12)";
        ctxPlan.strokeStyle = "#dc2626";
        ctxPlan.lineWidth = 2;
        ctxPlan.fillRect(x1, boxTopY - femPadY, pw, boxH + 2 * femPadY);
        ctxPlan.strokeRect(x1, boxTopY - femPadY, pw, boxH + 2 * femPadY);

        ctxPlan.fillStyle = "#b91c1c";
        ctxPlan.font = "bold 11px Inter";
        ctxPlan.textAlign = "center";
        ctxPlan.textBaseline = "middle";
        ctxPlan.fillText(`${p.label}: ${p.width.toFixed(0)} mm`, x1 + pw / 2, boxTopY + boxH / 2);
    });

    for (let i = 0; i < pieces.length - 1; i++) {
        const pA = pieces[i];
        const pB = pieces[i + 1];
        const ovStart = Math.max(pA.xStart, pB.xStart);
        const ovEnd = Math.min(pA.xEnd, pB.xEnd);
        if (ovEnd > ovStart + 1) {
            const ox1 = padL + ovStart * scaleX;
            const ox2 = padL + ovEnd * scaleX;
            const ovW = ovEnd - ovStart;

            ctxPlan.beginPath();
            ctxPlan.strokeStyle = "#0f766e";
            ctxPlan.lineWidth = 1.5;
            ctxPlan.setLineDash([4, 3]);
            ctxPlan.moveTo(ox1, boxTopY - 22); ctxPlan.lineTo(ox1, boxBotY + 26);
            ctxPlan.moveTo(ox2, boxTopY - 22); ctxPlan.lineTo(ox2, boxBotY + 26);
            ctxPlan.stroke();
            ctxPlan.setLineDash([]);

            const dimY = boxTopY - 24;
            ctxPlan.beginPath();
            ctxPlan.strokeStyle = "#0f766e";
            ctxPlan.lineWidth = 1;
            ctxPlan.moveTo(ox1, dimY);
            ctxPlan.lineTo(ox2, dimY);
            ctxPlan.stroke();

            const ovTxt = `${ovW.toFixed(0)} overlap`;
            ctxPlan.font = "bold 10px Roboto Mono";
            const tw = ctxPlan.measureText(ovTxt).width;
            const mx = (ox1 + ox2) / 2;
            ctxPlan.fillStyle = "white";
            ctxPlan.fillRect(mx - tw / 2 - 3, dimY - 7, tw + 6, 14);
            ctxPlan.fillStyle = "#0f766e";
            ctxPlan.textAlign = "center";
            ctxPlan.textBaseline = "middle";
            ctxPlan.fillText(ovTxt, mx, dimY);
        }
    }

    const totalY = boxBotY + 34;
    const xLeft = padL;
    const xRight = padL + totalWidth * scaleX;
    ctxPlan.beginPath();
    ctxPlan.strokeStyle = "#1e293b";
    ctxPlan.lineWidth = 1.2;
    ctxPlan.moveTo(xLeft, totalY); ctxPlan.lineTo(xRight, totalY);
    ctxPlan.moveTo(xLeft, totalY - 5); ctxPlan.lineTo(xLeft, totalY + 5);
    ctxPlan.moveTo(xRight, totalY - 5); ctxPlan.lineTo(xRight, totalY + 5);
    ctxPlan.stroke();

    const totTxt = `Overall Width: ${totalWidth.toFixed(0)} mm`;
    ctxPlan.font = "bold 12px Roboto Mono";
    const ttw = ctxPlan.measureText(totTxt).width;
    const tmx = (xLeft + xRight) / 2;
    ctxPlan.fillStyle = "white";
    ctxPlan.fillRect(tmx - ttw / 2 - 5, totalY - 8, ttw + 10, 16);
    ctxPlan.fillStyle = "#0f172a";
    ctxPlan.textAlign = "center";
    ctxPlan.textBaseline = "middle";
    ctxPlan.fillText(totTxt, tmx, totalY);
}

// --- Profile Drawing Helpers ---
function drawRoundedPolyline(ctx, pts, radii, color, strokeWidthPx) {
    if (pts.length < 2) return;
    const sPts = pts.map(p => toProfileScreen(p.x, p.y));
    ctx.beginPath();
    ctx.moveTo(sPts[0].x, sPts[0].y);
    for (let i = 1; i < sPts.length - 1; i++) {
        const dIn = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        const dOut = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        const rSafe = Math.min(radii[i - 1] || 0, dIn * 0.45, dOut * 0.45);
        const rPx = Math.max(0.5, rSafe * profileState.scale);
        ctx.arcTo(sPts[i].x, sPts[i].y, sPts[i + 1].x, sPts[i + 1].y, rPx);
    }
    ctx.lineTo(sPts[sPts.length - 1].x, sPts[sPts.length - 1].y);
    ctx.lineWidth = strokeWidthPx;
    ctx.strokeStyle = color;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
}

function drawInternalDim(ctx, rawP1, rawP2, text, color, offset, editSpec, labelShiftPx) {
    const p1 = toProfileScreen(rawP1.x, rawP1.y);
    const p2 = toProfileScreen(rawP2.x, rawP2.y);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const angle = Math.atan2(dy, dx);
    const perpX = -Math.sin(angle) * offset;
    const perpY = Math.cos(angle) * offset;
    const startX = p1.x + perpX;
    const startY = p1.y + perpY;
    const endX = p2.x + perpX;
    const endY = p2.y + perpY;
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.moveTo(startX, startY); ctx.lineTo(endX, endY); ctx.stroke();
    ctx.beginPath(); ctx.strokeStyle = color + "44";
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(startX, startY);
    ctx.moveTo(p2.x, p2.y); ctx.lineTo(endX, endY); ctx.stroke();
    const as = 4;
    const arrow = (x, y, a) => {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x - as * Math.cos(a - Math.PI / 6), y - as * Math.sin(a - Math.PI / 6));
        ctx.lineTo(x - as * Math.cos(a + Math.PI / 6), y - as * Math.sin(a + Math.PI / 6));
        ctx.fillStyle = color; ctx.fill();
    };
    arrow(endX, endY, angle);
    arrow(startX, startY, angle + Math.PI);

    const shift = labelShiftPx || 0;
    const mx = (startX + endX) / 2 + Math.cos(angle) * shift;
    const my = (startY + endY) / 2 + Math.sin(angle) * shift;

    ctx.font = "bold 12px Inter"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const tw = ctx.measureText(text).width;

    const boxX = mx - tw / 2 - 4;
    const boxY = my - 8;
    const boxW = tw + 8;
    const boxH = 16;

    const isHovered = editSpec && hoveredDimKey === editSpec.key;
    ctx.fillStyle = isHovered ? "#eff6ff" : "white";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    if (editSpec) {
        ctx.strokeStyle = isHovered ? "#2563eb" : color + "55";
        ctx.lineWidth = isHovered ? 1.5 : 0.75;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        profileDimHitboxes.push({
            x: boxX, y: boxY, w: boxW, h: boxH,
            mx, my,
            key: editSpec.key,
            value: editSpec.value
        });
    }

    ctx.fillStyle = isHovered ? "#1d4ed8" : color;
    ctx.fillText(text, mx, my);
}

function drawBreakoutLeaderDim(ctx, rawP1, rawP2, dimLineRawX, leaderDx, leaderDy, text, color, editSpec) {
    const p1 = toProfileScreen(rawP1.x, rawP1.y);
    const p2 = toProfileScreen(rawP2.x, rawP2.y);
    const dimX = toProfileScreen(dimLineRawX, 0).x + (leaderDx < 0 ? -15 : 15);

    ctx.beginPath();
    ctx.strokeStyle = color + "55";
    ctx.lineWidth = 1;
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(dimX, p1.y);
    ctx.moveTo(p2.x, p2.y); ctx.lineTo(dimX, p2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.moveTo(dimX, p1.y);
    ctx.lineTo(dimX, p2.y);
    ctx.stroke();

    const as = 4;
    const dirDown = p2.y >= p1.y ? 1 : -1;
    const drawVArrow = (x, y, dir) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - as * 0.55, y - dir * as);
        ctx.lineTo(x + as * 0.55, y - dir * as);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    };
    drawVArrow(dimX, p1.y, -dirDown);
    drawVArrow(dimX, p2.y, dirDown);

    const midY = (p1.y + p2.y) / 2;
    const elbowX = dimX + leaderDx;
    const elbowY = midY + leaderDy;
    const shelfLen = leaderDx < 0 ? -8 : 8;
    const endX = elbowX + shelfLen;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    ctx.moveTo(dimX, midY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(endX, elbowY);
    ctx.stroke();

    ctx.font = "bold 12px Inter";
    const tw = ctx.measureText(text).width;
    const boxW = tw + 8;
    const boxH = 17;
    const boxX = leaderDx < 0 ? (endX - boxW - 2) : (endX + 2);
    const boxY = elbowY - boxH / 2;
    const mx = boxX + boxW / 2;
    const my = elbowY;

    const isHovered = editSpec && hoveredDimKey === editSpec.key;
    ctx.fillStyle = isHovered ? "#eff6ff" : "white";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    if (editSpec) {
        ctx.strokeStyle = isHovered ? "#2563eb" : color + "66";
        ctx.lineWidth = isHovered ? 1.5 : 0.85;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        profileDimHitboxes.push({
            x: boxX, y: boxY, w: boxW, h: boxH,
            mx, my,
            key: editSpec.key,
            value: editSpec.value
        });
    }

    ctx.fillStyle = isHovered ? "#1d4ed8" : color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, mx, my);
}

function drawBadge(ctx, rawX, rawY, number, color, outDxPx, outDyPx, partKey) {
    const vertex = toProfileScreen(rawX, rawY);
    const bx = vertex.x + (outDxPx || 0);
    const by = vertex.y + (outDyPx || 0);

    const isSelected = selectedBend && selectedBend.part === partKey && selectedBend.index === number;
    const isHovered = hoveredBadge && hoveredBadge.part === partKey && hoveredBadge.index === number;

    if (outDxPx || outDyPx) {
        ctx.beginPath();
        ctx.strokeStyle = isSelected ? "#d97706" : (color + "99");
        ctx.lineWidth = isSelected ? 1.6 : 1;
        ctx.moveTo(vertex.x, vertex.y);
        ctx.lineTo(bx, by);
        ctx.stroke();
    }

    if (isSelected) {
        ctx.beginPath();
        ctx.arc(bx, by, 14, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(250, 204, 21, 0.45)";
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? "#facc15" : (isHovered ? "#eff6ff" : "white");
    ctx.fill();
    ctx.lineWidth = isSelected ? 2.5 : 2;
    ctx.strokeStyle = isSelected ? "#b45309" : color;
    ctx.stroke();

    ctx.fillStyle = isSelected ? "#78350f" : color;
    ctx.font = "bold 11px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(number, bx, by + 0.5);

    if (partKey) {
        profileBadgeHitboxes.push({ cx: bx, cy: by, r: 12, part: partKey, index: number });
    }
}

function getStaggeredOffset(sx, sy, isFemale, distScale) {
    const d = (isFemale ? 46 : 30) * (distScale || 1);
    const ang = isFemale ? (Math.PI / 6) : (Math.PI / 3);
    return {
        ox: sx * Math.round(d * Math.cos(ang)),
        oy: sy * Math.round(d * Math.sin(ang))
    };
}

// --- Section Profile Drawing ---
function drawProfile(mExt, fExt, fType, t, r, showFemale, hoodStyle, gap, epTop, epVert, mInt, setback, fasciaData, isSplitSection) {
    profileDimHitboxes = [];
    profileBadgeHitboxes = [];

    const isTwoSidedStd = hoodStyle === '2sided';
    const isThreeSidedEvo = hoodStyle === '3sided_evo';
    const isTwoSidedEvo = hoodStyle === '2sided_evo';
    const isTwoSidedAny = isTwoSidedStd || isTwoSidedEvo;
    const isEvoAny = isThreeSidedEvo || isTwoSidedEvo;

    const w = ctxP.canvas.width;
    const h = ctxP.canvas.height;
    ctxP.clearRect(0, 0, w, h);
    const startX = 0;
    const startY = 0;
    const plateX = startX;
    const plateY = startY + t;

    if (isThreeSidedEvo) {
        const cLeg = mInt.chamferLeg;
        const p1 = toProfileScreen(plateX, plateY);
        const p2 = toProfileScreen(plateX + epTop - cLeg, plateY);
        const p3 = toProfileScreen(plateX + epTop, plateY + cLeg);
        const p4 = toProfileScreen(plateX + epTop, plateY + epVert - cLeg);
        const p5 = toProfileScreen(plateX + epTop - cLeg, plateY + epVert);
        const p6 = toProfileScreen(plateX + setback, plateY + epVert);
        const p7 = toProfileScreen(plateX + setback, plateY);

        ctxP.beginPath(); ctxP.strokeStyle = "#94a3b8"; ctxP.lineWidth = 1; ctxP.setLineDash([5, 5]);
        ctxP.moveTo(p1.x, p1.y); ctxP.lineTo(p2.x, p2.y); ctxP.lineTo(p3.x, p3.y);
        ctxP.lineTo(p4.x, p4.y); ctxP.lineTo(p5.x, p5.y); ctxP.lineTo(p6.x, p6.y); ctxP.lineTo(p7.x, p7.y);
        ctxP.stroke(); ctxP.setLineDash([]);
        ctxP.fillStyle = "#94a3b8"; ctxP.font = "12px Inter"; ctxP.textAlign = "left";
        ctxP.fillText(`End Plate (3S Evo)`, p1.x + 10, p1.y + 20);
    } else if (isTwoSidedEvo) {
        const cLeg = mInt.chamferLeg;
        const p1 = toProfileScreen(plateX, plateY);
        const p2 = toProfileScreen(plateX + epTop, plateY);
        const p3 = toProfileScreen(plateX + epTop, plateY + epVert - cLeg);
        const p4 = toProfileScreen(plateX + epTop - cLeg, plateY + epVert);
        const p5 = toProfileScreen(plateX + setback, plateY + epVert);
        const p6 = toProfileScreen(plateX + setback, plateY);

        ctxP.beginPath(); ctxP.strokeStyle = "#94a3b8"; ctxP.lineWidth = 1; ctxP.setLineDash([5, 5]);
        ctxP.moveTo(p1.x, p1.y); ctxP.lineTo(p2.x, p2.y); ctxP.lineTo(p3.x, p3.y);
        ctxP.lineTo(p4.x, p4.y); ctxP.lineTo(p5.x, p5.y); ctxP.lineTo(p6.x, p6.y);
        ctxP.stroke(); ctxP.setLineDash([]);
        ctxP.fillStyle = "#94a3b8"; ctxP.font = "12px Inter"; ctxP.textAlign = "left";
        ctxP.fillText(`End Plate (2S Evo)`, p1.x + 10, p1.y + 20);
    } else {
        const epBotReturn = epTop - setback;
        const pt1 = toProfileScreen(plateX, plateY);
        const pt2 = toProfileScreen(plateX + epTop, plateY);
        const pt3 = toProfileScreen(plateX + epTop, plateY + epVert);
        const pt4 = toProfileScreen(plateX + epTop - epBotReturn, plateY + epVert);
        const pt5 = toProfileScreen(plateX + epTop - epBotReturn, plateY);

        ctxP.beginPath(); ctxP.strokeStyle = "#94a3b8"; ctxP.lineWidth = 1; ctxP.setLineDash([5, 5]);
        ctxP.moveTo(pt1.x, pt1.y); ctxP.lineTo(pt2.x, pt2.y); ctxP.lineTo(pt3.x, pt3.y); ctxP.lineTo(pt4.x, pt4.y); ctxP.lineTo(pt5.x, pt5.y);
        ctxP.stroke(); ctxP.setLineDash([]);
        ctxP.fillStyle = "#94a3b8"; ctxP.font = "12px Inter"; ctxP.textAlign = "left";
        ctxP.fillText(`End Plate`, pt1.x + 10, pt1.y + 20);
    }

    if (isTwoSidedAny) {
        const ceilL = toProfileScreen(startX - 50, startY);
        const ceilR = toProfileScreen(startX + epTop + 100, startY);
        ctxP.beginPath(); ctxP.strokeStyle = "#000"; ctxP.lineWidth = 0.5;
        ctxP.moveTo(ceilL.x, ceilL.y); ctxP.lineTo(ceilR.x, ceilR.y); ctxP.stroke();
        ctxP.fillStyle = "#000"; ctxP.textAlign = "left"; ctxP.fillText("Ceiling", ceilL.x + 20, ceilL.y - 10);
    }

    const splitRaise = isSplitSection ? 14 : 0;
    const wallTopWorld = ((!isTwoSidedAny && fType === 'upstand') ? (-mExt.feature - 20) : -35) - splitRaise;
    const wallBotWorld = startY + epVert + 85;
    const wallT = toProfileScreen(startX, wallTopWorld);
    const wallB = toProfileScreen(startX, wallBotWorld);
    ctxP.beginPath(); ctxP.strokeStyle = "#000"; ctxP.lineWidth = 0.5;
    ctxP.moveTo(wallT.x, wallT.y); ctxP.lineTo(wallB.x, wallB.y); ctxP.stroke();
    ctxP.save(); ctxP.translate(wallB.x - 10, wallB.y - 5); ctxP.rotate(-Math.PI / 2);
    ctxP.fillStyle = "#000"; ctxP.font = "12px Inter"; ctxP.textAlign = "left"; ctxP.fillText("Wall", 0, 0); ctxP.restore();

    const fOffset = gap + t;
    const bendR = r + t;
    const strokeW = Math.max(2, t * profileState.scale);

    if (isSplitSection) {
        const traceSplit = (dims, isFemale, upperColor, lowerColor) => {
            const upperBends = [];
            const lowerBends = [];
            const pushB = (arr, pt, sx, sy) => {
                const off = getStaggeredOffset(sx, sy, isFemale, 1);
                arr.push({ x: pt.x, y: pt.y, ox: off.ox, oy: off.oy });
            };

            let cx = startX;
            let cyLower = startY;
            if (isFemale) {
                cyLower = startY - fOffset;
                cx = (fType === 'upstand') ? (startX + fOffset) : startX;
            } else {
                cx = (fType === 'inverted') ? (startX + fOffset) : startX;
            }
            const cyUpper = cyLower - splitRaise;

            const uPts = [];
            const uRadii = [];
            const featLen = dims.feature;
            if (fType === 'upstand') {
                uPts.push({ x: cx, y: cyUpper - featLen });
                const b1 = { x: cx, y: cyUpper };
                uPts.push(b1); uRadii.push(bendR);
                pushB(upperBends, b1, 1, -1);
            } else if (fType === 'inverted') {
                uPts.push({ x: cx, y: cyUpper + featLen });
                const b1 = { x: cx, y: cyUpper };
                uPts.push(b1); uRadii.push(bendR);
                pushB(upperBends, b1, -1, -1);
            } else {
                uPts.push({ x: cx, y: cyUpper });
            }
            uPts.push({ x: cx + dims.top, y: cyUpper });
            drawRoundedPolyline(ctxP, uPts, uRadii, upperColor, strokeW);

            const lPts = [];
            const lRadii = [];
            const topLip = CONSTANTS.lowerTopLip;

            if (isThreeSidedEvo) {
                const cDx = dims.chamfer / Math.SQRT2;
                const lipExt = topLip + (isFemale ? (t + fOffset) * TAN_22_5 : t * TAN_22_5);
                const p1 = { x: cx + dims.top, y: cyLower };
                lPts.push({ x: p1.x - lipExt, y: cyLower });
                lPts.push(p1); lRadii.push(bendR);
                pushB(lowerBends, p1, 0.45, -1);

                const p2 = { x: p1.x + cDx, y: p1.y + cDx };
                lPts.push(p2); lRadii.push(bendR);
                pushB(lowerBends, p2, 1, -0.38);

                const p3 = { x: p2.x, y: p2.y + dims.vert };
                lPts.push(p3); lRadii.push(bendR);
                pushB(lowerBends, p3, 1, 0.38);

                const p4 = { x: p3.x - cDx, y: p3.y + cDx };
                lPts.push(p4); lRadii.push(bendR);
                pushB(lowerBends, p4, 0.45, 1);

                const p5 = { x: p4.x - dims.bot, y: p4.y };
                lPts.push(p5); lRadii.push(bendR);
                pushB(lowerBends, p5, 1, 1);

                lPts.push({ x: p5.x, y: p5.y + dims.lip });
            } else {
                const frontX = cx + dims.top;
                const b1 = { x: frontX, y: cyLower };
                lPts.push({ x: frontX - topLip, y: cyLower });
                lPts.push(b1); lRadii.push(bendR);
                pushB(lowerBends, b1, 1, -1);

                const b2 = { x: frontX, y: cyLower + dims.vert };
                lPts.push(b2); lRadii.push(bendR);
                pushB(lowerBends, b2, 1, 1);

                const b3 = { x: frontX - dims.bot, y: cyLower + dims.vert };
                lPts.push(b3); lRadii.push(bendR);
                pushB(lowerBends, b3, 1, 1);

                lPts.push({ x: frontX - dims.bot, y: cyLower + dims.vert + dims.lip });
            }

            drawRoundedPolyline(ctxP, lPts, lRadii, lowerColor, strokeW);
            return { upperBends, lowerBends };
        };

        const maleSplit = traceSplit(mExt, false, '#2563eb', '#0891b2');
        let femSplit = null;
        if (showFemale) {
            femSplit = traceSplit(fExt, true, '#dc2626', '#be123c');
        }

        const intColor = "#1e3a8a";
        const lowColor = "#0e7490";
        const topY = startY + t;
        const lipBottomWorldY = startY + 2 * t + epVert + mExt.lip + (showFemale ? fOffset : 0);

        if (isThreeSidedEvo) {
            const cLeg = mInt.chamferLeg;
            const botY = topY + epVert;
            const frontX = startX + epTop;

            drawInternalDim(ctxP, { x: startX, y: topY - splitRaise }, { x: startX + mInt.top, y: topY - splitRaise }, `Upper Top: ${mInt.top.toFixed(1)}`, intColor, 22, { key: 'evo_top', value: mInt.top });
            drawInternalDim(ctxP, { x: startX + mInt.top - CONSTANTS.lowerTopLip, y: topY }, { x: startX + mInt.top, y: topY }, `${CONSTANTS.lowerTopLip}`, lowColor, 18);
            drawInternalDim(ctxP, { x: startX + mInt.top, y: topY }, { x: frontX, y: topY + cLeg }, `Chamfer: ${mInt.chamfer.toFixed(1)}`, lowColor, -35, { key: 'evo_chamfer', value: mInt.chamfer });
            drawInternalDim(ctxP, { x: frontX, y: topY + cLeg }, { x: frontX, y: botY - cLeg }, `Face: ${mInt.vert.toFixed(1)}`, lowColor, -25, { key: 'evo_vert', value: mInt.vert });
            drawInternalDim(ctxP, { x: frontX, y: botY - cLeg }, { x: startX + mInt.top, y: botY }, `Chamfer: ${mInt.chamfer.toFixed(1)}`, lowColor, -35, { key: 'evo_chamfer', value: mInt.chamfer });
            drawInternalDim(ctxP, { x: startX + setback, y: botY }, { x: startX + mInt.top, y: botY }, `Bot: ${mInt.bot.toFixed(1)}`, lowColor, -25, { key: 'evo_bot', value: mInt.bot });
            drawInternalDim(ctxP, { x: startX + 35, y: topY }, { x: startX + 35, y: botY }, `Int H: ${epVert.toFixed(0)}`, intColor, 0, { key: 'evo_size', value: epVert });
        } else {
            const rightX = startX + mExt.top;
            const insideFaceX = rightX - t;
            drawInternalDim(ctxP, { x: startX, y: topY - splitRaise }, { x: startX + mInt.top, y: topY - splitRaise }, `Upper Top: ${mInt.top.toFixed(1)}`, intColor, 22, { key: 'std_top', value: mInt.top });
            drawInternalDim(ctxP, { x: insideFaceX - CONSTANTS.lowerTopLip, y: topY }, { x: insideFaceX, y: topY }, `${CONSTANTS.lowerTopLip}`, lowColor, 18);
            drawInternalDim(ctxP, { x: insideFaceX, y: topY }, { x: insideFaceX, y: topY + mInt.vert }, `Int: ${mInt.vert.toFixed(1)}`, lowColor, -25, { key: 'std_vert', value: mInt.vert });
        }

        const lipX = (fType === 'inverted') ? (startX + fOffset + setback) : (startX + setback);
        drawBreakoutLeaderDim(ctxP,
            { x: lipX, y: startY + 2 * t + epVert },
            { x: lipX, y: startY + 2 * t + epVert + mExt.lip },
            lipX, -14, 12,
            `Lip: ${mExt.lip.toFixed(1)}`,
            lowColor,
            { key: 'lip', value: mExt.lip }
        );

        if (fType === 'upstand') {
            drawBreakoutLeaderDim(ctxP,
                { x: startX, y: startY - splitRaise },
                { x: startX, y: startY - splitRaise - mExt.feature },
                startX, -14, -12,
                `Upstand: ${mExt.feature.toFixed(1)}`,
                intColor,
                { key: 'feature', value: mExt.feature }
            );
        } else if (fType === 'inverted') {
            const invCx = startX + fOffset;
            drawBreakoutLeaderDim(ctxP,
                { x: invCx, y: startY - splitRaise },
                { x: invCx, y: startY - splitRaise + mExt.feature },
                startX, -14, 12,
                `Upstand: ${mExt.feature.toFixed(1)}`,
                intColor,
                { key: 'feature', value: mExt.feature }
            );
        }

        const setbackY = Math.max(startY + epVert + 65, lipBottomWorldY + 24);
        drawInternalDim(ctxP, { x: startX, y: setbackY }, { x: startX + setback, y: setbackY }, `Setback: ${setback.toFixed(0)}`, "#0f766e", 0, { key: 'setback', value: setback });

        if (femSplit) {
            femSplit.upperBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#dc2626', pt.ox, pt.oy, 'female_upper'));
            femSplit.lowerBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#be123c', pt.ox, pt.oy, 'female_lower'));
        }
        maleSplit.upperBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#2563eb', pt.ox, pt.oy, 'male_upper'));
        maleSplit.lowerBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#0891b2', pt.ox, pt.oy, 'male_lower'));
    } else {
        const trace = (dims, isFemale, color) => {
            const pts = [];
            const radii = [];
            const bends = [];

            const pushBend = (pt, sx, sy, distScale) => {
                const off = getStaggeredOffset(sx, sy, isFemale, distScale);
                bends.push({ x: pt.x, y: pt.y, ox: off.ox, oy: off.oy });
            };

            let cx = startX;
            let cy = startY;

            if (isTwoSidedStd) {
                let topY = startY + t;
                let frontX = startX + epTop + t;
                if (isFemale) {
                    frontX += fOffset;
                    if (fType !== 'none') topY += fOffset;
                }

                const featLen = dims.feature;
                if (fType !== 'none') {
                    pts.push({ x: frontX + featLen, y: topY });
                    const b1 = { x: frontX, y: topY };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, -1, -1, 1);
                } else {
                    pts.push({ x: frontX, y: topY });
                }
                const bVert = { x: frontX, y: topY + dims.vert };
                pts.push(bVert); radii.push(bendR);
                pushBend(bVert, 1, 1, 1);

                const bBot = { x: frontX - dims.bot, y: topY + dims.vert };
                pts.push(bBot); radii.push(bendR);
                pushBend(bBot, 1, 1, 1);

                pts.push({ x: frontX - dims.bot, y: topY + dims.vert + dims.lip });
            } else if (isTwoSidedEvo) {
                let topY = startY + t;
                let frontX = startX + epTop + t;
                if (isFemale) {
                    frontX += fOffset;
                    if (fType !== 'none') topY += fOffset;
                }

                const featLen = dims.feature;
                if (fType !== 'none') {
                    pts.push({ x: frontX + featLen, y: topY });
                    const b1 = { x: frontX, y: topY };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, -1, -1, 1);
                } else {
                    pts.push({ x: frontX, y: topY });
                }

                const pVertEnd = { x: frontX, y: topY + dims.vert };
                pts.push(pVertEnd); radii.push(bendR);
                pushBend(pVertEnd, 1, 0.38, 1);

                const cDx = dims.chamfer / Math.SQRT2;
                const pChamferEnd = { x: pVertEnd.x - cDx, y: pVertEnd.y + cDx };
                pts.push(pChamferEnd); radii.push(bendR);
                pushBend(pChamferEnd, 0.45, 1, 1);

                const pBotEnd = { x: pChamferEnd.x - dims.bot, y: pChamferEnd.y };
                pts.push(pBotEnd); radii.push(bendR);
                pushBend(pBotEnd, 1, 1, 1);

                pts.push({ x: pBotEnd.x, y: pBotEnd.y + dims.lip });
            } else if (isThreeSidedEvo) {
                if (isFemale) {
                    cy = startY - fOffset;
                    cx = (fType === 'upstand') ? (startX + fOffset) : startX;
                } else {
                    cy = startY;
                    cx = (fType === 'inverted') ? (startX + fOffset) : startX;
                }

                const featLen = dims.feature;
                if (fType === 'upstand') {
                    pts.push({ x: cx, y: cy - featLen });
                    const b1 = { x: cx, y: cy };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, 1, -1, 1);
                } else if (fType === 'inverted') {
                    pts.push({ x: cx, y: cy + featLen });
                    const b1 = { x: cx, y: cy };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, -1, -1, 1);
                } else {
                    pts.push({ x: cx, y: cy });
                }

                const cDx = dims.chamfer / Math.SQRT2;
                const p1 = { x: cx + dims.top, y: cy };
                pts.push(p1); radii.push(bendR);
                pushBend(p1, 0.45, -1, 1);

                const p2 = { x: p1.x + cDx, y: p1.y + cDx };
                pts.push(p2); radii.push(bendR);
                pushBend(p2, 1, -0.38, 1);

                const p3 = { x: p2.x, y: p2.y + dims.vert };
                pts.push(p3); radii.push(bendR);
                pushBend(p3, 1, 0.38, 1);

                const p4 = { x: p3.x - cDx, y: p3.y + cDx };
                pts.push(p4); radii.push(bendR);
                pushBend(p4, 0.45, 1, 1);

                const p5 = { x: p4.x - dims.bot, y: p4.y };
                pts.push(p5); radii.push(bendR);
                pushBend(p5, 1, 1, 1);

                pts.push({ x: p5.x, y: p5.y + dims.lip });
            } else {
                if (isFemale) {
                    if (fType === 'inverted') {
                        cx = startX;
                        cy = startY - fOffset;
                    } else {
                        cy = startY - fOffset;
                        cx = (fType === 'none') ? startX : (startX + fOffset);
                    }
                } else {
                    cy = startY;
                    cx = (fType === 'inverted') ? (startX + fOffset) : startX;
                }

                const featLen = dims.feature;
                if (fType === 'upstand') {
                    pts.push({ x: cx, y: cy - featLen });
                    const b1 = { x: cx, y: cy };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, 1, -1, 1);
                } else if (fType === 'inverted') {
                    pts.push({ x: cx, y: cy + featLen });
                    const b1 = { x: cx, y: cy };
                    pts.push(b1); radii.push(bendR);
                    pushBend(b1, -1, -1, 1);
                } else {
                    pts.push({ x: cx, y: cy });
                }

                const bTop = { x: cx + dims.top, y: cy };
                pts.push(bTop); radii.push(bendR);
                pushBend(bTop, 1, -1, 1);

                const bVert = { x: cx + dims.top, y: cy + dims.vert };
                pts.push(bVert); radii.push(bendR);
                pushBend(bVert, 1, 1, 1);

                const bBot = { x: cx + dims.top - dims.bot, y: cy + dims.vert };
                pts.push(bBot); radii.push(bendR);
                pushBend(bBot, 1, 1, 1);

                pts.push({ x: cx + dims.top - dims.bot, y: cy + dims.vert + dims.lip });
            }

            drawRoundedPolyline(ctxP, pts, radii, color, strokeW);
            return bends;
        };

        const maleBends = trace(mExt, false, '#2563eb');
        const intColor = "#1e3a8a";
        let lipBottomWorldY = startY + epVert + 2 * t + mExt.lip + (showFemale ? fOffset : 0);

        if (isTwoSidedStd) {
            const frontX = startX + epTop;
            const topY = startY + t;
            const botY = topY + mInt.vert;
            drawInternalDim(ctxP, { x: frontX, y: topY }, { x: frontX, y: botY }, `Face: ${mInt.vert.toFixed(1)}`, intColor, -30, { key: 'std_vert', value: mInt.vert });
            drawInternalDim(ctxP, { x: frontX - mInt.bot, y: botY }, { x: frontX, y: botY }, `Bot: ${mInt.bot.toFixed(1)}`, intColor, 30, { key: 'std_bot', value: mInt.bot });

            const lipX = frontX + t - mExt.bot;
            lipBottomWorldY = topY + mExt.vert + mExt.lip;
            drawBreakoutLeaderDim(ctxP,
                { x: lipX, y: topY + mExt.vert },
                { x: lipX, y: lipBottomWorldY },
                lipX, -14, 12,
                `Lip: ${mExt.lip.toFixed(1)}`,
                intColor,
                { key: 'lip', value: mExt.lip }
            );

            if (fType !== 'none') {
                const featLen = mExt.feature;
                drawInternalDim(ctxP,
                    { x: frontX + t, y: topY },
                    { x: frontX + t + featLen, y: topY },
                    `Flange: ${featLen.toFixed(1)}`,
                    intColor,
                    -30,
                    { key: 'feature', value: featLen }
                );
            }
        } else if (isTwoSidedEvo) {
            const cLeg = mInt.chamferLeg;
            const topY = startY + t;
            const botY = topY + epVert;
            const frontX = startX + epTop;

            drawInternalDim(ctxP, { x: frontX, y: topY }, { x: frontX, y: topY + mInt.vert }, `Face: ${mInt.vert.toFixed(1)}`, intColor, -25, { key: 'evo_vert', value: mInt.vert });
            drawInternalDim(ctxP, { x: frontX, y: botY - cLeg }, { x: startX + mInt.top, y: botY }, `Chamfer: ${mInt.chamfer.toFixed(1)}`, intColor, -35, { key: 'evo_chamfer', value: mInt.chamfer });
            drawInternalDim(ctxP, { x: startX + setback, y: botY }, { x: startX + mInt.top, y: botY }, `Bot: ${mInt.bot.toFixed(1)}`, intColor, -25, { key: 'evo_bot', value: mInt.bot });
            drawInternalDim(ctxP, { x: startX + 35, y: topY }, { x: startX + 35, y: botY }, `Int H: ${epVert.toFixed(0)}`, intColor, 0, { key: 'evo_size', value: epVert });

            const lipX = startX + setback;
            lipBottomWorldY = botY + t + mExt.lip;
            drawBreakoutLeaderDim(ctxP,
                { x: lipX, y: botY + t },
                { x: lipX, y: lipBottomWorldY },
                lipX, -14, 12,
                `Lip: ${mExt.lip.toFixed(0)}`,
                intColor,
                { key: 'lip', value: mExt.lip }
            );

            if (fType !== 'none') {
                const featLen = mExt.feature;
                drawInternalDim(ctxP,
                    { x: frontX + t, y: topY },
                    { x: frontX + t + featLen, y: topY },
                    `Flange: ${featLen.toFixed(0)}`,
                    intColor,
                    -30,
                    { key: 'feature', value: featLen }
                );
            }
        } else if (isThreeSidedEvo) {
            const cLeg = mInt.chamferLeg;
            const topY = startY + t;
            const botY = topY + epVert;
            const frontX = startX + epTop;

            drawInternalDim(ctxP, { x: startX, y: topY }, { x: startX + mInt.top, y: topY }, `Top: ${mInt.top.toFixed(1)}`, intColor, 25, { key: 'evo_top', value: mInt.top });
            drawInternalDim(ctxP, { x: startX + mInt.top, y: topY }, { x: frontX, y: topY + cLeg }, `Chamfer: ${mInt.chamfer.toFixed(1)}`, intColor, -35, { key: 'evo_chamfer', value: mInt.chamfer });
            drawInternalDim(ctxP, { x: frontX, y: topY + cLeg }, { x: frontX, y: botY - cLeg }, `Face: ${mInt.vert.toFixed(1)}`, intColor, -25, { key: 'evo_vert', value: mInt.vert });
            drawInternalDim(ctxP, { x: frontX, y: botY - cLeg }, { x: startX + mInt.top, y: botY }, `Chamfer: ${mInt.chamfer.toFixed(1)}`, intColor, -35, { key: 'evo_chamfer', value: mInt.chamfer });
            drawInternalDim(ctxP, { x: startX + setback, y: botY }, { x: startX + mInt.top, y: botY }, `Bot: ${mInt.bot.toFixed(1)}`, intColor, -25, { key: 'evo_bot', value: mInt.bot });
            drawInternalDim(ctxP, { x: startX + 35, y: topY }, { x: startX + 35, y: botY }, `Int H: ${epVert.toFixed(0)}`, intColor, 0, { key: 'evo_size', value: epVert });

            const lipX = (fType === 'inverted') ? (startX + fOffset + setback) : (startX + setback);
            lipBottomWorldY = botY + t + mExt.lip;
            drawBreakoutLeaderDim(ctxP,
                { x: lipX, y: botY + t },
                { x: lipX, y: lipBottomWorldY },
                lipX, -14, 12,
                `Lip: ${mExt.lip.toFixed(0)}`,
                intColor,
                { key: 'lip', value: mExt.lip }
            );

            if (fType === 'upstand') {
                drawBreakoutLeaderDim(ctxP,
                    { x: startX, y: startY },
                    { x: startX, y: startY - mExt.feature },
                    startX, -14, -12,
                    `Upstand: ${mExt.feature.toFixed(0)}`,
                    intColor,
                    { key: 'feature', value: mExt.feature }
                );
            } else if (fType === 'inverted') {
                const invCx = startX + fOffset;
                drawBreakoutLeaderDim(ctxP,
                    { x: invCx, y: startY },
                    { x: invCx, y: startY + mExt.feature },
                    startX, -14, 12,
                    `Upstand: ${mExt.feature.toFixed(0)}`,
                    intColor,
                    { key: 'feature', value: mExt.feature }
                );
            }
        } else {
            drawInternalDim(ctxP, { x: startX, y: startY + t }, { x: startX + mInt.top, y: startY + t }, `Int: ${mInt.top.toFixed(1)}`, intColor, 25, { key: 'std_top', value: mInt.top });
            const rightX = startX + mExt.top;
            const insideFaceX = rightX - t;
            drawInternalDim(ctxP, { x: insideFaceX, y: startY + t }, { x: insideFaceX, y: startY + t + mInt.vert }, `Int: ${mInt.vert.toFixed(1)}`, intColor, -25, { key: 'std_vert', value: mInt.vert });

            const lipX = (fType === 'inverted') ? (startX + fOffset + setback) : (startX + setback);
            lipBottomWorldY = startY + 2 * t + mInt.vert + mExt.lip;
            drawBreakoutLeaderDim(ctxP,
                { x: lipX, y: startY + 2 * t + mInt.vert },
                { x: lipX, y: lipBottomWorldY },
                lipX, -14, 12,
                `Lip: ${mExt.lip.toFixed(1)}`,
                intColor,
                { key: 'lip', value: mExt.lip }
            );

            if (fType === 'upstand') {
                drawBreakoutLeaderDim(ctxP,
                    { x: startX, y: startY },
                    { x: startX, y: startY - mExt.feature },
                    startX, -14, -12,
                    `Upstand: ${mExt.feature.toFixed(1)}`,
                    intColor,
                    { key: 'feature', value: mExt.feature }
                );
            } else if (fType === 'inverted') {
                const invCx = startX + fOffset;
                drawBreakoutLeaderDim(ctxP,
                    { x: invCx, y: startY },
                    { x: invCx, y: startY + mExt.feature },
                    startX, -14, 12,
                    `Upstand: ${mExt.feature.toFixed(1)}`,
                    intColor,
                    { key: 'feature', value: mExt.feature }
                );
            }
        }

        const setbackY = Math.max(startY + epVert + 65, lipBottomWorldY + 24);
        const wallPt = { x: startX, y: setbackY };
        const lipPt = { x: startX + setback, y: setbackY };
        drawInternalDim(ctxP, wallPt, lipPt, `Setback: ${setback.toFixed(0)}`, "#0f766e", 0, { key: 'setback', value: setback });

        if (showFemale) {
            const femaleBends = trace(fExt, true, '#dc2626');
            femaleBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#dc2626', pt.ox, pt.oy, 'female'));
        }
        maleBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#2563eb', pt.ox, pt.oy, 'male'));
    }

    // --- Draw Fascia Profile (Right of Hood) ---
    if (fasciaData) {
        let hoodRightX = epTop + t + (showFemale ? fOffset : 0) + (fType === 'inverted' && !isTwoSidedAny ? fOffset : 0);
        if (isTwoSidedAny && fType !== 'none') {
            hoodRightX = Math.max(hoodRightX, epTop + t + mExt.feature + (showFemale ? fOffset : 0));
        }
        const gapToFascia = isEvoAny ? 140 : 115;
        const fx = hoodRightX + gapToFascia;
        const fH = fasciaData.height;
        const fR = fasciaData.returnLen;
        const fyTop = startY + t;
        const fasciaColor = '#ea580c';
        const fasciaDimColor = '#c2410c';

        const fPts = [{ x: fx + fR + t, y: fyTop }, { x: fx, y: fyTop }];
        const fRadii = [bendR];
        const fOffTop = getStaggeredOffset(-1, -1, false, 1);
        const fasciaBends = [{ x: fx, y: fyTop, ox: fOffTop.ox, oy: fOffTop.oy }];

        if (fasciaData.style === 'c_section') {
            const b2 = { x: fx, y: fyTop + fH + (2 * t) };
            fPts.push(b2);
            fRadii.push(bendR);
            fPts.push({ x: fx + fR + t, y: fyTop + fH + (2 * t) });
            const fOffBot = getStaggeredOffset(-1, 1, false, 1);
            fasciaBends.push({ x: b2.x, y: b2.y, ox: fOffBot.ox, oy: fOffBot.oy });
        } else {
            fPts.push({ x: fx, y: fyTop + fH + t });
        }
        drawRoundedPolyline(ctxP, fPts, fRadii, fasciaColor, strokeW);

        let femFasciaBends = [];
        if (fasciaData.female) {
            const ffColor = '#9333ea';
            const ffX = fx - fOffset;
            const ffTopY = fyTop - fOffset;
            const ffPts = [{ x: fx + fR + t, y: ffTopY }, { x: ffX, y: ffTopY }];
            const ffRadii = [bendR];
            const ffOffTop = getStaggeredOffset(-1, -1, true, 1);
            femFasciaBends.push({ x: ffX, y: ffTopY, ox: ffOffTop.ox, oy: ffOffTop.oy });

            if (fasciaData.style === 'c_section') {
                const ffBotY = fyTop + fH + (2 * t) + fOffset;
                ffPts.push({ x: ffX, y: ffBotY });
                ffRadii.push(bendR);
                ffPts.push({ x: fx + fR + t, y: ffBotY });
                const ffOffBot = getStaggeredOffset(-1, 1, true, 1);
                femFasciaBends.push({ x: ffX, y: ffBotY, ox: ffOffBot.ox, oy: ffOffBot.oy });
            } else {
                ffPts.push({ x: ffX, y: fyTop + fH + t });
            }
            drawRoundedPolyline(ctxP, ffPts, ffRadii, ffColor, strokeW);
        }

        const lblPt = toProfileScreen(fx + 10, fyTop - (fasciaData.female ? fOffset : 0));
        ctxP.fillStyle = fasciaColor;
        ctxP.font = "bold 12px Inter";
        ctxP.textAlign = "left";
        ctxP.textBaseline = "alphabetic";
        ctxP.fillText(fasciaData.style === 'c_section' ? "Fascia (C-Sec)" : "Fascia (Std)", lblPt.x, lblPt.y - 16);

        drawInternalDim(ctxP,
            { x: fx + t, y: fyTop + t },
            { x: fx + t, y: fyTop + t + fH },
            `Fascia H: ${fH.toFixed(0)}`,
            fasciaDimColor,
            26,
            null,
            42
        );
        drawInternalDim(ctxP,
            { x: fx + t, y: fyTop + t },
            { x: fx + t + fR, y: fyTop + t },
            `${fR.toFixed(0)}`,
            fasciaDimColor,
            22,
            { key: 'fascia_r', value: fR }
        );
        if (fasciaData.style === 'c_section') {
            drawInternalDim(ctxP,
                { x: fx + t, y: fyTop + t + fH },
                { x: fx + t + fR, y: fyTop + t + fH },
                `${fR.toFixed(0)}`,
                fasciaDimColor,
                -22,
                { key: 'fascia_r', value: fR }
            );
        }

        if (fasciaData.female) {
            femFasciaBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, '#9333ea', pt.ox, pt.oy, 'female_fascia'));
        }
        fasciaBends.forEach((pt, i) => drawBadge(ctxP, pt.x, pt.y, i + 1, fasciaColor, pt.ox, pt.oy, 'fascia'));
    }
}

// --- Flat Pattern Drawing ---
function formatWidthLabel(piecesList) {
    if (!piecesList || piecesList.length === 0) return '';
    const fmtW = (w) => {
        const rounded = Math.round(w * 2) / 2;
        return Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
    };
    if (piecesList.length === 1) return `Width: ${fmtW(piecesList[0].width)} mm`;
    const allSame = piecesList.every(p => Math.abs(p.width - piecesList[0].width) < 0.5);
    if (allSame) return `Width: ${fmtW(piecesList[0].width)} mm (×${piecesList.length} pcs)`;
    return `Widths: ${piecesList.map(p => fmtW(p.width)).join(' & ')} mm`;
}

function drawFlat(s) {
    const w = ctxF.canvas.width;
    const h = ctxF.canvas.height;
    ctxF.clearRect(0, 0, w, h);

    const t = s.t;
    const r = s.radiusVal;
    const showFemale = s.hasFemale;
    const isSplitSection = s.isSplitSection;
    const fasciaData = s.fasciaData;
    const widthPlan = s.widthPlan;

    const barW = 360;
    const colPx = 26;
    const malePieces = widthPlan ? widthPlan.pieces.filter(p => p.type === 'male') : [{ width: 3000 }];
    const femalePieces = widthPlan ? widthPlan.pieces.filter(p => p.type === 'female') : [];

    const renderVerticalStrip = (segments, flatLen, dirs, angles, color, xPos, yPos, label, partKey, widthText) => {
        const bdPerBend = angles.map(ang => calculateBendDeduction(t, r, ang));
        const topLeft = toFlatScreen(xPos, yPos);
        const wScaled = barW * flatState.scale;
        const hScaled = flatLen * flatState.scale;

        ctxF.fillStyle = color + "12";
        ctxF.strokeStyle = color;
        ctxF.lineWidth = 2;
        ctxF.fillRect(topLeft.x, topLeft.y, wScaled, hScaled);
        ctxF.strokeRect(topLeft.x, topLeft.y, wScaled, hScaled);

        ctxF.fillStyle = color;
        ctxF.font = "bold 15px Inter";
        ctxF.textAlign = "left";
        ctxF.textBaseline = "alphabetic";
        ctxF.fillText(label, topLeft.x, topLeft.y - 14);

        if (widthText) {
            const wDimY = topLeft.y + hScaled + 18;
            ctxF.beginPath();
            ctxF.strokeStyle = color;
            ctxF.lineWidth = 1.3;
            ctxF.moveTo(topLeft.x, wDimY);
            ctxF.lineTo(topLeft.x + wScaled, wDimY);
            ctxF.moveTo(topLeft.x, wDimY - 5); ctxF.lineTo(topLeft.x, wDimY + 5);
            ctxF.moveTo(topLeft.x + wScaled, wDimY - 5); ctxF.lineTo(topLeft.x + wScaled, wDimY + 5);
            ctxF.stroke();

            ctxF.font = "bold 12.5px Roboto Mono";
            const tw = ctxF.measureText(widthText).width;
            const wx = topLeft.x + wScaled / 2;
            ctxF.fillStyle = "white";
            ctxF.fillRect(wx - tw / 2 - 5, wDimY - 9, tw + 10, 18);
            ctxF.fillStyle = color;
            ctxF.textAlign = "center";
            ctxF.textBaseline = "middle";
            ctxF.fillText(widthText, wx, wDimY);
        }

        const drawVerticalDim = (yVal, colIdx, textStr, isTotal, isHighlighted) => {
            const dimX = topLeft.x + wScaled + (colIdx * colPx);
            const sTop = topLeft.y;
            const sBot = toFlatScreen(xPos, yPos + yVal).y;

            ctxF.beginPath();
            ctxF.strokeStyle = isHighlighted ? "#d97706" : (isTotal ? "#0f172a" : "#475569");
            ctxF.lineWidth = isHighlighted ? 2.2 : (isTotal ? 1.6 : 1.1);
            ctxF.moveTo(dimX, sTop); ctxF.lineTo(dimX, sBot);
            ctxF.moveTo(dimX - 5, sTop); ctxF.lineTo(dimX + 5, sTop);
            ctxF.moveTo(dimX - 5, sBot); ctxF.lineTo(dimX + 5, sBot);
            ctxF.stroke();

            ctxF.beginPath();
            ctxF.strokeStyle = isHighlighted ? "#f59e0b99" : "#94a3b855";
            ctxF.lineWidth = isHighlighted ? 1.3 : 0.85;
            ctxF.moveTo(topLeft.x + wScaled, sBot);
            ctxF.lineTo(dimX, sBot);
            ctxF.stroke();

            const my = (sTop + sBot) / 2;
            ctxF.save();
            ctxF.translate(dimX, my);
            ctxF.rotate(-Math.PI / 2);
            ctxF.font = "bold 12.5px Roboto Mono";
            const tw = ctxF.measureText(textStr).width;
            ctxF.fillStyle = isHighlighted ? "#fef3c7" : "white";
            ctxF.fillRect(-tw / 2 - 4, -9, tw + 8, 18);
            ctxF.fillStyle = isHighlighted ? "#b45309" : (isTotal ? "#000000" : "#1e293b");
            ctxF.textAlign = "center";
            ctxF.textBaseline = "middle";
            ctxF.fillText(textStr, 0, 0);
            ctxF.restore();
        };

        const drawFoldLine = (yVal, dir, angle, index, isHighlighted) => {
            const pt = toFlatScreen(xPos, yPos + yVal);
            const yPx = pt.y;

            if (isHighlighted) {
                ctxF.fillStyle = "rgba(250, 204, 21, 0.35)";
                ctxF.fillRect(topLeft.x, yPx - 9, wScaled, 18);
            }

            ctxF.beginPath();
            ctxF.strokeStyle = isHighlighted ? "#b45309" : "#ef4444";
            ctxF.lineWidth = isHighlighted ? 3 : 1.6;
            ctxF.setLineDash([6, 4]);
            ctxF.moveTo(topLeft.x, yPx);
            ctxF.lineTo(topLeft.x + wScaled, yPx);
            ctxF.stroke();
            ctxF.setLineDash([]);

            // Black, larger text for UP / DOWN fold labels
            ctxF.fillStyle = isHighlighted ? "#b45309" : "#000000";
            ctxF.font = "bold 12px Inter";
            ctxF.textAlign = "right";
            ctxF.textBaseline = "middle";
            ctxF.fillText(`${dir} ${angle}°`, topLeft.x - 8, yPx);

            const bx = topLeft.x + (wScaled / 2);
            if (isHighlighted) {
                ctxF.beginPath();
                ctxF.arc(bx, yPx, 15, 0, Math.PI * 2);
                ctxF.fillStyle = "rgba(250, 204, 21, 0.5)";
                ctxF.fill();
            }

            ctxF.beginPath();
            ctxF.arc(bx, yPx, isHighlighted ? 11.5 : 10.5, 0, Math.PI * 2);
            ctxF.fillStyle = isHighlighted ? "#facc15" : "white";
            ctxF.fill();
            ctxF.lineWidth = isHighlighted ? 2.5 : 1.6;
            ctxF.strokeStyle = isHighlighted ? "#b45309" : color;
            ctxF.stroke();
            ctxF.fillStyle = isHighlighted ? "#78350f" : color;
            ctxF.font = "bold 11.5px Inter";
            ctxF.textAlign = "center";
            ctxF.textBaseline = "middle";
            ctxF.fillText(index, bx, yPx + 0.5);
        };

        let currentPos = 0;
        let dimCol = 1;
        const numFolds = segments.length - 1;

        segments.forEach((segLen, i) => {
            if (i === segments.length - 1) return;
            let distToAdd = 0;
            if (i === 0) {
                distToAdd = segLen - (bdPerBend[0] / 2);
            } else {
                distToAdd = segLen - (bdPerBend[i - 1] / 2) - (bdPerBend[i] / 2);
            }
            currentPos += distToAdd;
            const foldIdx = i + 1;
            const isHighlighted = !!(selectedBend && selectedBend.part === partKey && selectedBend.index === foldIdx);

            drawFoldLine(currentPos, dirs[i] || "DOWN", angles[i] || 90, foldIdx, isHighlighted);
            drawVerticalDim(currentPos, dimCol, roundHalfMm(currentPos), false, isHighlighted);
            dimCol++;
        });

        drawVerticalDim(flatLen, numFolds + 1, `Total: ${roundHalfMm(flatLen)} mm`, true, false);
    };

    const maleWidthLabel = formatWidthLabel(malePieces);
    const femWidthLabel = formatWidthLabel(femalePieces);
    let nextRowY = 0;

    if (isSplitSection) {
        let row1X = 0;
        renderVerticalStrip(s.upperMaleSegs, s.maleUpperFlat, s.upperMaleDirs, s.upperMaleAngles, '#2563eb', row1X, 0, "MALE Upper Hood", 'male_upper', maleWidthLabel);
        row1X += barW + (((s.upperMaleSegs.length + 1) * colPx + 95) / flatState.scale);

        if (showFemale) {
            renderVerticalStrip(s.upperFemSegs, s.femUpperFlat, s.upperMaleDirs, s.upperMaleAngles, '#dc2626', row1X, 0, "FEMALE Upper Hood", 'female_upper', femWidthLabel);
        }

        const row1Max = Math.max(s.maleUpperFlat, showFemale ? s.femUpperFlat : 0);
        const row2Y = row1Max + (95 / flatState.scale);
        let row2X = 0;
        renderVerticalStrip(s.lowerMaleSegs, s.maleLowerFlat, s.lowerMaleDirs, s.lowerMaleAngles, '#0891b2', row2X, row2Y, "MALE Lower Hood (25mm Lip)", 'male_lower', maleWidthLabel);
        row2X += barW + (((s.lowerMaleSegs.length + 1) * colPx + 95) / flatState.scale);

        if (showFemale) {
            renderVerticalStrip(s.lowerFemSegs, s.femLowerFlat, s.lowerMaleDirs, s.lowerMaleAngles, '#be123c', row2X, row2Y, "FEMALE Lower Hood (25mm Lip)", 'female_lower', femWidthLabel);
        }

        const row2Max = Math.max(s.maleLowerFlat, showFemale ? s.femLowerFlat : 0);
        nextRowY = row2Y + row2Max + (95 / flatState.scale);
    } else {
        let row1X = 0;
        renderVerticalStrip(s.maleSegs, s.maleFlat, s.bendDirs, s.bendAngles, '#2563eb', row1X, 0, "MALE Hood", 'male', maleWidthLabel);
        row1X += barW + (((s.maleSegs.length + 1) * colPx + 95) / flatState.scale);

        if (showFemale) {
            renderVerticalStrip(s.femaleSegs, s.femaleFlat, s.bendDirs, s.bendAngles, '#dc2626', row1X, 0, "FEMALE Hood", 'female', femWidthLabel);
        }

        const row1Max = Math.max(s.maleFlat, showFemale ? s.femaleFlat : 0);
        nextRowY = row1Max + (105 / flatState.scale);
    }

    if (fasciaData) {
        let rowFX = 0;
        const fLabel = fasciaData.style === 'c_section' ? "MALE Fascia (C-Sec)" : "MALE Fascia (Std)";
        renderVerticalStrip(fasciaData.segs, fasciaData.flatLen, fasciaData.bendDirs, fasciaData.bendAngles, '#ea580c', rowFX, nextRowY, fLabel, 'fascia', maleWidthLabel);
        rowFX += barW + (((fasciaData.segs.length + 1) * colPx + 95) / flatState.scale);

        if (fasciaData.female) {
            const ffLabel = fasciaData.style === 'c_section' ? "FEMALE Fascia (C-Sec)" : "FEMALE Fascia (Std)";
            renderVerticalStrip(fasciaData.female.segs, fasciaData.female.flatLen, fasciaData.female.bendDirs, fasciaData.female.bendAngles, '#9333ea', rowFX, nextRowY, ffLabel, 'female_fascia', femWidthLabel);
        }
    }
}