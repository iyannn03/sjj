// ==================== CATALOGS ====================
const PROFILES = {
  WF_300_150: { name: 'WF 300×150×6.5×9', H: 300, B: 150, tw: 6.5, tf: 9, Ag: 4678, rx: 124, ry: 32.9 },
  WF_150_75:  { name: 'WF 150×75×5×7',    H: 150, B: 75,  tw: 5,   tf: 7, Ag: 1785, rx: 61.1, ry: 16.6 },
  WF_200_100: { name: 'WF 200×100×5.5×8', H: 200, B: 100, tw: 5.5, tf: 8, Ag: 2716, rx: 82.3, ry: 22.4 },
  WF_250_125: { name: 'WF 250×125×6×9',   H: 250, B: 125, tw: 6,   tf: 9, Ag: 3766, rx: 104,  ry: 27.9 },
  WF_350_175: { name: 'WF 350×175×7×11',  H: 350, B: 175, tw: 7,   tf: 11, Ag: 6314, rx: 147, ry: 39.5 },
  WF_400_200: { name: 'WF 400×200×8×13',  H: 400, B: 200, tw: 8,   tf: 13, Ag: 8412, rx: 168, ry: 45.4 },
  WF_450_200: { name: 'WF 450×200×9×14',  H: 450, B: 200, tw: 9,   tf: 14, Ag: 9676, rx: 186, ry: 44.0 },
  WF_500_200: { name: 'WF 500×200×10×16', H: 500, B: 200, tw: 10,  tf: 16, Ag: 11420, rx: 205, ry: 43.7 },
  H_200_200:  { name: 'H 200×200×8×12',   H: 200, B: 200, tw: 8,   tf: 12, Ag: 6353, rx: 86.2, ry: 50.2 },
  H_250_250:  { name: 'H 250×250×9×14',   H: 250, B: 250, tw: 9,   tf: 14, Ag: 9218, rx: 108,  ry: 62.9 },
  H_300_300:  { name: 'H 300×300×10×15',  H: 300, B: 300, tw: 10,  tf: 15, Ag: 11980, rx: 131, ry: 75.1 },
};

const BOLT_SIZES = {
  M16: { d: 16, dh: 18, Ab: 201, emin: 28 },
  M20: { d: 20, dh: 22, Ab: 314, emin: 34 },
  M22: { d: 22, dh: 24, Ab: 380, emin: 38 },
  M24: { d: 24, dh: 27, Ab: 452, emin: 42 },
  M27: { d: 27, dh: 30, Ab: 573, emin: 48 },
  M30: { d: 30, dh: 33, Ab: 707, emin: 52 },
};

// State store for report generation
const appState = {
  tekan: null,
  baut: null,
  las: null,
};

// ==================== HELPERS ====================
const val = (id) => parseFloat(document.getElementById(id).value);
const fmt = (num, dec = 2) => {
  if (num === null || num === undefined || Number.isNaN(num)) return '—';
  return Number(num).toFixed(dec);
};

function statusPill(text) {
  const isOk = text === 'MEMENUHI';
  return `<span class="status-pill ${isOk ? 'status-ok' : 'status-fail'}">${text}</span>`;
}

const openDrawers = new Set(['tekan-tbody:0', 'las-tbody:4']);

function renderRows(tbodyId, rows) {
  const tbody = document.getElementById(tbodyId);
  tbody.innerHTML = rows
    .map((r, idx) => {
      const key = `${tbodyId}:${idx}`;
      const isOpen = openDrawers.has(key);
      const valHtml = r.isStatus ? statusPill(r.val) : r.val;
      return `
        <tr>
          <td style="color:#64748b;font-family:'JetBrains Mono',monospace;font-size:0.78rem;">${idx + 1}</td>
          <td>
            <div class="param-title">${r.label}</div>
            <div class="param-meta">
              <button type="button" class="btn-rumus ${isOpen ? 'open' : ''}" data-key="${key}">
                ${isOpen ? 'Tutup ⌃' : 'Lihat Rumus ⌄'}
              </button>
              <span class="sni-ref-text">${r.ref || ''}</span>
            </div>
          </td>
          <td class="num-col">${valHtml}</td>
          <td style="color:#64748b;font-size:0.78rem;">${r.unit || ''}</td>
        </tr>
        <tr class="rumus-drawer-row ${isOpen ? 'open' : ''}" data-drawer="${key}">
          <td colspan="4" style="padding:0.25rem 0.9rem 0.75rem;">
            <div class="rumus-drawer">
              ${r.desc ? `<div class="rumus-desc">${r.desc}</div>` : ''}
              <div class="rumus-boxes">
                <div class="rumus-box-sym">
                  <div class="rumus-box-label">Persamaan Simbolik</div>
                  <div class="rumus-box-code">${r.sym || '—'}</div>
                </div>
                <div class="rumus-box-sub">
                  <div class="rumus-box-label">Substitusi Nilai (mm, kN, MPa)</div>
                  <div class="rumus-box-code">${r.sub || '—'}</div>
                </div>
              </div>
            </div>
          </td>
        </tr>`;
    })
    .join('');

  tbody.querySelectorAll('.btn-rumus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      const drawer = tbody.querySelector(`.rumus-drawer-row[data-drawer="${key}"]`);
      if (openDrawers.has(key)) {
        openDrawers.delete(key);
        btn.classList.remove('open');
        btn.textContent = 'Lihat Rumus ⌄';
        if (drawer) drawer.classList.remove('open');
      } else {
        openDrawers.add(key);
        btn.classList.add('open');
        btn.textContent = 'Tutup ⌃';
        if (drawer) drawer.classList.add('open');
      }
    });
  });
}

function renderSummary(containerId, { ok, title, desc, rRatio, rCap, capLabel }) {
  const el = document.getElementById(containerId);
  el.className = `summary-card ${ok ? 'ok' : 'fail'}`;
  el.innerHTML = `
    <div>
      <div class="summary-title">${title}</div>
      <div class="summary-desc">${desc}</div>
    </div>
    <div class="summary-metrics">
      <div class="metric-box">
        <div class="metric-label">${capLabel}</div>
        <div class="metric-val">${rCap}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Rasio P<sub>u</sub> / R<sub>r</sub></div>
        <div class="metric-val">${rRatio}</div>
      </div>
    </div>`;
}

// ==================== SVG MODELING ====================
function getActiveDims() {
  const H = val('t-H') || 300;
  const B = val('t-B') || 150;
  const tw = val('t-tw') || 6.5;
  const tf = val('t-tf') || 9;
  return { H, B, tw, tf };
}

function getMemberProfileInfo(role) {
  const sel = document.getElementById(`mp-${role}`);
  const key = sel ? sel.value : 'ACTIVE';
  if (key === 'ACTIVE' || !PROFILES[key]) {
    const d = getActiveDims();
    const profKey = document.getElementById('t-profile').value;
    const label = profKey === 'CUSTOM'
      ? `Custom ${fmt(d.H, 0)}×${fmt(d.B, 0)}×${d.tw}×${d.tf}`
      : (PROFILES[profKey]?.name || 'Custom');
    return { ...d, label };
  }
  const p = PROFILES[key];
  return { H: p.H, B: p.B, tw: p.tw, tf: p.tf, label: p.name };
}

// Custom Truss State
const customTruss = {
  mode: 'draw', // 'draw' | 'select' | 'erase'
  members: [],
  selectedNode: null,
  selectedMemberIdx: 0,
  seeded: false,
};

function seedCustomTruss(panels) {
  const m = [];
  for (let i = 0; i < panels; i++) {
    m.push({ a: { row: 'B', col: i }, b: { row: 'B', col: i + 1 } });
    m.push({ a: { row: 'T', col: i }, b: { row: 'T', col: i + 1 } });
  }
  for (let i = 0; i <= panels; i++) {
    m.push({ a: { row: 'T', col: i }, b: { row: 'B', col: i } });
  }
  for (let i = 0; i < panels; i++) {
    if (i < panels / 2) m.push({ a: { row: 'T', col: i }, b: { row: 'B', col: i + 1 } });
    else m.push({ a: { row: 'B', col: i }, b: { row: 'T', col: i + 1 } });
  }
  customTruss.members = m;
  customTruss.seeded = true;
  customTruss.selectedMemberIdx = Math.min(panels + Math.floor(panels / 2) - 1, m.length - 1);
}

function classifyCustomMember(m) {
  if (m.a.row === 'T' && m.b.row === 'T') return 'top';
  if (m.a.row === 'B' && m.b.row === 'B') return 'bottom';
  if (m.a.col === m.b.col) return 'vertical';
  return 'diagonal';
}

function sameNode(n1, n2) {
  return n1 && n2 && n1.row === n2.row && n1.col === n2.col;
}

function memberExists(a, b) {
  return customTruss.members.some(
    (m) => (sameNode(m.a, a) && sameNode(m.b, b)) || (sameNode(m.a, b) && sameNode(m.b, a))
  );
}

function drawTrussSVG(Lx, Pu, ok) {
  const svg = document.getElementById('svg-truss');
  const type = document.getElementById('m-truss-type').value;
  const panels = Math.max(2, Math.min(10, parseInt(document.getElementById('m-panels').value, 10) || 6));
  const Hmm = parseFloat(document.getElementById('m-height').value) || 4500;
  const activeMember = document.getElementById('m-member').value;

  const toolbar = document.getElementById('custom-truss-toolbar');
  if (toolbar) toolbar.style.display = type === 'custom' ? 'flex' : 'none';

  // Update member force nature note (Tekan vs Tarik)
  const noteEl = document.getElementById('member-force-note');
  if (noteEl) {
    let msg = '';
    if (activeMember === 'bottom') {
      msg = 'Catatan Rekayasa: Pada jembatan rangka sederhana dengan beban gravitasi, Batang Bawah umumnya menahan gaya TARIK (tab ini menghitung kapasitas Batang Tekan).';
    } else if (type === 'pratt' && activeMember === 'diagonal') {
      msg = 'Catatan Pratt Truss: Diagonal dalam umumnya menahan gaya TARIK (hanya portal ujung/diagonal tekan tertentu yang tertekan), sedangkan Vertikal menahan TEKAN.';
    } else if (type === 'howe' && activeMember === 'vertical') {
      msg = 'Catatan Howe Truss: Batang Vertikal umumnya menahan gaya TARIK, sedangkan Diagonal menahan TEKAN.';
    } else if (type === 'warren' && (activeMember === 'diagonal' || activeMember === 'vertical')) {
      msg = 'Catatan Warren Truss: Batang Diagonal bergantian menahan TEKAN dan TARIK tergantung posisinya terhadap tumpuan.';
    }
    noteEl.style.display = msg ? 'block' : 'none';
    noteEl.textContent = msg;
  }

  const spanM = ((panels * Lx) / 1000).toFixed(1);
  document.getElementById('m-total-span').textContent = spanM;

  const padX = 48;
  const W = 640 - 2 * padX;
  const yBot = 166;
  const yTop = Math.max(38, yBot - Math.min(110, (Hmm / (panels * Lx)) * W * 1.4));
  const dx = W / panels;

  const hlColor = ok ? '#0284c7' : '#dc2626';
  const midIdx = Math.floor(panels / 2);

  const profMap = {
    top: getMemberProfileInfo('top'),
    bottom: getMemberProfileInfo('bottom'),
    diagonal: getMemberProfileInfo('diagonal'),
    vertical: getMemberProfileInfo('vertical'),
  };
  const colorMap = {
    top: '#1e293b',
    bottom: '#334155',
    diagonal: '#94a3b8',
    vertical: '#64748b',
  };
  const sw = (H) => Math.max(2, Math.min(6, H / 75));

  let lines = '';
  let nodes = '';

  // Subtle bridge deck along bottom chord
  lines += `<rect x="${padX - 10}" y="${yBot - 2}" width="${W + 20}" height="5" fill="#cbd5e1" rx="2" />`;

  const nodeXY = (row, col) => ({
    x: padX + col * dx,
    y: row === 'T' ? yTop : yBot,
  });

  if (type === 'custom') {
    if (!customTruss.seeded && customTruss.members.length === 0) {
      seedCustomTruss(panels);
    }
    // Filter out members out of panel bounds if panels decreased
    customTruss.members = customTruss.members.filter((m) => m.a.col <= panels && m.b.col <= panels);

    customTruss.members.forEach((m, idx) => {
      const p1 = nodeXY(m.a.row, m.a.col);
      const p2 = nodeXY(m.b.row, m.b.col);
      const role = classifyCustomMember(m);
      const prof = profMap[role];
      const isHL = idx === customTruss.selectedMemberIdx;
      const strokeCol = isHL ? hlColor : colorMap[role];
      const strokeW = isHL ? sw(prof.H) + 2 : sw(prof.H);

      lines += `<line class="truss-member-hit" data-idx="${idx}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
      // Invisible wider hit area for easier clicking
      lines += `<line class="truss-member-hit" data-idx="${idx}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="transparent" stroke-width="12" />`;

      if (isHL) {
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        lines += `<text x="${mx}" y="${my - 8}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${hlColor}">Pu=${fmt(Pu, 0)} kN (${prof.label})</text>`;
      }
    });

    // Rubber-band preview line placeholder
    lines += `<line id="ct-preview-line" x1="0" y1="0" x2="0" y2="0" stroke="#0ea5e9" stroke-width="2.5" stroke-dasharray="5 4" style="display:none;pointer-events:none;" />`;
  } else {
    // Bottom chord
    for (let i = 0; i < panels; i++) {
      const x1 = padX + i * dx;
      const x2 = padX + (i + 1) * dx;
      const isHL = activeMember === 'bottom' && i === midIdx - 1;
      lines += `<line x1="${x1}" y1="${yBot}" x2="${x2}" y2="${yBot}" stroke="${isHL ? hlColor : '#334155'}" stroke-width="${isHL ? sw(profMap.bottom.H) + 2 : sw(profMap.bottom.H)}" />`;
      if (isHL) {
        const mx = (x1 + x2) / 2;
        lines += `<text x="${mx}" y="${yBot - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${hlColor}">Pu=${fmt(Pu, 0)} kN (${profMap.bottom.label})</text>`;
      }
    }

    // Top chord
    for (let i = 0; i < panels; i++) {
      const x1 = padX + i * dx;
      const x2 = padX + (i + 1) * dx;
      const isHL = activeMember === 'top' && i === midIdx - 1;
      lines += `<line x1="${x1}" y1="${yTop}" x2="${x2}" y2="${yTop}" stroke="${isHL ? hlColor : '#1e293b'}" stroke-width="${isHL ? sw(profMap.top.H) + 2 : sw(profMap.top.H)}" />`;
      if (isHL) {
        const mx = (x1 + x2) / 2;
        lines += `<text x="${mx}" y="${yTop - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${hlColor}">Pu=${fmt(Pu, 0)} kN (${profMap.top.label})</text>`;
      }
    }

    // Verticals & Diagonals
    for (let i = 0; i <= panels; i++) {
      const x = padX + i * dx;
      const isHLVert = activeMember === 'vertical' && i === midIdx;
      if (type !== 'warren' || i === 0 || i === panels) {
        lines += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBot}" stroke="${isHLVert ? hlColor : '#64748b'}" stroke-width="${isHLVert ? sw(profMap.vertical.H) + 2 : sw(profMap.vertical.H)}" />`;
        if (isHLVert) {
          lines += `<text x="${x + 6}" y="${(yTop + yBot) / 2}" font-size="10" font-weight="700" fill="${hlColor}">Pu=${fmt(Pu, 0)} kN</text>`;
        }
      }

      if (i < panels) {
        const xNext = padX + (i + 1) * dx;
        let xA = x, yA = yTop, xB = xNext, yB = yBot;
        if (type === 'pratt') {
          if (i < panels / 2) { xA = x; yA = yTop; xB = xNext; yB = yBot; }
          else { xA = x; yA = yBot; xB = xNext; yB = yTop; }
        } else if (type === 'howe') {
          if (i < panels / 2) { xA = x; yA = yBot; xB = xNext; yB = yTop; }
          else { xA = x; yA = yTop; xB = xNext; yB = yBot; }
        } else {
          if (i % 2 === 0) { xA = x; yA = yTop; xB = xNext; yB = yBot; }
          else { xA = x; yA = yBot; xB = xNext; yB = yTop; }
        }
        const isHLDiag = activeMember === 'diagonal' && i === 1;
        lines += `<line x1="${xA}" y1="${yA}" x2="${xB}" y2="${yB}" stroke="${isHLDiag ? hlColor : '#94a3b8'}" stroke-width="${isHLDiag ? sw(profMap.diagonal.H) + 2 : sw(profMap.diagonal.H)}" />`;
        if (isHLDiag) {
          lines += `<text x="${(xA + xB) / 2 + 6}" y="${(yA + yB) / 2 - 4}" font-size="10" font-weight="700" fill="${hlColor}">Pu=${fmt(Pu, 0)} kN</text>`;
        }
      }
    }
  }

  // Gusset nodes
  for (let i = 0; i <= panels; i++) {
    const x = padX + i * dx;
    if (type === 'custom') {
      const selT = sameNode(customTruss.selectedNode, { row: 'T', col: i });
      const selB = sameNode(customTruss.selectedNode, { row: 'B', col: i });
      nodes += `<circle class="truss-node-hit" data-row="T" data-col="${i}" cx="${x}" cy="${yTop}" r="${selT ? 7.5 : 5.5}" fill="${selT ? '#ea580c' : '#0f172a'}" stroke="#fff" stroke-width="1.5" />`;
      nodes += `<circle class="truss-node-hit" data-row="B" data-col="${i}" cx="${x}" cy="${yBot}" r="${selB ? 7.5 : 5.5}" fill="${selB ? '#ea580c' : '#0f172a'}" stroke="#fff" stroke-width="1.5" />`;
    } else {
      nodes += `<circle cx="${x}" cy="${yTop}" r="3.8" fill="#0f172a" />`;
      nodes += `<circle cx="${x}" cy="${yBot}" r="3.8" fill="#0f172a" />`;
    }
  }

  // Supports (Pin left, Roller right)
  const supLeft = `<polygon points="${padX},${yBot + 3} ${padX - 9},${yBot + 16} ${padX + 9},${yBot + 16}" fill="#334155" />`;
  const supRight = `<circle cx="${padX + W}" cy="${yBot + 10}" r="6.5" fill="none" stroke="#334155" stroke-width="2.5" /><line x1="${padX + W - 12}" y1="${yBot + 18}" x2="${padX + W + 12}" y2="${yBot + 18}" stroke="#334155" stroke-width="2.5" />`;

  // Dimension & Profile Legend
  const dimY = yBot + 31;
  const dimLine = `
    <line x1="${padX}" y1="${dimY}" x2="${padX + W}" y2="${dimY}" stroke="#475569" stroke-width="1.2" />
    <text x="${padX + W / 2}" y="${dimY + 13}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">Bentang = ${panels} × ${fmt(Lx / 1000, 2)} m = ${spanM} m | Tinggi H = ${fmt(Hmm / 1000, 2)} m</text>
    <text x="${padX + W / 2}" y="${dimY + 27}" text-anchor="middle" font-size="9.5" fill="#475569">Atas: ${profMap.top.label} | Bawah: ${profMap.bottom.label} | Diag: ${profMap.diagonal.label} | Vert: ${profMap.vertical.label}</text>
  `;

  svg.innerHTML = lines + nodes + supLeft + supRight + dimLine;

  if (type === 'custom') {
    bindCustomTrussEvents(svg, Lx, Hmm);
  }
}

function bindCustomTrussEvents(svg, Lx, Hmm) {
  let dragStart = null;

  const toSvgCoords = (evt) => {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  svg.querySelectorAll('.truss-node-hit').forEach((nodeEl) => {
    nodeEl.addEventListener('mousedown', (e) => {
      if (customTruss.mode !== 'draw') return;
      e.stopPropagation();
      const node = { row: nodeEl.dataset.row, col: parseInt(nodeEl.dataset.col, 10) };
      dragStart = { node, x: parseFloat(nodeEl.getAttribute('cx')), y: parseFloat(nodeEl.getAttribute('cy')) };

      if (customTruss.selectedNode && !sameNode(customTruss.selectedNode, node)) {
        if (!memberExists(customTruss.selectedNode, node)) {
          customTruss.members.push({ a: customTruss.selectedNode, b: node });
          customTruss.selectedMemberIdx = customTruss.members.length - 1;
        }
        customTruss.selectedNode = null;
        dragStart = null;
        calcTekan();
      } else {
        customTruss.selectedNode = node;
        const preview = svg.getElementById('ct-preview-line');
        if (preview) {
          preview.setAttribute('x1', dragStart.x);
          preview.setAttribute('y1', dragStart.y);
          preview.setAttribute('x2', dragStart.x);
          preview.setAttribute('y2', dragStart.y);
          preview.style.display = 'block';
        }
      }
    });

    nodeEl.addEventListener('mouseup', (e) => {
      if (customTruss.mode !== 'draw' || !dragStart) return;
      const target = { row: nodeEl.dataset.row, col: parseInt(nodeEl.dataset.col, 10) };
      if (!sameNode(dragStart.node, target)) {
        e.stopPropagation();
        if (!memberExists(dragStart.node, target)) {
          customTruss.members.push({ a: dragStart.node, b: target });
          customTruss.selectedMemberIdx = customTruss.members.length - 1;
        }
        customTruss.selectedNode = null;
        dragStart = null;
        calcTekan();
      }
    });
  });

  svg.onmousemove = (e) => {
    if (!dragStart || customTruss.mode !== 'draw') return;
    const preview = svg.getElementById('ct-preview-line');
    if (preview) {
      const p = toSvgCoords(e);
      preview.setAttribute('x2', p.x);
      preview.setAttribute('y2', p.y);
    }
  };

  svg.onmouseup = () => {
    if (dragStart) {
      dragStart = null;
      const preview = svg.getElementById('ct-preview-line');
      if (preview) preview.style.display = 'none';
      calcTekan();
    }
  };

  svg.querySelectorAll('.truss-member-hit').forEach((lineEl) => {
    lineEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(lineEl.dataset.idx, 10);
      if (customTruss.mode === 'erase') {
        customTruss.members.splice(idx, 1);
        if (customTruss.selectedMemberIdx >= customTruss.members.length) {
          customTruss.selectedMemberIdx = Math.max(0, customTruss.members.length - 1);
        }
        calcTekan();
      } else if (customTruss.mode === 'select') {
        customTruss.selectedMemberIdx = idx;
        const m = customTruss.members[idx];
        if (m) {
          const role = classifyCustomMember(m);
          document.getElementById('m-member').value = role;
          const dxMm = Math.abs(m.a.col - m.b.col) * Lx;
          const dyMm = m.a.row !== m.b.row ? Hmm : 0;
          const lenMm = Math.round(Math.hypot(dxMm, dyMm));
          if (lenMm > 0) {
            document.getElementById('t-Lx').value = lenMm;
            document.getElementById('t-Ly').value = lenMm;
          }
          const sel = document.getElementById(`mp-${role}`);
          if (sel && sel.value !== 'ACTIVE' && PROFILES[sel.value]) {
            document.getElementById('t-profile').value = sel.value;
            applyProfileToInputs(sel.value);
          }
        }
        calcTekan();
      }
    });
  });
}

function drawSectionSVG(profKey, Ag, rx, ry) {
  const svg = document.getElementById('svg-section');
  const d = getActiveDims();
  const label = profKey === 'CUSTOM'
    ? `Custom ${fmt(d.H, 0)}×${fmt(d.B, 0)}×${d.tw}×${d.tf}`
    : (PROFILES[profKey]?.name || 'Custom I-Section');
  document.getElementById('m-prof-label').textContent = label;

  const cx = 100, cy = 92;
  const scale = 115 / Math.max(d.H, d.B, 100);
  const h = d.H * scale;
  const b = d.B * scale;
  const tf = Math.max(4, Math.min(h / 3, d.tf * scale * 1.3));
  const tw = Math.max(3.5, Math.min(b / 3, d.tw * scale * 1.3));

  const xL = cx - b / 2, xR = cx + b / 2;
  const yT = cy - h / 2, yB = cy + h / 2;

  const path = `
    M ${xL} ${yT} H ${xR} V ${yT + tf} H ${cx + tw / 2}
    V ${yB - tf} H ${xR} V ${yB} H ${xL} V ${yB - tf}
    H ${cx - tw / 2} V ${yT + tf} H ${xL} Z
  `;

  svg.innerHTML = `
    <line x1="20" y1="${cy}" x2="180" y2="${cy}" stroke="#cbd5e1" stroke-dasharray="4 3" stroke-width="1.2" />
    <line x1="${cx}" y1="15" x2="${cx}" y2="170" stroke="#cbd5e1" stroke-dasharray="4 3" stroke-width="1.2" />
    <path d="${path}" fill="#0f4c81" fill-opacity="0.18" stroke="#0f4c81" stroke-width="2" />
    <text x="175" y="${cy - 4}" font-size="10" fill="#64748b">x</text>
    <text x="${cx + 5}" y="22" font-size="10" fill="#64748b">y</text>
    <text x="100" y="180" text-anchor="middle" font-size="9.8" fill="#475569">H=${fmt(d.H, 0)} B=${fmt(d.B, 0)} t1=${d.tw} t2=${d.tf} mm</text>
    <text x="100" y="195" text-anchor="middle" font-size="10" font-weight="600" fill="#0f4c81">Ag=${fmt(Ag, 0)} mm² | rx=${fmt(rx, 1)} | ry=${fmt(ry, 1)}</text>
  `;
}

function drawBucklingDiagram(Lx, Ly, Kx, Ky, klrx, klry, sumbuKlr, Pu) {
  document.getElementById('buckling-axis-badge').textContent = `Sumbu Kritis: ${sumbuKlr}`;

  // 1. Left: Section with critical axis highlighted
  const secSvg = document.getElementById('svg-buckling-sec');
  const d = getActiveDims();
  const cx = 90, cy = 88;
  const scale = 100 / Math.max(d.H, d.B, 100);
  const h = d.H * scale;
  const b = d.B * scale;
  const tf = Math.max(6, Math.min(h / 3, d.tf * scale * 1.4));
  const tw = Math.max(5, Math.min(b / 3, d.tw * scale * 1.4));
  const xL = cx - b / 2, xR = cx + b / 2;
  const yT = cy - h / 2, yB = cy + h / 2;
  const secPath = `M ${xL} ${yT} H ${xR} V ${yT + tf} H ${cx + tw / 2} V ${yB - tf} H ${xR} V ${yB} H ${xL} V ${yB - tf} H ${cx - tw / 2} V ${yT + tf} H ${xL} Z`;

  const xCrit = sumbuKlr === 'x';
  secSvg.innerHTML = `
    <line x1="18" y1="${cy}" x2="162" y2="${cy}" stroke="${xCrit ? '#c2410c' : '#94a3b8'}" stroke-dasharray="4 3" stroke-width="${xCrit ? 2.2 : 1.3}" />
    <line x1="${cx}" y1="14" x2="${cx}" y2="162" stroke="${!xCrit ? '#c2410c' : '#94a3b8'}" stroke-dasharray="4 3" stroke-width="${!xCrit ? 2.2 : 1.3}" />
    <path d="${secPath}" fill="#0f172a" />
    <text x="167" y="${cy + 3}" font-size="11" font-weight="${xCrit ? 700 : 500}" fill="${xCrit ? '#c2410c' : '#64748b'}">x</text>
    <text x="${cx}" y="175" text-anchor="middle" font-size="11" font-weight="${!xCrit ? 700 : 500}" fill="${!xCrit ? '#c2410c' : '#64748b'}">y</text>
  `;

  // 2. Right: Animated buckling curve
  const animSvg = document.getElementById('svg-buckling-anim');
  const colX = 48;
  const yTop = 32;
  const yBot = 158;
  const yMid = (yTop + yBot) / 2;
  const Lcrit = sumbuKlr === 'x' ? Lx : Ly;
  const KLcrit = sumbuKlr === 'x' ? Kx * Lx : Ky * Ly;

  animSvg.innerHTML = `
    <!-- Pu Force Arrow (Animated) -->
    <g class="pu-arrow-anim">
      <line x1="${colX}" y1="4" x2="${colX}" y2="20" stroke="#c2410c" stroke-width="2.5" />
      <polygon points="${colX},24 ${colX - 4.5},16 ${colX + 4.5},16" fill="#c2410c" />
      <text x="${colX + 10}" y="16" font-size="11" font-weight="700" fill="#c2410c">Pu = ${fmt(Pu, 0)} kN</text>
    </g>

    <!-- Top & Bottom Pin Supports -->
    <polygon points="${colX},${yTop} ${colX - 8},${yTop - 10} ${colX + 8},${yTop - 10}" fill="none" stroke="#0f172a" stroke-width="1.8" />
    <polygon points="${colX},${yBot} ${colX - 8},${yBot + 10} ${colX + 8},${yBot + 10}" fill="none" stroke="#0f172a" stroke-width="1.8" />
    <line x1="${colX - 11}" y1="${yBot + 13}" x2="${colX + 11}" y2="${yBot + 13}" stroke="#0f172a" stroke-width="1.8" />

    <!-- Dashed undeformed centerline & extension lines -->
    <line x1="${colX}" y1="${yTop}" x2="${colX}" y2="${yBot}" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1.4" />
    <line x1="${colX + 12}" y1="${yTop}" x2="${colX + 95}" y2="${yTop}" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1.2" />
    <line x1="${colX + 12}" y1="${yBot}" x2="${colX + 95}" y2="${yBot}" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1.2" />

    <!-- Animated Buckling Curve -->
    <path fill="none" stroke="#c2410c" stroke-width="3" stroke-linecap="round"
      d="M ${colX} ${yTop} Q ${colX + 26} ${yMid} ${colX} ${yBot}">
      <animate attributeName="d"
        values="M ${colX} ${yTop} Q ${colX + 4} ${yMid} ${colX} ${yBot};
                M ${colX} ${yTop} Q ${colX + 34} ${yMid} ${colX} ${yBot};
                M ${colX} ${yTop} Q ${colX + 4} ${yMid} ${colX} ${yBot}"
        dur="2.4s" repeatCount="indefinite" />
    </path>

    <!-- Dimension Arrow & Label -->
    <line x1="${colX + 76}" y1="${yTop + 3}" x2="${colX + 76}" y2="${yBot - 3}" stroke="#0f172a" stroke-width="1.3" />
    <polygon points="${colX + 76},${yTop} ${colX + 73},${yTop + 7} ${colX + 79},${yTop + 7}" fill="#0f172a" />
    <polygon points="${colX + 76},${yBot} ${colX + 73},${yBot - 7} ${colX + 79},${yBot - 7}" fill="#0f172a" />
    <rect x="${colX + 38}" y="${yMid - 14}" width="78" height="28" rx="5" fill="#ffffff" stroke="#334155" stroke-width="1.2" />
    <text x="${colX + 77}" y="${yMid - 2}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">L${sumbuKlr}=${fmt(Lcrit, 1)}</text>
    <text x="${colX + 77}" y="${yMid + 9}" text-anchor="middle" font-size="8.5" fill="#64748b">mm</text>
  `;

  // 3. Info Box
  document.getElementById('buckling-info-box').innerHTML = `
    <div>Lx = ${fmt(Lx, 1)} mm</div>
    <div>Ly = ${fmt(Ly, 1)} mm</div>
    <div class="hl-crit">KL${sumbuKlr} = ${fmt(KLcrit, 1)} mm</div>
    <hr />
    <div class="${xCrit ? 'hl-crit' : ''}">KL/rx = ${fmt(klrx, 1)}</div>
    <div class="${!xCrit ? 'hl-crit' : ''}">KL/ry = ${fmt(klry, 1)}</div>
  `;
}

function drawBautSVG(nr, e, p, g, b, d, Pu, ok) {
  const svg = document.getElementById('svg-baut');
  const plateColor = ok ? '#0284c7' : '#dc2626';
  const totalLen = Math.max(e + (nr - 1) * p + 40, 140);
  const scaleX = Math.min(1.6, 330 / totalLen);
  const scaleY = Math.min(0.7, 130 / Math.max(b, 150));

  const px0 = 130;
  const pyMid = 105;
  const plateH = b * scaleY;
  const plateW = totalLen * scaleX;
  const py0 = pyMid - plateH / 2;

  let bolts = '';
  const rowXs = [];
  for (let r = 0; r < nr; r++) {
    rowXs.push(px0 + plateW - (e + r * p) * scaleX);
  }
  const yTopBolt = pyMid - (g / 2) * scaleY;
  const yBotBolt = pyMid + (g / 2) * scaleY;
  const rBolt = Math.max(4.5, (d / 2) * scaleX * 0.75);

  // Block shear dashed path
  const xInner = rowXs[rowXs.length - 1];
  const bsPath = `
    <polyline points="${px0 + plateW},${yTopBolt} ${xInner},${yTopBolt} ${xInner},${yBotBolt} ${px0 + plateW},${yBotBolt}"
      fill="rgba(239, 68, 68, 0.1)" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="5 3" />
  `;

  rowXs.forEach((bx) => {
    bolts += `<circle cx="${bx}" cy="${yTopBolt}" r="${rBolt}" fill="#1e293b" stroke="#fff" stroke-width="1.5" />`;
    bolts += `<circle cx="${bx}" cy="${yBotBolt}" r="${rBolt}" fill="#1e293b" stroke="#fff" stroke-width="1.5" />`;
  });

  svg.innerHTML = `
    <!-- Plate -->
    <rect x="${px0}" y="${py0}" width="${plateW}" height="${plateH}" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="2" />
    ${bsPath}
    ${bolts}
    <!-- Force Arrows -->
    <line x1="45" y1="${pyMid}" x2="${px0 - 6}" y2="${pyMid}" stroke="${plateColor}" stroke-width="3" />
    <polygon points="${px0 - 115},${pyMid} ${px0 - 102},${pyMid - 5} ${px0 - 102},${pyMid + 5}" fill="${plateColor}" />
    <text x="85" y="${pyMid - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${plateColor}">Pu = ${fmt(Pu, 0)} kN</text>
    <!-- Labels -->
    <text x="${px0 + plateW / 2}" y="${py0 - 10}" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">
      Susunan 2 × ${nr} Baut (d=${d} mm) | e=${e} mm, p=${p} mm, g=${g} mm
    </text>
    <text x="${px0 + plateW / 2}" y="${py0 + plateH + 18}" text-anchor="middle" font-size="10.5" fill="#ef4444">
      --- Jalur Geser Blok (Lg = ${fmt(e + (nr - 1) * p, 0)} mm) | Lebar Pelat b = ${b} mm
    </text>
  `;
}

function drawLasSVG(L, w, t, Pu, ok) {
  const svg = document.getElementById('svg-las');
  const weldColor = ok ? '#16a34a' : '#dc2626';
  const lDraw = Math.min(220, Math.max(90, L * 1.1));
  const xStart = 210;
  const yMid = 95;
  const pH = 74;

  svg.innerHTML = `
    <!-- Base Plate -->
    <rect x="130" y="${yMid - 52}" width="340" height="104" rx="3" fill="#f1f5f9" stroke="#64748b" stroke-width="2" />
    <!-- Gusset / Attached Plate -->
    <rect x="${xStart}" y="${yMid - pH / 2}" width="${lDraw + 70}" height="${pH}" fill="#cbd5e1" stroke="#334155" stroke-width="2" />
    <!-- Top & Bottom Fillet Welds -->
    <rect x="${xStart}" y="${yMid - pH / 2 - 7}" width="${lDraw}" height="7" fill="${weldColor}" rx="1.5" />
    <rect x="${xStart}" y="${yMid + pH / 2}" width="${lDraw}" height="7" fill="${weldColor}" rx="1.5" />
    <!-- Force Arrow -->
    <line x1="45" y1="${yMid}" x2="124" y2="${yMid}" stroke="#0f4c81" stroke-width="3" />
    <line x1="${xStart + lDraw + 75}" y1="${yMid}" x2="${xStart + lDraw + 135}" y2="${yMid}" stroke="#0f4c81" stroke-width="3" />
    <text x="85" y="${yMid - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f4c81">Pu = ${fmt(Pu, 0)} kN</text>
    <!-- Labels -->
    <text x="${xStart + lDraw / 2}" y="${yMid - pH / 2 - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="${weldColor}">
      Las Sudut L = ${L} mm, w = ${w} mm (a = ${fmt(0.707 * w, 2)} mm)
    </text>
    <text x="${xStart + lDraw / 2}" y="${yMid + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">
      Pelat t = ${t} mm
    </text>
  `;
}

// ==================== 1. BATANG TEKAN ====================
function calcTekan() {
  const Pu = val('t-Pu'), Ag = val('t-Ag'), Fy = val('t-Fy'), E = val('t-E');
  const Lx = val('t-Lx'), Ly = val('t-Ly'), Kx = val('t-Kx'), Ky = val('t-Ky');
  const rx = val('t-rx'), ry = val('t-ry');
  const klrLimit = val('t-klr-max'), phiC = val('t-phi-c');

  if ([Pu, Ag, Fy, E, Lx, Ly, Kx, Ky, rx, ry, klrLimit, phiC].some(Number.isNaN)) return;

  const klrx = (Kx * Lx) / rx;
  const klry = (Ky * Ly) / ry;
  const sumbuKlr = klrx >= klry ? 'x' : 'y';
  const klrMax = Math.max(klrx, klry);
  const cekKlr = klrMax <= klrLimit ? 'MEMENUHI' : 'TIDAK MEMENUHI';

  const Po = (Fy * Ag) / 1000;

  const Fex = (Math.PI ** 2 * E) / (klrx ** 2);
  const Pex = (Fex * Ag) / 1000;
  const ratioX = Po / Pex;
  const Fcrx = ratioX <= 2.25 ? Math.pow(0.658, ratioX) * Fy : 0.877 * Fex;
  const phiPnx = (phiC * Fcrx * Ag) / 1000;

  const Fey = (Math.PI ** 2 * E) / (klry ** 2);
  const Pey = (Fey * Ag) / 1000;
  const ratioY = Po / Pey;
  const Fcry = ratioY <= 2.25 ? Math.pow(0.658, ratioY) * Fy : 0.877 * Fey;
  const phiPny = (phiC * Fcry * Ag) / 1000;

  const sumbuKuat = phiPnx <= phiPny ? 'x' : 'y';
  const phiPn = Math.min(phiPnx, phiPny);
  const PnCtrl = ((sumbuKuat === 'x' ? Fcrx : Fcry) * Ag) / 1000;
  const ratioPu = Pu / phiPn;
  const kesimpulan = klrMax <= klrLimit && ratioPu <= 1 ? 'MEMENUHI' : 'TIDAK MEMENUHI';

  const dDims = getActiveDims();
  const profKey = document.getElementById('t-profile').value;
  appState.tekan = {
    profileName: profKey === 'CUSTOM'
      ? `Custom ${fmt(dDims.H, 0)}×${fmt(dDims.B, 0)}×${dDims.tw}×${dDims.tf}`
      : (PROFILES[profKey]?.name || 'Custom I-Section'),
    Pu, Ag, Fy, E, Lx, Ly, Kx, Ky, rx, ry, klrLimit, phiC,
    klrx, klry, sumbuKlr, klrMax, cekKlr, Po,
    Fex, Pex, ratioX, Fcrx, phiPnx,
    Fey, Pey, ratioY, Fcry, phiPny,
    sumbuKuat, phiPn, PnCtrl, ratioPu, kesimpulan
  };

  renderSummary('tekan-summary', {
    ok: kesimpulan === 'MEMENUHI',
    title: `Status Batang Tekan: ${kesimpulan}`,
    desc: `Sumbu ${sumbuKuat} mengontrol; KL/r = ${fmt(klrMax)} (${cekKlr} batas ${fmt(klrLimit, 0)}).`,
    capLabel: 'φc Pn',
    rCap: `${fmt(phiPn)} kN`,
    rRatio: fmt(ratioPu, 3),
  });

  renderRows('tekan-tbody', [
    { label: 'KL/r sumbu x', val: fmt(klrx), unit: '—', ref: 'SNI 9393:2025 §9.3', desc: 'Rasio kelangsingan batang terhadap sumbu kuat x.', sym: 'KL/r x = (Kx × Lx) / rx', sub: `KL/r x = (${fmt(Kx)} × ${fmt(Lx, 0)}) / ${fmt(rx)} = ${fmt(klrx)}` },
    { label: 'KL/r sumbu y', val: fmt(klry), unit: '—', ref: 'SNI 9393:2025 §9.3', desc: 'Rasio kelangsingan batang terhadap sumbu lemah y.', sym: 'KL/r y = (Ky × Ly) / ry', sub: `KL/r y = (${fmt(Ky)} × ${fmt(Ly, 0)}) / ${fmt(ry)} = ${fmt(klry)}` },
    { label: 'Sumbu KL/r terbesar', val: sumbuKlr, unit: '—', ref: 'Hasil kalkulasi', desc: 'Identifikasi sumbu dengan kelangsingan maksimum.', sym: 'Sumbu Kritis = (KL/rx ≥ KL/ry ? x : y)', sub: `KL/rx (${fmt(klrx)}) vs KL/ry (${fmt(klry)}) → Sumbu ${sumbuKlr}` },
    { label: 'KL/r maksimum', val: fmt(klrMax), unit: '—', ref: 'SNI 9393:2025 §9.3', desc: 'Nilai kelangsingan terbesar untuk diperiksa terhadap batas.', sym: 'KL/r maks = maks(KL/rx ; KL/ry)', sub: `maks (${fmt(klrx)} ; ${fmt(klry)}) = ${fmt(klrMax)}` },
    { label: 'Pemeriksaan batas kelangsingan', val: cekKlr, isStatus: true, ref: 'SNI 9393:2025 §9.3', desc: 'Syarat kelangsingan maksimum anggota utama tekan.', sym: 'KL/r maks ≤ Batas KL/r', sub: `${fmt(klrMax)} ≤ ${fmt(klrLimit, 0)} → ${cekKlr}` },
    { label: 'Po = Fy Ag', val: fmt(Po), unit: 'kN', ref: 'SNI 9393:2025 §9.4.1.1', desc: 'Kapasitas leleh tekan nominal penampang bruto.', sym: 'Po = Fy × Ag / 1000', sub: `Po = ${fmt(Fy, 0)} × ${fmt(Ag, 0)} / 1000 = ${fmt(Po)} kN` },
    { label: 'Fe,x', val: fmt(Fex), unit: 'MPa', ref: 'SNI 9393:2025 §9.4.1.2, Eq. 31', desc: 'Tegangan tekuk elastis Euler terhadap sumbu x.', sym: 'Fe,x = π² × E / (KL/rx)²', sub: `Fe,x = π² × ${fmt(E, 0)} / ${fmt(klrx)}² = ${fmt(Fex)} MPa` },
    { label: 'Pe,x', val: fmt(Pex), unit: 'kN', ref: 'SNI 9393:2025 §9.4.1.2, Eq. 31', desc: 'Beban tekuk elastis Euler terhadap sumbu x.', sym: 'Pe,x = Fe,x × Ag / 1000', sub: `Pe,x = ${fmt(Fex)} × ${fmt(Ag, 0)} / 1000 = ${fmt(Pex)} kN` },
    { label: 'Po / Pe,x', val: fmt(ratioX, 3), unit: '—', ref: 'SNI 9393:2025 §9.4.1.1', desc: 'Rasio pemilih cabang rumus tekuk inelastis atau elastis (sumbu x).', sym: 'Rasio x = Po / Pe,x', sub: `${fmt(Po)} / ${fmt(Pex)} = ${fmt(ratioX, 3)}` },
    { label: 'Fcr,x', val: fmt(Fcrx), unit: 'MPa', ref: 'SNI 9393:2025 §9.4.1.1, Eq. 30', desc: 'Tegangan kritis tekuk lentur sumbu x.', sym: ratioX <= 2.25 ? 'Jika Po/Pe ≤ 2,25: Fcr,x = 0,658^(Po/Pe,x) × Fy' : 'Jika Po/Pe > 2,25: Fcr,x = 0,877 × Fe,x', sub: ratioX <= 2.25 ? `0,658^${fmt(ratioX, 3)} × ${fmt(Fy, 0)} = ${fmt(Fcrx)} MPa` : `0,877 × ${fmt(Fex)} = ${fmt(Fcrx)} MPa` },
    { label: 'φc Pn,x', val: fmt(phiPnx), unit: 'kN', ref: 'SNI 9393:2025 §9.2.1', desc: 'Ketahanan tekan rencana sumbu x.', sym: 'φc Pn,x = φc × Fcr,x × Ag / 1000', sub: `${fmt(phiC)} × ${fmt(Fcrx)} × ${fmt(Ag, 0)} / 1000 = ${fmt(phiPnx)} kN` },
    { label: 'Fe,y', val: fmt(Fey), unit: 'MPa', ref: 'SNI 9393:2025 §9.4.1.2, Eq. 31', desc: 'Tegangan tekuk elastis Euler terhadap sumbu y.', sym: 'Fe,y = π² × E / (KL/ry)²', sub: `Fe,y = π² × ${fmt(E, 0)} / ${fmt(klry)}² = ${fmt(Fey)} MPa` },
    { label: 'Pe,y', val: fmt(Pey), unit: 'kN', ref: 'SNI 9393:2025 §9.4.1.2, Eq. 31', desc: 'Beban tekuk elastis Euler terhadap sumbu y.', sym: 'Pe,y = Fe,y × Ag / 1000', sub: `Pe,y = ${fmt(Fey)} × ${fmt(Ag, 0)} / 1000 = ${fmt(Pey)} kN` },
    { label: 'Po / Pe,y', val: fmt(ratioY, 3), unit: '—', ref: 'SNI 9393:2025 §9.4.1.1', desc: 'Rasio pemilih cabang rumus tekuk inelastis atau elastis (sumbu y).', sym: 'Rasio y = Po / Pe,y', sub: `${fmt(Po)} / ${fmt(Pey)} = ${fmt(ratioY, 3)}` },
    { label: 'Fcr,y', val: fmt(Fcry), unit: 'MPa', ref: 'SNI 9393:2025 §9.4.1.1, Eq. 30', desc: 'Tegangan kritis tekuk lentur sumbu y.', sym: ratioY <= 2.25 ? 'Jika Po/Pe ≤ 2,25: Fcr,y = 0,658^(Po/Pe,y) × Fy' : 'Jika Po/Pe > 2,25: Fcr,y = 0,877 × Fe,y', sub: ratioY <= 2.25 ? `0,658^${fmt(ratioY, 3)} × ${fmt(Fy, 0)} = ${fmt(Fcry)} MPa` : `0,877 × ${fmt(Fey)} = ${fmt(Fcry)} MPa` },
    { label: 'φc Pn,y', val: fmt(phiPny), unit: 'kN', ref: 'SNI 9393:2025 §9.2.1', desc: 'Ketahanan tekan rencana sumbu y.', sym: 'φc Pn,y = φc × Fcr,y × Ag / 1000', sub: `${fmt(phiC)} × ${fmt(Fcry)} × ${fmt(Ag, 0)} / 1000 = ${fmt(phiPny)} kN` },
    { label: 'Sumbu kekuatan pengontrol', val: sumbuKuat, unit: '—', ref: 'Hasil kalkulasi', desc: 'Sumbu dengan ketahanan tekan rencana terkecil.', sym: 'Sumbu = (φcPn,x ≤ φcPn,y ? x : y)', sub: `min(${fmt(phiPnx)} ; ${fmt(phiPny)}) → Sumbu ${sumbuKuat}` },
    { label: 'Ketahanan tekan rencana, φcPn', val: fmt(phiPn), unit: 'kN', ref: 'SNI 9393:2025 §9.2.1', desc: 'Kapasitas tekan rencana yang mengontrol.', sym: 'φcPn = min(φcPn,x ; φcPn,y)', sub: `min(${fmt(phiPnx)} ; ${fmt(phiPny)}) = ${fmt(phiPn)} kN` },
    { label: 'Kapasitas tekan nominal, Pn', val: fmt(PnCtrl), unit: 'kN', ref: 'SNI 9393:2025 §9.4.1.1', desc: 'Kapasitas tekan nominal pada sumbu pengontrol.', sym: 'Pn = Fcr,ctrl × Ag / 1000', sub: `${fmt(sumbuKuat === 'x' ? Fcrx : Fcry)} × ${fmt(Ag, 0)} / 1000 = ${fmt(PnCtrl)} kN` },
    { label: 'Rasio Pu / φcPn', val: fmt(ratioPu, 3), unit: '—', ref: 'Demand / Capacity', desc: 'Perbandingan gaya aksial terfaktor terhadap ketahanan rencana.', sym: 'DCR = Pu / φcPn', sub: `${fmt(Pu)} / ${fmt(phiPn)} = ${fmt(ratioPu, 3)}` },
    { label: 'Kesimpulan Batang', val: kesimpulan, isStatus: true, ref: 'SNI 9393:2025 §9.3; §9.2.1', desc: 'Evaluasi gabungan syarat kelangsingan dan kekuatan tekan.', sym: 'Memenuhi jika (KL/r maks ≤ Batas) dan (Pu/φcPn ≤ 1,0)', sub: `KL/r=${fmt(klrMax)}≤${klrLimit} & DCR=${fmt(ratioPu, 3)}≤1,0 → ${kesimpulan}` },
  ]);

  drawTrussSVG(Lx, Pu, kesimpulan === 'MEMENUHI');
  drawSectionSVG(document.getElementById('t-profile').value, Ag, rx, ry);
  drawBucklingDiagram(Lx, Ly, Kx, Ky, klrx, klry, sumbuKlr, Pu);
  renderReport();
}

// ==================== 2. SAMBUNGAN BAUT ====================
function calcBaut() {
  const Pu = val('b-Pu'), d = val('b-d'), Ab = val('b-Ab'), Fub = val('b-Fub');
  const Ns = val('b-Ns'), dh = val('b-dh'), t = val('b-t'), Fy = val('b-Fy');
  const Fu = val('b-Fu'), b = val('b-b'), g = val('b-g'), e = val('b-e');
  const p = val('b-p'), nr = val('b-nr'), emin = val('b-emin');

  const phiS = val('b-phi-s'), phiBb = val('b-phi-bb'), phiBs = val('b-phi-bs');
  const phiY = val('b-phi-y'), phiU = val('b-phi-u'), U = val('b-U');

  if ([Pu, d, Ab, Fub, Ns, dh, t, Fy, Fu, b, g, e, p, nr, phiS, phiBb, phiBs, phiY, phiU, U].some(Number.isNaN)) return;

  const nCol = 2;
  const nBaut = nCol * nr;
  const Rn = (0.45 * Ab * Fub * Ns) / 1000;
  const phiRn = phiS * Rn;
  const nMin = Math.ceil(Pu / phiRn);
  const phiRnGrup = nBaut * phiRn;

  const cekP = p >= 3 * d ? 'MEMENUHI' : 'TIDAK MEMENUHI';
  const cekG = g >= 3 * d ? 'MEMENUHI' : 'TIDAK MEMENUHI';
  const Lce = e - dh / 2;
  const Lcp = p - dh;
  const cekE = Number.isNaN(emin) ? 'ISI e_min' : e >= emin ? 'MEMENUHI' : 'TIDAK MEMENUHI';

  const bearUjung = (Lce >= 2 * d ? 2.4 * d * t * Fu : 1.2 * Lce * t * Fu) / 1000;
  const bearInt = (Lcp >= 2 * d ? 2.4 * d * t * Fu : 1.2 * Lcp * t * Fu) / 1000;
  const bearUjungLim = Math.min(bearUjung, Rn);
  const bearIntLim = Math.min(bearInt, Rn);
  const phiTumpuGrup = phiBb * (nCol * bearUjungLim + nCol * (nr - 1) * bearIntLim);

  const Ag = b * t;
  const An = (b - 2 * dh) * t;
  const Ane = Math.min(U * An, 0.85 * Ag);
  const phiLeleh = (phiY * Fy * Ag) / 1000;
  const phiFraktur = (phiU * Fu * Ane) / 1000;

  const Lg = e + (nr - 1) * p;
  const Avg = nCol * Lg * t;
  const Avn = nCol * (Lg - (nr - 0.5) * dh) * t;
  const Atn = (g - dh) * t;

  const bsFraktur = (phiBs * 1.0 * (0.58 * Fu * Avn + 1.0 * Fu * Atn)) / 1000;
  const bsLeleh = (phiBs * 1.0 * (0.58 * Fy * Avg + 1.0 * Fu * Atn)) / 1000;
  const phiBsCtrl = Math.min(bsFraktur, bsLeleh);

  const Rr = Math.min(phiRnGrup, phiTumpuGrup, phiLeleh, phiFraktur, phiBsCtrl);
  const ratio = Pu / Rr;
  let mode = 'Geser blok';
  if (Rr === phiRnGrup) mode = 'Geser baut';
  else if (Rr === phiTumpuGrup) mode = 'Tumpu lubang';
  else if (Rr === phiLeleh) mode = 'Leleh bruto pelat';
  else if (Rr === phiFraktur) mode = 'Fraktur neto pelat';

  const cekGeo = cekP === 'MEMENUHI' && cekG === 'MEMENUHI' && cekE === 'MEMENUHI';
  const kesimpulan = cekGeo && ratio <= 1 ? 'MEMENUHI' : 'TIDAK MEMENUHI';

  appState.baut = {
    Pu, d, Ab, Fub, Ns, dh, t, Fy, Fu, b, g, e, p, nr, emin,
    phiS, phiBb, phiBs, phiY, phiU, U,
    nBaut, Rn, phiRn, nMin, phiRnGrup, cekP, cekG, Lce, Lcp, cekE, cekGeo,
    bearUjung, bearInt, bearUjungLim, bearIntLim, phiTumpuGrup,
    Ag, An, Ane, phiLeleh, phiFraktur, Lg, Avg, Avn, Atn,
    bsFraktur, bsLeleh, phiBsCtrl, Rr, ratio, mode, kesimpulan
  };

  renderSummary('baut-summary', {
    ok: kesimpulan === 'MEMENUHI',
    title: `Status Sambungan Baut: ${kesimpulan}`,
    desc: `Mode pengontrol: ${mode}; susunan ${nBaut} baut (2 × ${nr} baris); syarat geometri ${cekGeo ? 'MEMENUHI' : 'TIDAK MEMENUHI'}.`,
    capLabel: 'Kapasitas Rr',
    rCap: `${fmt(Rr)} kN`,
    rRatio: fmt(ratio, 3),
  });

  renderRows('baut-tbody', [
    { label: 'Jumlah baut usulan (2 × nr)', val: fmt(nBaut, 0), unit: 'buah', ref: 'Geometri 2 × nr', desc: 'Total baut pada dua kolom paralel.', sym: 'n = 2 × nr', sub: `n = 2 × ${nr} = ${nBaut} baut` },
    { label: 'Kuat geser nominal per baut, Rn', val: fmt(Rn), unit: 'kN', ref: 'SNI 9393:2025 §13.2.7, Eq. 381', desc: 'Kuat geser nominal satu baut dengan ulir pada bidang geser.', sym: 'Rn = 0,45 × Ab × Fub × Ns / 1000', sub: `Rn = 0,45 × ${Ab} × ${Fub} × ${Ns} / 1000 = ${fmt(Rn)} kN` },
    { label: 'Kuat geser rencana per baut, φRn', val: fmt(phiRn), unit: 'kN', ref: 'SNI 9393:2025 §5.4.2', desc: 'Kuat geser rencana per baut.', sym: 'φRn = φs × Rn', sub: `φRn = ${fmt(phiS)} × ${fmt(Rn)} = ${fmt(phiRn)} kN` },
    { label: 'Jumlah minimum baut dari geser', val: fmt(nMin, 0), unit: 'buah', ref: 'Kebutuhan Baut', desc: 'Pembulatan ke atas kebutuhan jumlah baut dari geser.', sym: 'n_min = ceil(Pu / φRn)', sub: `ceil(${Pu} / ${fmt(phiRn)}) = ${nMin} baut` },
    { label: 'Kuat geser kelompok baut', val: fmt(phiRnGrup), unit: 'kN', ref: 'SNI 9393:2025 §13.2.7', desc: 'Kapasitas geser total seluruh baut.', sym: 'φRn,grup = n × φRn', sub: `${nBaut} × ${fmt(phiRn)} = ${fmt(phiRnGrup)} kN` },
    { label: 'Pemeriksaan spasi baris, p ≥ 3d', val: cekP, isStatus: true, ref: 'SNI 9393:2025 §13.2.6.1', desc: 'Spasi antarbaris baut searah gaya minimum 3d.', sym: 'p ≥ 3 × d', sub: `p = ${p} mm ≥ 3 × ${d} = ${3 * d} mm → ${cekP}` },
    { label: 'Pemeriksaan spasi kolom, g ≥ 3d', val: cekG, isStatus: true, ref: 'SNI 9393:2025 §13.2.6.1', desc: 'Spasi antarkolom baut melintang gaya minimum 3d.', sym: 'g ≥ 3 × d', sub: `g = ${g} mm ≥ 3 × ${d} = ${3 * d} mm → ${cekG}` },
    { label: 'Jarak bebas ujung, Lc,e', val: fmt(Lce), unit: 'mm', ref: 'SNI 9393:2025 §13.2.9', desc: 'Jarak bersih dari tepi lubang baut ujung ke tepi pelat.', sym: 'Lc,e = e − dh / 2', sub: `Lc,e = ${e} − ${dh}/2 = ${fmt(Lce)} mm` },
    { label: 'Jarak bebas antarlubang, Lc,p', val: fmt(Lcp), unit: 'mm', ref: 'SNI 9393:2025 §13.2.9', desc: 'Jarak bersih antar tepi lubang baut sejajar gaya.', sym: 'Lc,p = p − dh', sub: `Lc,p = ${p} − ${dh} = ${fmt(Lcp)} mm` },
    { label: 'Pemeriksaan jarak tepi, e ≥ e_min', val: cekE, isStatus: true, ref: 'SNI 9393:2025 §13.2.6.5', desc: 'Pemeriksaan jarak tepi terhadap syarat Tabel 19.', sym: 'e ≥ e_min', sub: `e = ${e} mm ≥ ${emin} mm → ${cekE}` },
    { label: 'Bearing nominal baut ujung', val: fmt(bearUjung), unit: 'kN/baut', ref: 'SNI 9393:2025 §13.2.9, Eq. 383–384', desc: 'Kuat tumpu nominal baut pada baris ujung.', sym: Lce >= 2 * d ? 'Lc,e ≥ 2d → Rn,b = 2,4 × d × t × Fu / 1000' : 'Lc,e < 2d → Rn,b = 1,2 × Lc,e × t × Fu / 1000', sub: Lce >= 2 * d ? `2,4 × ${d} × ${t} × ${Fu} / 1000 = ${fmt(bearUjung)} kN` : `1,2 × ${fmt(Lce)} × ${t} × ${Fu} / 1000 = ${fmt(bearUjung)} kN` },
    { label: 'Bearing nominal baut interior', val: fmt(bearInt), unit: 'kN/baut', ref: 'SNI 9393:2025 §13.2.9, Eq. 383–384', desc: 'Kuat tumpu nominal baut pada baris interior.', sym: Lcp >= 2 * d ? 'Lc,p ≥ 2d → Rn,b = 2,4 × d × t × Fu / 1000' : 'Lc,p < 2d → Rn,b = 1,2 × Lc,p × t × Fu / 1000', sub: Lcp >= 2 * d ? `2,4 × ${d} × ${t} × ${Fu} / 1000 = ${fmt(bearInt)} kN` : `1,2 × ${fmt(Lcp)} × ${t} × ${Fu} / 1000 = ${fmt(bearInt)} kN` },
    { label: 'Bearing terbatasi (ujung / interior)', val: `${fmt(bearUjungLim)} / ${fmt(bearIntLim)}`, unit: 'kN', ref: 'SNI 9393:2025 §13.2.9', desc: 'Kuat tumpu dibatasi tidak melampaui kuat geser nominal baut.', sym: 'Rn,lim = min(Rn,bearing ; Rn,geser)', sub: `Ujung: min(${fmt(bearUjung)};${fmt(Rn)})=${fmt(bearUjungLim)} | Int: min(${fmt(bearInt)};${fmt(Rn)})=${fmt(bearIntLim)} kN` },
    { label: 'Kuat tumpu rencana kelompok', val: fmt(phiTumpuGrup), unit: 'kN', ref: 'SNI 9393:2025 §5.4.2; §13.2.9', desc: 'Total ketahanan tumpu rencana seluruh baut.', sym: 'φRr,tumpu = φbb × (2×Rn,ujung + 2×(nr−1)×Rn,int)', sub: `${fmt(phiBb)} × (2×${fmt(bearUjungLim)} + ${2 * (nr - 1)}×${fmt(bearIntLim)}) = ${fmt(phiTumpuGrup)} kN` },
    { label: 'Luas bruto / neto / efektif pelat', val: `${fmt(Ag, 0)} / ${fmt(An, 0)} / ${fmt(Ane, 0)}`, unit: 'mm²', ref: 'SNI 9393:2025 §13.5.2', desc: 'Penampang pelat buhul dengan pengurangan 2 lubang.', sym: 'Ag = b×t ; An = (b−2dh)×t ; Ane = min(U×An ; 0,85×Ag)', sub: `Ag=${fmt(Ag, 0)} ; An=${fmt(An, 0)} ; Ane=${fmt(Ane, 0)} mm²` },
    { label: 'Kuat leleh bruto pelat', val: fmt(phiLeleh), unit: 'kN', ref: 'SNI 9393:2025 §13.5.2', desc: 'Ketahanan leleh penampang bruto pelat.', sym: 'φRn,y = φy × Fy × Ag / 1000', sub: `${fmt(phiY)} × ${Fy} × ${fmt(Ag, 0)} / 1000 = ${fmt(phiLeleh)} kN` },
    { label: 'Kuat fraktur neto pelat', val: fmt(phiFraktur), unit: 'kN', ref: 'SNI 9393:2025 §13.5.2', desc: 'Ketahanan fraktur penampang neto efektif pelat.', sym: 'φRn,u = φu × Fu × Ane / 1000', sub: `${fmt(phiU)} × ${Fu} × ${fmt(Ane, 0)} / 1000 = ${fmt(phiFraktur)} kN` },
    { label: 'Panjang jalur geser blok, Lg', val: fmt(Lg, 0), unit: 'mm', ref: 'SNI 9393:2025 §13.4', desc: 'Panjang kotor satu jalur geser blok lurus.', sym: 'Lg = e + (nr − 1) × p', sub: `Lg = ${e} + (${nr}−1)×${p} = ${fmt(Lg, 0)} mm` },
    { label: 'Luas geser blok (Avg / Avn / Atn)', val: `${fmt(Avg, 0)} / ${fmt(Avn, 0)} / ${fmt(Atn, 0)}`, unit: 'mm²', ref: 'SNI 9393:2025 §13.4, Eq. 397', desc: 'Luas bidang geser bruto, neto, dan bidang tarik neto.', sym: 'Avg = 2 Lg t ; Avn = 2(Lg−(nr−0,5)dh)t ; Atn = (g−dh)t', sub: `Avg=${fmt(Avg, 0)} ; Avn=${fmt(Avn, 0)} ; Atn=${fmt(Atn, 0)} mm²` },
    { label: 'Geser blok (fraktur / leleh)', val: `${fmt(bsFraktur)} / ${fmt(bsLeleh)}`, unit: 'kN', ref: 'SNI 9393:2025 §13.4, Eq. 397', desc: 'Dua cabang persamaan geser blok (ambil nilai minimum).', sym: 'φbs Rp min(0,58 Fu Avn + Ubs Fu Atn ; 0,58 Fy Avg + Ubs Fu Atn)', sub: `Fraktur=${fmt(bsFraktur)} kN ; Leleh=${fmt(bsLeleh)} kN → min=${fmt(phiBsCtrl)} kN` },
    { label: 'Kapasitas mengontrol, Rr', val: fmt(Rr), unit: 'kN', ref: 'SNI 9393:2025 §13', desc: 'Nilai terkecil dari semua limit state sambungan baut.', sym: 'Rr = min(Geser ; Tumpu ; Leleh ; Fraktur ; Geser Blok)', sub: `Mode: ${mode} → Rr = ${fmt(Rr)} kN` },
    { label: 'Rasio Pu / Rr', val: fmt(ratio, 3), unit: '—', ref: 'Demand / Capacity', desc: 'Rasio beban terfaktor terhadap kapasitas mengontrol.', sym: 'DCR = Pu / Rr', sub: `${fmt(Pu)} / ${fmt(Rr)} = ${fmt(ratio, 3)}` },
    { label: 'Kesimpulan Sambungan Baut', val: kesimpulan, isStatus: true, ref: 'SNI 9393:2025 §13.2; §13.4; §13.5.2', desc: 'Status kelayakan kekuatan dan syarat geometri (p, g, e) sambungan baut.', sym: 'Memenuhi jika (Pu / Rr ≤ 1,0) DAN (p ≥ 3d, g ≥ 3d, e ≥ e_min)', sub: `DCR=${fmt(ratio, 3)}≤1,0 | Geometri (p:${cekP}, g:${cekG}, e:${cekE}) → ${kesimpulan}` },
  ]);

  drawBautSVG(nr, e, p, g, b, d, Pu, kesimpulan === 'MEMENUHI');
  renderReport();
}

// ==================== 3. SAMBUNGAN LAS ====================
function calcLas() {
  const Pu = val('l-Pu'), L = val('l-L'), w = val('l-w'), t = val('l-t');
  const tThick = Number.isNaN(val('l-t-thick')) ? t : val('l-t-thick');
  const Fy = val('l-Fy'), Fu = val('l-Fu'), FEXX = val('l-FEXX');
  const phiE2 = val('l-phi-e2'), phiV = val('l-phi-v'), phiVu = val('l-phi-vu');

  if ([Pu, L, w, t, tThick, Fy, Fu, FEXX, phiE2, phiV, phiVu].some(Number.isNaN)) return;

  const a = 0.707 * w;
  const Awe = 2 * L * a;
  const Rlas = (0.6 * phiE2 * FEXX * Awe) / 1000;

  const Avg = 2 * L * t;
  const Avn = Avg;
  const Rleleh = (phiV * 0.58 * Fy * Avg) / 1000;
  const Rfraktur = (phiVu * 0.58 * 1.0 * Fu * Avn) / 1000;
  const Rr = Math.min(Rlas, Rleleh, Rfraktur);

  const LperluLas = (Pu * 1000) / (2 * 0.6 * phiE2 * FEXX * 0.707 * w);
  const LperluLeleh = (Pu * 1000) / (2 * phiV * 0.58 * Fy * t);
  const LperluFraktur = (Pu * 1000) / (2 * phiVu * 0.58 * 1.0 * Fu * t);
  const LperluMax = Math.max(LperluLas, LperluLeleh, LperluFraktur);
  const Lmin = Math.max(4 * w, 38);
  const wMin = tThick <= 19 ? 6 : 8;
  const wMax = t < 6 ? t : Math.max(0, t - 2);

  const cekW = w >= wMin && w <= wMax ? 'MEMENUHI' : 'TIDAK MEMENUHI';
  const cekL = L >= Math.max(LperluMax, Lmin) ? 'MEMENUHI' : 'TIDAK MEMENUHI';
  const ratio = Pu / Rr;
  const kesimpulan = cekW === 'MEMENUHI' && cekL === 'MEMENUHI' && ratio <= 1 ? 'MEMENUHI' : 'TIDAK MEMENUHI';

  appState.las = {
    Pu, L, w, t, tThick, Fy, Fu, FEXX, phiE2, phiV, phiVu,
    a, Awe, Rlas, Avg, Avn, Rleleh, Rfraktur, Rr,
    LperluLas, LperluLeleh, LperluFraktur, LperluMax, Lmin, wMin, wMax,
    cekW, cekL, ratio, kesimpulan
  };

  renderSummary('las-summary', {
    ok: kesimpulan === 'MEMENUHI',
    title: `Status Sambungan Las: ${kesimpulan}`,
    desc: `Ukuran las ${cekW}; panjang las tersedia ${cekL} (perlu ${fmt(LperluMax)} mm).`,
    capLabel: 'Kapasitas Rr',
    rCap: `${fmt(Rr)} kN`,
    rRatio: fmt(ratio, 3),
  });

  renderRows('las-tbody', [
    { label: 'Throat efektif, a', val: fmt(a, 3), unit: 'mm', ref: 'SNI 9393:2025 §13.3.3', desc: 'Tebal leher efektif las sudut sama kaki.', sym: 'a = 0,707 × w', sub: `a = 0,707 × ${w} = ${fmt(a, 3)} mm` },
    { label: 'Luas efektif total las, Awe', val: fmt(Awe, 0), unit: 'mm²', ref: 'SNI 9393:2025 §13.3.3', desc: 'Luas efektif gabungan dua garis las memanjang.', sym: 'Awe = 2 × L × a', sub: `Awe = 2 × ${L} × ${fmt(a, 3)} = ${fmt(Awe, 2)} mm²` },
    { label: 'Ketahanan rencana logam las', val: fmt(Rlas), unit: 'kN', ref: 'SNI 9393:2025 §13.3.2.4, Eq. 396', desc: 'Kapasitas geser rencana logam las elektroda.', sym: 'φRn,las = 0,6 × φe2 × FEXX × Awe / 1000', sub: `0,6 × ${fmt(phiE2)} × ${FEXX} × ${fmt(Awe, 2)} / 1000 = ${fmt(Rlas)} kN` },
    { label: 'Luas bruto bidang geser logam dasar, Avg', val: fmt(Avg, 0), unit: 'mm²', ref: 'SNI 9393:2025 §13.5.3, Eq. 398', desc: 'Dua bidang geser logam dasar sepanjang garis las.', sym: 'Avg = 2 × L × t', sub: `Avg = 2 × ${L} × ${t} = ${fmt(Avg, 0)} mm²` },
    { label: 'Luas neto bidang geser logam dasar, Avn', val: fmt(Avn, 0), unit: 'mm²', ref: 'SNI 9393:2025 §13.5.3, Eq. 399', desc: 'Karena tidak ada pengurangan lubang pada jalur las sudut, luas neto geser logam dasar sama dengan Avg.', sym: 'Avn = Avg', sub: `Avn = Avg = ${fmt(Avn, 0)} mm²` },
    { label: 'Ketahanan leleh geser logam dasar', val: fmt(Rleleh), unit: 'kN', ref: 'SNI 9393:2025 §13.5.3, Eq. 398', desc: 'Kapasitas leleh geser pelat dasar di sepanjang las.', sym: 'φRn,v = φv × 0,58 × Fy × Avg / 1000', sub: `${fmt(phiV)} × 0,58 × ${Fy} × ${fmt(Avg, 0)} / 1000 = ${fmt(Rleleh)} kN` },
    { label: 'Ketahanan fraktur geser logam dasar', val: fmt(Rfraktur), unit: 'kN', ref: 'SNI 9393:2025 §13.5.3, Eq. 399', desc: 'Kapasitas fraktur geser pelat dasar di sepanjang las.', sym: 'φRn,vu = φvu × 0,58 × Rp × Fu × Avn / 1000', sub: `${fmt(phiVu)} × 0,58 × 1,00 × ${Fu} × ${fmt(Avn, 0)} / 1000 = ${fmt(Rfraktur)} kN` },
    { label: 'Ketahanan sambungan mengontrol, Rr', val: fmt(Rr), unit: 'kN', ref: 'SNI 9393:2025 §13.3; §13.5.3', desc: 'Nilai terkecil dari ketahanan logam las dan logam dasar.', sym: 'Rr = min(φRn,las ; φRn,v ; φRn,vu)', sub: `min(${fmt(Rlas)} ; ${fmt(Rleleh)} ; ${fmt(Rfraktur)}) = ${fmt(Rr)} kN` },
    { label: 'Panjang perlu — logam las', val: fmt(LperluLas), unit: 'mm', ref: 'Kebutuhan Panjang Las', desc: 'Panjang las minimum per sisi untuk menahan Pu pada logam las.', sym: 'L_las = Pu×1000 / (2 × 0,6 × φe2 × FEXX × 0,707 × w)', sub: `${Pu}×1000 / (2×0,6×${fmt(phiE2)}×${FEXX}×0,707×${w}) = ${fmt(LperluLas)} mm` },
    { label: 'Panjang perlu — leleh dasar', val: fmt(LperluLeleh), unit: 'mm', ref: 'Kebutuhan Panjang Dasar', desc: 'Panjang las minimum per sisi dari batas leleh geser logam dasar.', sym: 'L_leleh = Pu×1000 / (2 × φv × 0,58 × Fy × t)', sub: `${Pu}×1000 / (2×${fmt(phiV)}×0,58×${Fy}×${t}) = ${fmt(LperluLeleh)} mm` },
    { label: 'Panjang perlu — fraktur dasar', val: fmt(LperluFraktur), unit: 'mm', ref: 'Kebutuhan Panjang Dasar', desc: 'Panjang las minimum per sisi dari batas fraktur geser logam dasar.', sym: 'L_fraktur = Pu×1000 / (2 × φvu × 0,58 × Rp × Fu × t)', sub: `${Pu}×1000 / (2×${fmt(phiVu)}×0,58×1,00×${Fu}×${t}) = ${fmt(LperluFraktur)} mm` },
    { label: 'Panjang perlu pengontrol tiap garis', val: fmt(LperluMax), unit: 'mm', ref: 'Hasil kalkulasi', desc: 'Kebutuhan panjang las terbesar dari ketiga batas.', sym: 'L_perlu = maks(L_las ; L_leleh ; L_fraktur)', sub: `maks(${fmt(LperluLas)} ; ${fmt(LperluLeleh)} ; ${fmt(LperluFraktur)}) = ${fmt(LperluMax)} mm` },
    { label: 'Panjang efektif minimum las', val: fmt(Lmin), unit: 'mm', ref: 'SNI 9393:2025 §13.3.5', desc: 'Syarat panjang efektif minimum las sudut.', sym: 'L_min = maks(4 × w ; 38)', sub: `maks(4 × ${w} ; 38) = ${fmt(Lmin, 0)} mm` },
    { label: 'Ukuran minimum las (Tabel 23)', val: fmt(wMin), unit: 'mm', ref: 'SNI 9393:2025 §13.3.4, Tabel 23', desc: 'Ditentukan dari tebal pelat yang lebih tebal (t_tebal ≤ 19 mm → 6 mm; > 19 mm → 8 mm).', sym: 'w_min = (t_tebal ≤ 19 ? 6 : 8)', sub: `t_tebal = ${tThick} mm → w_min = ${wMin} mm` },
    { label: 'Ukuran maksimum las', val: fmt(wMax), unit: 'mm', ref: 'SNI 1729 / AASHTO', desc: 'Untuk pelat tertipis t_tipis ≥ 6 mm, w_maks = t_tipis − 2 mm; jika t_tipis < 6 mm, w_maks = t_tipis.', sym: 'w_maks = (t_tipis < 6 ? t_tipis : t_tipis − 2)', sub: `t_tipis = ${t} mm → w_maks = ${fmt(wMax)} mm` },
    { label: 'Pemeriksaan ukuran las', val: cekW, isStatus: true, ref: 'SNI 9393:2025 §13.3.4', desc: 'Ukuran kaki las harus di antara w_min dan w_maks.', sym: 'w_min ≤ w ≤ w_maks', sub: `${wMin} ≤ w = ${w} ≤ ${fmt(wMax)} → ${cekW}` },
    { label: 'Pemeriksaan panjang tersedia', val: cekL, isStatus: true, ref: 'SNI 9393:2025 §13.3.5', desc: 'Panjang tersedia harus memenuhi kebutuhan kekuatan & panjang minimum.', sym: 'L ≥ maks(L_perlu ; L_min)', sub: `L = ${L} mm vs perlu ${fmt(Math.max(LperluMax, Lmin))} mm → ${cekL}` },
    { label: 'Rasio Pu / Rr', val: fmt(ratio, 3), unit: '—', ref: 'Demand / Capacity', desc: 'Perbandingan beban terfaktor terhadap kapasitas sambungan las.', sym: 'DCR = Pu / Rr', sub: `${fmt(Pu)} / ${fmt(Rr)} = ${fmt(ratio, 3)}` },
    { label: 'Kesimpulan Sambungan Las', val: kesimpulan, isStatus: true, ref: 'SNI 9393:2025 §13.3; §13.5.3', desc: 'Status kelayakan ukuran, panjang, dan kekuatan sambungan las.', sym: 'Memenuhi jika Ukuran, Panjang, dan DCR ≤ 1,0 terpenuhi', sub: `Ukuran ${cekW}, Panjang ${cekL}, DCR=${fmt(ratio, 3)} → ${kesimpulan}` },
  ]);

  drawLasSVG(L, w, t, Pu, kesimpulan === 'MEMENUHI');
  renderReport();
}

// ==================== 4. LAPORAN STEP-BY-STEP ====================
function stepHTML(num, title, ref, formula, sub, result) {
  return `
    <div class="step-card">
      <div class="step-header">
        <span class="step-title">Langkah ${num}: ${title}</span>
        <span class="step-ref">${ref}</span>
      </div>
      <div class="step-body">
        <div>
          <div class="step-formula">Rumus: ${formula}</div>
          <div class="step-sub">${sub}</div>
        </div>
        <div class="step-result">${result}</div>
      </div>
    </div>`;
}

function renderReport(force = false) {
  const { tekan: T, baut: B, las: L } = appState;
  if (!T || !B || !L) return;

  const reportPanel = document.getElementById('tab-laporan');
  if (!force && reportPanel && !reportPanel.classList.contains('active')) return;

  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const container = document.getElementById('report-container');
  container.innerHTML = `
    <div class="report-header">
      <div>
        <h2>LAPORAN PERHITUNGAN STRUKTUR BAJA JEMBATAN</h2>
        <div class="report-meta-info">Standar Acuan: <strong>SNI 9393:2025</strong> | Tanggal: ${tgl}</div>
      </div>
    </div>

    <div class="report-summary-grid">
      <div class="report-exec-card ${T.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        <div style="font-size:0.75rem;color:#475569;font-weight:600;">1. BATANG TEKAN (${T.profileName})</div>
        <div style="font-size:1.05rem;font-weight:700;margin:0.2rem 0;">${T.kesimpulan}</div>
        <div style="font-size:0.8rem;">φcPn = ${fmt(T.phiPn)} kN | Rasio = ${fmt(T.ratioPu, 3)}</div>
      </div>
      <div class="report-exec-card ${B.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        <div style="font-size:0.75rem;color:#475569;font-weight:600;">2. SAMBUNGAN BAUT (2×${B.nr} Baut)</div>
        <div style="font-size:1.05rem;font-weight:700;margin:0.2rem 0;">${B.kesimpulan}</div>
        <div style="font-size:0.8rem;">Rr = ${fmt(B.Rr)} kN (${B.mode}) | Rasio = ${fmt(B.ratio, 3)}</div>
      </div>
      <div class="report-exec-card ${L.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        <div style="font-size:0.75rem;color:#475569;font-weight:600;">3. SAMBUNGAN LAS SUDUT (w=${L.w} mm)</div>
        <div style="font-size:1.05rem;font-weight:700;margin:0.2rem 0;">${L.kesimpulan}</div>
        <div style="font-size:0.8rem;">Rr = ${fmt(L.Rr)} kN | Rasio = ${fmt(L.ratio, 3)}</div>
      </div>
    </div>

    <!-- BAGIAN 1: BATANG TEKAN -->
    <div class="report-section">
      <div class="report-section-title">BAGIAN 1 — PERHITUNGAN BATANG TEKAN (${T.profileName})</div>
      <p style="font-size:0.82rem;color:#475569;margin-bottom:0.75rem;">
        Data Input: Pu = ${T.Pu} kN, Ag = ${T.Ag} mm², Fy = ${T.Fy} MPa, E = ${T.E} MPa, Lx = ${T.Lx} mm, Ly = ${T.Ly} mm, Kx = ${T.Kx}, Ky = ${T.Ky}, rx = ${T.rx} mm, ry = ${T.ry} mm.
      </p>
      <div class="step-list">
        ${stepHTML(1, 'Hitung Angka Kelangsingan (KL/r) Sumbu x & y', 'SNI 9393:2025 §9.3',
          'KL/r = (K × L) / r',
          `Sumbu x: (${T.Kx} × ${T.Lx}) / ${T.rx} = ${fmt(T.klrx)} | Sumbu y: (${T.Ky} × ${T.Ly}) / ${T.ry} = ${fmt(T.klry)}`,
          `Maks = ${fmt(T.klrMax)} (${T.cekKlr} ≤ ${T.klrLimit})`)}
        ${stepHTML(2, 'Hitung Kapasitas Leleh Tekan Nominal (Po)', 'SNI 9393:2025 §9.4.1.1',
          'Po = Fy × Ag / 1000',
          `Po = ${T.Fy} × ${T.Ag} / 1000`,
          `${fmt(T.Po)} kN`)}
        ${stepHTML(3, 'Hitung Tegangan & Beban Tekuk Elastis (Fe, Pe) Sumbu x & y', 'SNI 9393:2025 §9.4.1.2 Eq. 31',
          'Fe = π²E / (KL/r)² ; Pe = Fe × Ag / 1000',
          `Sumbu x: Fe,x = ${fmt(T.Fex)} MPa, Pe,x = ${fmt(T.Pex)} kN | Sumbu y: Fe,y = ${fmt(T.Fey)} MPa, Pe,y = ${fmt(T.Pey)} kN`,
          `Po/Pe,y = ${fmt(T.ratioY, 3)}`)}
        ${stepHTML(4, 'Hitung Tegangan Kritis Tekuk (Fcr) Sumbu x & y', 'SNI 9393:2025 §9.4.1.1 Eq. 30',
          'Jika Po/Pe ≤ 2,25 → Fcr = 0,658^(Po/Pe) × Fy; jika > 2,25 → 0,877 × Fe',
          `Fcr,x = ${fmt(T.Fcrx)} MPa | Fcr,y = ${fmt(T.Fcry)} MPa`,
          `Fcr ctrl = ${fmt(T.sumbuKuat === 'x' ? T.Fcrx : T.Fcry)} MPa`)}
        ${stepHTML(5, 'Hitung Ketahanan Tekan Rencana (φcPn) & Rasio Demand/Capacity', 'SNI 9393:2025 §9.2.1',
          'φcPn = φc × Fcr × Ag / 1000',
          `φcPn,x = ${fmt(T.phiPnx)} kN | φcPn,y = ${fmt(T.phiPny)} kN → Sumbu ${T.sumbuKuat} mengontrol. Rasio = ${T.Pu} / ${fmt(T.phiPn)}`,
          `φcPn = ${fmt(T.phiPn)} kN (DCR = ${fmt(T.ratioPu, 3)})`)}
      </div>
      <div class="report-conclusion ${T.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        Kesimpulan Batang Tekan: Sumbu ${T.sumbuKuat} mengontrol; KL/r = ${fmt(T.klrMax)} (${T.cekKlr} batas ${T.klrLimit}); φcPn = ${fmt(T.phiPn)} kN; Pu/φcPn = ${fmt(T.ratioPu, 3)} → ${T.kesimpulan}.
      </div>
    </div>

    <!-- BAGIAN 2: SAMBUNGAN BAUT -->
    <div class="report-section">
      <div class="report-section-title">BAGIAN 2 — PERHITUNGAN SAMBUNGAN BAUT (2 × ${B.nr} BAUT)</div>
      <p style="font-size:0.82rem;color:#475569;margin-bottom:0.75rem;">
        Data Input: Pu = ${B.Pu} kN, d = ${B.d} mm (dh = ${B.dh} mm, Ab = ${B.Ab} mm²), Fub = ${B.Fub} MPa, Ns = ${B.Ns}, Pelat t = ${B.t} mm, b = ${B.b} mm, Fy = ${B.Fy} MPa, Fu = ${B.Fu} MPa, e = ${B.e} mm, p = ${B.p} mm, g = ${B.g} mm.
      </p>
      <div class="step-list">
        ${stepHTML(1, 'Kuat Geser Baut Tunggal & Kelompok', 'SNI 9393:2025 §13.2.7 Eq. 381',
          'Rn = 0,45 × Ab × Fub × Ns / 1000 ; φRn,grup = n × φs × Rn',
          `Rn = 0,45×${B.Ab}×${B.Fub}×${B.Ns}/1000 = ${fmt(B.Rn)} kN | φRn = ${fmt(B.phiRn)} kN | n_min = ${B.nMin} baut (usulan ${B.nBaut} baut)`,
          `${fmt(B.phiRnGrup)} kN`)}
        ${stepHTML(2, 'Pemeriksaan Spasi & Jarak Tepi', 'SNI 9393:2025 §13.2.6',
          'p ≥ 3d ; g ≥ 3d ; e ≥ e_min',
          `p = ${B.p} mm (${B.cekP} ≥ ${3 * B.d} mm) | g = ${B.g} mm (${B.cekG} ≥ ${3 * B.d} mm) | e = ${B.e} mm (${B.cekE} ≥ ${B.emin} mm)`,
          `Lc,e=${fmt(B.Lce)} | Lc,p=${fmt(B.Lcp)} mm`)}
        ${stepHTML(3, 'Kuat Tumpu (Bearing) Kelompok Baut', 'SNI 9393:2025 §13.2.9 Eq. 383–384',
          'Rn,bear = min(1,2 Lc t Fu atau 2,4 d t Fu ; Rn_geser)',
          `Ujung terbatasi = ${fmt(B.bearUjungLim)} kN | Interior terbatasi = ${fmt(B.bearIntLim)} kN | φbb×(2×${fmt(B.bearUjungLim)} + ${2 * (B.nr - 1)}×${fmt(B.bearIntLim)})`,
          `${fmt(B.phiTumpuGrup)} kN`)}
        ${stepHTML(4, 'Kuat Leleh Bruto & Fraktur Neto Pelat', 'SNI 9393:2025 §13.5.2',
          'φy Fy Ag ; φu Fu Ane (Ane = min(U An ; 0,85 Ag))',
          `Ag = ${B.Ag} mm² → φLeleh = ${fmt(B.phiLeleh)} kN | Ane = ${B.Ane} mm² → φFraktur = ${fmt(B.phiFraktur)} kN`,
          `min = ${fmt(Math.min(B.phiLeleh, B.phiFraktur))} kN`)}
        ${stepHTML(5, 'Kuat Geser Blok (Block Shear)', 'SNI 9393:2025 §13.4 Eq. 397',
          'φbs Rp min(0,58 Fu Avn + Ubs Fu Atn ; 0,58 Fy Avg + Ubs Fu Atn)',
          `Lg = ${B.Lg} mm | Avg = ${B.Avg} mm², Avn = ${B.Avn} mm², Atn = ${B.Atn} mm² | Fraktur = ${fmt(B.bsFraktur)} kN, Leleh = ${fmt(B.bsLeleh)} kN`,
          `${fmt(B.phiBsCtrl)} kN`)}
        ${stepHTML(6, 'Kapasitas Pengontrol & Rasio', 'SNI 9393:2025 §13',
          'Rr = min(Geser, Tumpu, Leleh, Fraktur, Geser Blok)',
          `Mode pengontrol: ${B.mode}. Rasio Pu / Rr = ${B.Pu} / ${fmt(B.Rr)}`,
          `Rr = ${fmt(B.Rr)} kN (DCR = ${fmt(B.ratio, 3)})`)}
      </div>
      <div class="report-conclusion ${B.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        Kesimpulan Sambungan Baut: Mode pengontrol = ${B.mode}; Rr = ${fmt(B.Rr)} kN; Pu/Rr = ${fmt(B.ratio, 3)}; Geometri (p, g, e) = ${B.cekGeo ? 'MEMENUHI' : 'TIDAK MEMENUHI'} → ${B.kesimpulan}.
      </div>
    </div>

    <!-- BAGIAN 3: SAMBUNGAN LAS -->
    <div class="report-section">
      <div class="report-section-title">BAGIAN 3 — PERHITUNGAN SAMBUNGAN LAS SUDUT</div>
      <p style="font-size:0.82rem;color:#475569;margin-bottom:0.75rem;">
        Data Input: Pu = ${L.Pu} kN, L = ${L.L} mm (2 garis), w = ${L.w} mm, t = ${L.t} mm, Fy = ${L.Fy} MPa, Fu = ${L.Fu} MPa, FEXX = ${L.FEXX} MPa.
      </p>
      <div class="step-list">
        ${stepHTML(1, 'Throat Efektif (a) & Luas Efektif Las (Awe)', 'SNI 9393:2025 §13.3.3',
          'a = 0,707 × w ; Awe = 2 × L × a',
          `a = 0,707 × ${L.w} = ${fmt(L.a, 3)} mm | Awe = 2 × ${L.L} × ${fmt(L.a, 3)}`,
          `${fmt(L.Awe, 2)} mm²`)}
        ${stepHTML(2, 'Ketahanan Rencana Logam Las', 'SNI 9393:2025 §13.3.2.4 Eq. 396',
          'φRn,las = 0,6 × φe2 × FEXX × Awe / 1000',
          `0,6 × ${L.phiE2} × ${L.FEXX} × ${fmt(L.Awe, 2)} / 1000`,
          `${fmt(L.Rlas)} kN`)}
        ${stepHTML(3, 'Ketahanan Geser Logam Dasar (Leleh & Fraktur)', 'SNI 9393:2025 §13.5.3 Eq. 398–399',
          'Leleh = φv×0,58×Fy×Avg ; Fraktur = φvu×0,58×Rp×Fu×Avn',
          `Avg = Avn = 2×${L.L}×${L.t} = ${L.Avg} mm² | Leleh = ${fmt(L.Rleleh)} kN | Fraktur = ${fmt(L.Rfraktur)} kN`,
          `Rr = ${fmt(L.Rr)} kN`)}
        ${stepHTML(4, 'Panjang Perlu, Ukuran Minimum/Maksimum & Pemeriksaan Akhir', 'SNI 9393:2025 §13.3.4–5 Tabel 23',
          'L_perlu = maks(L_las ; L_leleh ; L_fraktur) ; w_min ≤ w ≤ w_maks',
          `L_perlu = ${fmt(L.LperluMax)} mm (tersedia ${L.L} mm → ${L.cekL}) | w = ${L.w} mm (batas ${L.wMin}–${fmt(L.wMax)} mm → ${L.cekW}) | DCR = ${fmt(L.ratio, 3)}`,
          L.kesimpulan)}
      </div>
      <div class="report-conclusion ${L.kesimpulan === 'MEMENUHI' ? 'ok' : 'fail'}">
        Kesimpulan Sambungan Las: Rr = ${fmt(L.Rr)} kN; Pu/Rr = ${fmt(L.ratio, 3)}; ukuran las ${L.cekW}, panjang las ${L.cekL} → ${L.kesimpulan}.
      </div>
    </div>
  `;
}

// ==================== EVENTS & PRESETS ====================
// Tab switching
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
  const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');
  const panel = document.getElementById(`tab-${tabName}`);
  if (panel) panel.classList.add('active');
  if (tabName === 'laporan') renderReport(true);
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('btn-goto-report').addEventListener('click', () => {
  switchTab('laporan');
});

// Profile & Grade Presets
function applyProfileToInputs(profKey) {
  const p = PROFILES[profKey];
  if (!p) return;
  document.getElementById('t-H').value = p.H;
  document.getElementById('t-B').value = p.B;
  document.getElementById('t-tw').value = p.tw;
  document.getElementById('t-tf').value = p.tf;
  document.getElementById('t-Ag').value = p.Ag;
  document.getElementById('t-rx').value = p.rx;
  document.getElementById('t-ry').value = p.ry;
}

function recalcSectionFromDims() {
  const H = val('t-H'), B = val('t-B'), tw = val('t-tw'), tf = val('t-tf');
  if ([H, B, tw, tf].some((v) => Number.isNaN(v) || v <= 0) || H <= 2 * tf || B <= tw) return;

  const hw = H - 2 * tf;
  const Ag = 2 * B * tf + hw * tw;
  const Ix = (B * Math.pow(H, 3) - (B - tw) * Math.pow(hw, 3)) / 12;
  const Iy = (2 * tf * Math.pow(B, 3) + hw * Math.pow(tw, 3)) / 12;
  const rx = Math.sqrt(Ix / Ag);
  const ry = Math.sqrt(Iy / Ag);

  document.getElementById('t-profile').value = 'CUSTOM';
  document.getElementById('t-Ag').value = Ag.toFixed(0);
  document.getElementById('t-rx').value = rx.toFixed(2);
  document.getElementById('t-ry').value = ry.toFixed(2);
}

// Populate per-member truss profile selectors
function initMemberProfileSelectors() {
  const defaults = { top: 'ACTIVE', bottom: 'WF_250_125', diagonal: 'WF_200_100', vertical: 'WF_200_100' };
  document.querySelectorAll('.member-prof-select').forEach((sel) => {
    const role = sel.dataset.role;
    let opts = `<option value="ACTIVE">Sesuai Profil Input Kiri</option>`;
    Object.entries(PROFILES).forEach(([k, p]) => {
      opts += `<option value="${k}">${p.name}</option>`;
    });
    sel.innerHTML = opts;
    sel.value = defaults[role] || 'ACTIVE';

    sel.addEventListener('change', () => {
      const activeRole = document.getElementById('m-member').value;
      if (sel.dataset.role === activeRole && sel.value !== 'ACTIVE') {
        document.getElementById('t-profile').value = sel.value;
        applyProfileToInputs(sel.value);
      }
      calcTekan();
    });
  });
}
initMemberProfileSelectors();

document.getElementById('m-member').addEventListener('change', (e) => {
  const role = e.target.value;
  const sel = document.getElementById(`mp-${role}`);
  if (sel && sel.value !== 'ACTIVE' && PROFILES[sel.value]) {
    document.getElementById('t-profile').value = sel.value;
    applyProfileToInputs(sel.value);
  }
  calcTekan();
});

document.getElementById('t-profile').addEventListener('change', (e) => {
  if (PROFILES[e.target.value]) {
    applyProfileToInputs(e.target.value);
    calcTekan();
  }
});

['t-H', 't-B', 't-tw', 't-tf'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    recalcSectionFromDims();
    calcTekan();
  });
});

document.getElementById('t-grade').addEventListener('change', (e) => {
  if (e.target.value !== 'CUSTOM') {
    document.getElementById('t-Fy').value = e.target.value;
    calcTekan();
  }
});

['t-Ag', 't-rx', 't-ry'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    document.getElementById('t-profile').value = 'CUSTOM';
  });
});

document.getElementById('t-Fy').addEventListener('input', () => {
  document.getElementById('t-grade').value = 'CUSTOM';
});

// Bolt Size Preset
document.getElementById('b-bolt-size').addEventListener('change', (e) => {
  const bs = BOLT_SIZES[e.target.value];
  if (bs) {
    document.getElementById('b-d').value = bs.d;
    document.getElementById('b-dh').value = bs.dh;
    document.getElementById('b-Ab').value = bs.Ab;
    document.getElementById('b-emin').value = bs.emin;
    calcBaut();
  }
});

['b-d', 'b-dh', 'b-Ab'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    document.getElementById('b-bolt-size').value = 'CUSTOM';
  });
});

// Live Recalculation Listeners
document.querySelectorAll('#tab-tekan input, #tab-tekan select').forEach((el) => el.addEventListener('input', calcTekan));
document.querySelectorAll('#tab-baut input').forEach((el) => el.addEventListener('input', calcBaut));
document.querySelectorAll('#tab-las input').forEach((el) => el.addEventListener('input', calcLas));

// Custom Truss Toolbar Events
document.querySelectorAll('.ct-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ct-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    customTruss.mode = btn.dataset.mode;
    customTruss.selectedNode = null;
    const hint = document.getElementById('ct-hint');
    if (customTruss.mode === 'draw') {
      hint.textContent = 'Mode Gambar: Klik 2 titik simpul (atau seret) untuk menarik batang baru.';
    } else if (customTruss.mode === 'select') {
      hint.textContent = 'Mode Pilih: Klik batang untuk menghitung panjang & profilnya pada analisis Batang Tekan.';
    } else {
      hint.textContent = 'Mode Hapus: Klik batang yang ingin dihapus dari rangka.';
    }
    calcTekan();
  });
});

document.getElementById('ct-seed-pratt').addEventListener('click', () => {
  const panels = Math.max(2, Math.min(10, parseInt(document.getElementById('m-panels').value, 10) || 6));
  seedCustomTruss(panels);
  customTruss.selectedNode = null;
  calcTekan();
});

document.getElementById('ct-undo').addEventListener('click', () => {
  customTruss.members.pop();
  customTruss.selectedNode = null;
  if (customTruss.selectedMemberIdx >= customTruss.members.length) {
    customTruss.selectedMemberIdx = Math.max(0, customTruss.members.length - 1);
  }
  calcTekan();
});

document.getElementById('ct-clear').addEventListener('click', () => {
  customTruss.members = [];
  customTruss.seeded = true;
  customTruss.selectedNode = null;
  customTruss.selectedMemberIdx = -1;
  calcTekan();
});

// Toggle All Formula Drawers
document.querySelectorAll('.btn-toggle-all').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tbodyId = btn.dataset.target;
    const tbody = document.getElementById(tbodyId);
    const drawers = tbody.querySelectorAll('.rumus-drawer-row');
    const allOpen = Array.from(drawers).every((d) => d.classList.contains('open'));

    drawers.forEach((d) => {
      const key = d.dataset.drawer;
      const rowBtn = tbody.querySelector(`.btn-rumus[data-key="${key}"]`);
      if (allOpen) {
        openDrawers.delete(key);
        d.classList.remove('open');
        if (rowBtn) {
          rowBtn.classList.remove('open');
          rowBtn.textContent = 'Lihat Rumus ⌄';
        }
      } else {
        openDrawers.add(key);
        d.classList.add('open');
        if (rowBtn) {
          rowBtn.classList.add('open');
          rowBtn.textContent = 'Tutup ⌃';
        }
      }
    });
    btn.textContent = allOpen ? 'Buka Semua Rumus' : 'Tutup Semua';
  });
});

// Copy Report Text
document.getElementById('btn-copy-report').addEventListener('click', () => {
  const text = document.getElementById('report-container').innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('btn-copy-report');
    const orig = btn.textContent;
    btn.textContent = 'Tersalin!';
    setTimeout(() => (btn.textContent = orig), 1800);
  });
});

// Reset Default
document.getElementById('btn-reset').addEventListener('click', () => {
  document.querySelectorAll('input').forEach((input) => {
    if (input.defaultValue !== undefined) input.value = input.defaultValue;
  });
  document.getElementById('t-profile').value = 'WF_300_150';
  document.getElementById('t-grade').value = '240';
  document.getElementById('b-bolt-size').value = 'M20';
  document.getElementById('m-truss-type').value = 'pratt';
  document.getElementById('m-member').value = 'top';
  document.getElementById('mp-top').value = 'ACTIVE';
  document.getElementById('mp-bottom').value = 'WF_250_125';
  document.getElementById('mp-diagonal').value = 'WF_200_100';
  document.getElementById('mp-vertical').value = 'WF_200_100';
  calcTekan();
  calcBaut();
  calcLas();
});

// Initial Run
calcTekan();
calcBaut();
calcLas();
