// Interactive 168 ĐVHC cấp xã TP. Hồ Chí Minh SVG Map Renderer (v2 with Smooth Cursor-Wheel Zoom, Focus-on-Unit & Adaptive Labels)
// Depends on window.HCM_168_MAP_DATA from assets/js/map-tphcm-168-data.js
(function () {
  const PASTEL_FILLS = [
    '#d9f2d0', // mint green
    '#fef3c7', // soft yellow
    '#cfe8ff', // sky blue
    '#e8dafd', // lavender purple
    '#ffd9e4', // pastel pink
    '#fde2c6'  // warm apricot
  ];

  const PASTEL_HOVER = [
    '#86efac',
    '#fde047',
    '#7dd3fc',
    '#c4b5fd',
    '#f9a8d4',
    '#fdba74'
  ];

  function esc(v) {
    return String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.renderHcm168InteractiveMap = function (containerId, options) {
    const host = document.getElementById(containerId);
    const mapData = window.HCM_168_MAP_DATA;
    if (!host || !mapData || !Array.isArray(mapData.units)) return;

    const opts = options || {};
    const compact = Boolean(opts.compact);
    const units = mapData.units;
    const ib = mapData.insetBox;
    const cb = mapData.condaoBox;

    const phuThoUnit = units.find(u => u.code === '27226' || u.isPhuTho) || units[0];
    let selectedCode = phuThoUnit.code;
    let hoveredCode = null;
    let typeFilter = 'ALL'; // 'ALL' | 'PHUONG' | 'XA' | 'DAC_KHU' | 'INSET'
    let searchTerm = '';

    const FULL_VB = { x: 0, y: 0, w: mapData.width, h: mapData.height };
    const INSET_VB = { x: ib.x - 10, y: ib.y - 10, w: ib.w + 20, h: ib.h + 20 };
    const PHUTHO_VB = { x: phuThoUnit.cx - 58, y: phuThoUnit.cy - 54, w: 116, h: 108 };
    const CONDAO_VB = { x: cb.x - 8, y: cb.y - 8, w: cb.w + 16, h: cb.h + 16 };
    let currentVb = { ...FULL_VB };

    // Emit adaptive labels across ALL mainland units & ALL inset units so zooming in reveals tiny inner wards sharply
    const mainlandLabels = units.filter(u => !u.isConDao).map(u => {
      const tier = u.a >= 360 ? 'lg' : (u.a >= 65 ? 'md' : 'sm');
      return `<text class="hcm-map-label hcm-lbl-${tier} ${u.isPhuTho ? 'is-phutho-lbl' : ''}" data-code="${esc(u.code)}" x="${u.cx}" y="${u.cy}">${esc(u.short)}</text>`;
    }).join('');

    const insetLabels = units.filter(u => u.din).map(u => {
      const tier = u.ina >= 240 ? 'lg' : (u.ina >= 75 ? 'md' : 'sm');
      return `<text class="hcm-map-inset-label hcm-lbl-${tier} ${u.isPhuTho ? 'is-phutho-lbl' : ''}" data-code="${esc(u.code)}" x="${u.inx}" y="${u.iny}">${esc(u.short)}</text>`;
    }).join('');

    const legendBlock = `
      <g class="hcm-map-legend" transform="translate(26, 980)">
        <rect x="0" y="0" width="305" height="205" rx="12" fill="#ffffff" fill-opacity="0.95" stroke="#94a3b8" stroke-width="1.5"></rect>
        <text x="152.5" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a">CHÚ GIẢI (168 ĐVHC TP.HCM)</text>
        <line x1="16" y1="38" x2="289" y2="38" stroke="#cbd5e1" stroke-width="1"></line>
        <rect x="20" y="54" width="26" height="16" rx="3" fill="#cfe8ff" stroke="#475569" stroke-width="1"></rect>
        <text x="56" y="67" font-size="13.5" font-weight="600" fill="#1e293b">113 Phường nội đô &amp; mới</text>
        <rect x="20" y="84" width="26" height="16" rx="3" fill="#d9f2d0" stroke="#475569" stroke-width="1"></rect>
        <text x="56" y="97" font-size="13.5" font-weight="600" fill="#1e293b">54 Xã ngoại thành &amp; mở rộng</text>
        <rect x="20" y="114" width="26" height="16" rx="3" fill="#fde2c6" stroke="#475569" stroke-width="1"></rect>
        <text x="56" y="127" font-size="13.5" font-weight="600" fill="#1e293b">1 Đặc khu (Đặc khu Côn Đảo)</text>
        <rect x="20" y="144" width="26" height="16" rx="3" fill="#fca5a5" stroke="#dc2626" stroke-width="2"></rect>
        <text x="56" y="157" font-size="13.5" font-weight="700" fill="#b91c1c">★ Phường Phú Thọ (Hệ thống này)</text>
        <text x="20" y="186" font-size="12" fill="#475569">Cuộn chuột / nhấn đúp để phóng to rõ</text>
      </g>
    `;

    host.innerHTML = `
      <div class="hcm-map-shell ${compact ? 'is-compact' : ''}">
        <div class="hcm-map-topbar">
          <div class="hcm-filter-pills">
            <button type="button" class="hcm-pill active" data-hcm-filter="ALL">Tất cả (168)</button>
            <button type="button" class="hcm-pill" data-hcm-filter="PHUONG">🏙️ Phường (${mapData.stats.phuong})</button>
            <button type="button" class="hcm-pill" data-hcm-filter="XA">🌾 Xã (${mapData.stats.xa})</button>
            <button type="button" class="hcm-pill" data-hcm-filter="DAC_KHU">🏝️ Đặc khu (${mapData.stats.dacKhu})</button>
            <button type="button" class="hcm-pill" data-hcm-filter="INSET">🔍 Nội thành (${mapData.stats.inset})</button>
          </div>

          <div class="hcm-controls-right">
            <div class="hcm-zoom-group" title="Phóng to / thu nhỏ bản đồ (hỗ trợ cuộn chuột trực tiếp trên bản đồ)">
              <button type="button" class="hcm-zbtn" data-hcm-preset="FULL">🗺️ 100%</button>
              <button type="button" class="hcm-zbtn" data-hcm-preset="INSET">🔎 Nội thành</button>
              <button type="button" class="hcm-zbtn" data-hcm-preset="PHUTHO">⭐ P. Phú Thọ</button>
              <button type="button" class="hcm-zbtn" data-hcm-preset="CONDAO">🏝️ Côn Đảo</button>
              <button type="button" class="hcm-zbtn" data-hcm-zoom="out" title="Thu nhỏ">−</button>
              <input type="range" class="hcm-zoom-slider" min="100" max="2400" step="25" value="100" aria-label="Mức phóng to bản đồ" />
              <span class="hcm-zoom-readout">100%</span>
              <button type="button" class="hcm-zbtn" data-hcm-zoom="in" title="Phóng to">+</button>
            </div>
            <input type="text" class="form-control form-control-sm hcm-map-search" placeholder="Tìm nhanh tên phường / xã / đặc khu..." />
          </div>
        </div>

        <div class="hcm-map-layout">
          <div class="hcm-map-stage">
            <div class="hcm-svg-wrap" data-zoom-tier="1">
              <svg class="hcm-svg" viewBox="${mapData.viewBox}" role="img" aria-label="Bản đồ 168 Phường, Xã và Đặc khu TP. Hồ Chí Minh">
                <rect x="0" y="0" width="${mapData.width}" height="${mapData.height}" fill="#f4f8fc" />
                <text x="64" y="610" font-size="22" font-weight="800" fill="#94a3b8" letter-spacing="2">TÂY NINH</text>
                <text x="580" y="610" font-size="22" font-weight="800" fill="#94a3b8" letter-spacing="2">ĐỒNG NAI</text>
                <text x="1115" y="755" font-size="20" font-weight="800" fill="#94a3b8" letter-spacing="1.5">LÂM ĐỒNG</text>
                <text x="180" y="885" font-size="20" font-weight="800" fill="#94a3b8" letter-spacing="1.5">ĐỒNG THÁP</text>
                <text x="615" y="1165" font-size="24" font-weight="800" fill="#38bdf8" letter-spacing="3" font-style="italic">BIỂN ĐÔNG</text>

                <!-- Mainland 167 polygons -->
                <g class="hcm-mainland-layer">
                  ${units.filter(u => !u.isConDao).map(u => `
                    <path
                      class="hcm-unit-poly hcm-main-poly ${u.isPhuTho ? 'is-phutho' : ''}"
                      data-code="${esc(u.code)}"
                      data-type="${u.type}"
                      d="${u.d}"
                      style="--poly-fill: ${u.isPhuTho ? '#fca5a5' : PASTEL_FILLS[u.c]}; --poly-hover: ${u.isPhuTho ? '#ef4444' : PASTEL_HOVER[u.c]};"
                    ></path>
                  `).join('')}
                  ${mainlandLabels}
                </g>

                <!-- Inner-city Inset Frame -->
                <g class="hcm-inset-layer">
                  <rect x="${ib.x}" y="${ib.y}" width="${ib.w}" height="${ib.h}" rx="10" fill="#ffffff" stroke="#334155" stroke-width="2.2"></rect>
                  <rect x="${ib.x}" y="${ib.y}" width="${ib.w}" height="32" rx="8" fill="#1e3a8a"></rect>
                  <text x="${ib.x + ib.w / 2}" y="${ib.y + 21}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">PHÓNG TO KHU VỰC NỘI THÀNH (65 PHƯỜNG)</text>
                  ${units.filter(u => u.din).map(u => `
                    <path
                      class="hcm-unit-poly hcm-inset-poly ${u.isPhuTho ? 'is-phutho' : ''}"
                      data-code="${esc(u.code)}"
                      data-type="${u.type}"
                      d="${u.din}"
                      style="--poly-fill: ${u.isPhuTho ? '#fca5a5' : PASTEL_FILLS[u.c]}; --poly-hover: ${u.isPhuTho ? '#ef4444' : PASTEL_HOVER[u.c]};"
                    ></path>
                  `).join('')}
                  ${insetLabels}
                </g>

                <!-- Đặc khu Côn Đảo Inset Frame -->
                <g class="hcm-condao-layer">
                  <rect x="${cb.x}" y="${cb.y}" width="${cb.w}" height="${cb.h}" rx="10" fill="#dbeefe" stroke="#334155" stroke-width="2.2"></rect>
                  <rect x="${cb.x}" y="${cb.y}" width="${cb.w}" height="30" rx="8" fill="#0369a1"></rect>
                  <text x="${cb.x + cb.w / 2}" y="${cb.y + 20}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">ĐẶC KHU CÔN ĐẢO (QĐ. CÔN SƠN)</text>
                  ${units.filter(u => u.isConDao).map(u => `
                    <path
                      class="hcm-unit-poly hcm-main-poly"
                      data-code="${esc(u.code)}"
                      data-type="${u.type}"
                      d="${u.d}"
                      style="--poly-fill: #fde68a; --poly-hover: #f59e0b;"
                    ></path>
                    <text class="hcm-map-label hcm-lbl-lg" x="${cb.x + cb.w / 2}" y="${cb.y + cb.h - 14}">Đặc khu Côn Đảo (75,79 km²)</text>
                  `).join('')}
                </g>

                ${legendBlock}
              </svg>
              <div class="map-hover-tooltip hcm-hover-tooltip" style="display:none;"></div>
            </div>
            <div class="pt-map-caption">
              🖱️ <strong>Lia chuột</strong> xem tên • <strong>Cuộn chuột / thanh trượt</strong> để phóng to • <strong>Nhấn đúp</strong> để phóng tới đơn vị.
            </div>
          </div>

          <div class="hcm-map-sidebar">
            <div class="hcm-detail-card" id="${containerId}-detail"></div>
            <div class="hcm-list-head">
              <span>Danh sách 168 ĐVHC cấp xã (nhấn để xem)</span>
              <span class="hcm-list-count" id="${containerId}-count">168</span>
            </div>
            <div class="hcm-unit-list" id="${containerId}-list"></div>
          </div>
        </div>
      </div>
    `;

    const svgWrap = host.querySelector('.hcm-svg-wrap');
    const svgEl = host.querySelector('.hcm-svg');
    const tooltipEl = host.querySelector('.hcm-hover-tooltip');
    const detailEl = host.querySelector(`#${containerId}-detail`);
    const listEl = host.querySelector(`#${containerId}-list`);
    const countEl = host.querySelector(`#${containerId}-count`);
    const searchInput = host.querySelector('.hcm-map-search');
    const zoomSlider = host.querySelector('.hcm-zoom-slider');
    const zoomReadout = host.querySelector('.hcm-zoom-readout');

    const unitMap = new Map(units.map(u => [u.code, u]));

    function applyViewBox(vb) {
      // Allow zooming all the way down to ~40 SVG units (~30x) so even tiny inner-city wards look big & crisp
      const w = Math.max(42, Math.min(mapData.width, vb.w));
      const h = Math.max(41, Math.min(mapData.height, vb.h));
      const x = Math.max(-50, Math.min(mapData.width - w + 50, vb.x));
      const y = Math.max(-50, Math.min(mapData.height - h + 50, vb.y));
      currentVb = { x, y, w, h };
      svgEl.setAttribute('viewBox', `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);

      const zoomRatio = mapData.width / w;
      const zoomPct = Math.round(zoomRatio * 100);
      if (zoomReadout) zoomReadout.textContent = `${zoomPct}%`;
      if (zoomSlider) zoomSlider.value = String(Math.min(2400, Math.max(100, zoomPct)));

      // Reveal medium & small labels progressively + scale text gently down so labels never blow up when zoomed 15x
      let tier = '1';
      if (zoomRatio >= 4.2) tier = '3';
      else if (zoomRatio >= 2.0) tier = '2';
      svgWrap.setAttribute('data-zoom-tier', tier);

      const invScale = Math.max(0.14, Math.min(1.0, 1.0 / Math.pow(zoomRatio, 0.72)));
      svgEl.style.setProperty('--hcm-lbl-scale', invScale.toFixed(3));
    }

    function zoomToUnit(code, preferInset) {
      const selector = preferInset
        ? `.hcm-inset-poly[data-code="${code}"]`
        : `.hcm-main-poly[data-code="${code}"]`;
      let polyEl = svgEl.querySelector(selector) || svgEl.querySelector(`.hcm-unit-poly[data-code="${code}"]`);
      if (!polyEl || typeof polyEl.getBBox !== 'function') return;
      const bb = polyEl.getBBox();
      if (!bb || (!bb.width && !bb.height)) return;
      const aspect = mapData.width / mapData.height;
      const span = Math.max(bb.width, bb.height * aspect) * 2.2;
      const w = Math.max(68, Math.min(mapData.width, span));
      const h = w / aspect;
      const cx = bb.x + bb.width / 2;
      const cy = bb.y + bb.height / 2;
      applyViewBox({ x: cx - w / 2, y: cy - h / 2, w, h });
    }

    function zoomAroundClientPoint(factor, clientX, clientY) {
      const rect = svgWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const pivotX = currentVb.x + rx * currentVb.w;
      const pivotY = currentVb.y + ry * currentVb.h;
      const nw = currentVb.w * factor;
      const nh = currentVb.h * factor;
      applyViewBox({
        x: pivotX - rx * nw,
        y: pivotY - ry * nh,
        w: nw,
        h: nh
      });
    }

    function matchesUnit(u) {
      if (typeFilter === 'INSET' && !u.din) return false;
      if (typeFilter !== 'ALL' && typeFilter !== 'INSET' && u.type !== typeFilter) return false;
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.code.toLowerCase().includes(q) ||
        u.typeLabel.toLowerCase().includes(q)
      );
    }

    function renderDetail(code) {
      const u = unitMap.get(code) || phuThoUnit;
      const badgeCls = u.type === 'PHUONG' ? 'hcm-tag-phuong' : (u.type === 'XA' ? 'hcm-tag-xa' : 'hcm-tag-dk');
      detailEl.innerHTML = `
        <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
          <div>
            <div class="hcm-detail-eyebrow">${hoveredCode ? '👁️ Đang lia chuột xem' : '📌 Đang chọn ĐVHC'}</div>
            <div class="hcm-detail-title">${esc(u.fullName)}</div>
          </div>
          <button type="button" class="hcm-zbtn" id="${containerId}-zoom-unit-btn" title="Phóng to bản đồ vào đúng đơn vị này">🔍 Phóng tới</button>
        </div>
        <div class="hcm-detail-tags" style="margin-top:6px;">
          <span class="hcm-tag ${badgeCls}">${esc(u.typeLabel)}</span>
          <span class="hcm-tag hcm-tag-code">Mã ĐVHC: ${esc(u.code)}</span>
          ${u.areaKm2 ? `<span class="hcm-tag hcm-tag-area">📏 ${u.areaKm2} km²</span>` : ''}
        </div>
        ${u.isPhuTho ? `
          <div class="hcm-phutho-callout">
            ⭐ <strong>Địa bàn trực tiếp của hệ thống này:</strong> Chi đoàn &amp; Chi hội LHTN Khu phố 9 — Phường Phú Thọ, TP. Hồ Chí Minh.
          </div>
        ` : ''}
      `;
      const zBtn = detailEl.querySelector(`#${containerId}-zoom-unit-btn`);
      if (zBtn) {
        zBtn.addEventListener('click', () => {
          zoomToUnit(u.code, false);
        });
      }
    }

    function syncStates() {
      const activeCode = hoveredCode || selectedCode;
      host.querySelectorAll('.hcm-unit-poly').forEach(el => {
        const c = el.dataset.code;
        const u = unitMap.get(c);
        const match = u ? matchesUnit(u) : true;
        el.classList.toggle('is-hovered', c === hoveredCode);
        el.classList.toggle('is-selected', c === selectedCode);
        el.classList.toggle('is-dimmed', !match);
      });
      host.querySelectorAll('.hcm-list-item').forEach(el => {
        el.classList.toggle('active', el.dataset.code === selectedCode);
        el.classList.toggle('hovered', el.dataset.code === hoveredCode);
      });
      renderDetail(activeCode);
    }

    function renderList() {
      const filtered = units
        .filter(matchesUnit)
        .sort((a, b) => {
          if (a.isPhuTho && !b.isPhuTho) return -1;
          if (!a.isPhuTho && b.isPhuTho) return 1;
          return a.fullName.localeCompare(b.fullName, 'vi');
        });
      countEl.textContent = `${filtered.length}/168`;
      if (filtered.length === 0) {
        listEl.innerHTML = `<div style="padding:14px; font-size:12.5px; color:var(--text-muted); text-align:center;">Không tìm thấy phường/xã/đặc khu phù hợp.</div>`;
        return;
      }
      listEl.innerHTML = filtered.map(u => {
        const dotCol = u.isPhuTho ? '#ef4444' : PASTEL_HOVER[u.c];
        return `
          <button type="button" class="hcm-list-item ${u.code === selectedCode ? 'active' : ''}" data-code="${esc(u.code)}" title="Nhấn để chọn và xem ${esc(u.fullName)}">
            <span class="hcm-item-dot" style="background:${dotCol};"></span>
            <span class="hcm-item-main">
              <strong>${esc(u.fullName)}${u.isPhuTho ? ' ⭐' : ''}</strong>
              <small>${esc(u.typeLabel)} • Mã ${esc(u.code)}${u.areaKm2 ? ` • ${u.areaKm2} km²` : ''}</small>
            </span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('.hcm-list-item').forEach(btn => {
        const c = btn.dataset.code;
        btn.addEventListener('click', () => {
          selectedCode = c;
          hoveredCode = null;
          zoomToUnit(c, false);
          syncStates();
        });
      });
    }

    function showTooltip(code, clientX, clientY) {
      const u = unitMap.get(code);
      if (!u) return;
      tooltipEl.innerHTML = `
        <div class="tt-title">${u.isPhuTho ? '⭐ ' : ''}${esc(u.fullName)}</div>
        <div class="tt-sub">${esc(u.typeLabel)} • Mã ĐVHC: ${esc(u.code)}${u.areaKm2 ? ` • Diện tích: ${u.areaKm2} km²` : ''}</div>
      `;
      tooltipEl.style.display = 'block';
      const rect = svgWrap.getBoundingClientRect();
      let left = clientX - rect.left + 14;
      let top = clientY - rect.top - 12;
      const ttW = tooltipEl.offsetWidth || 230;
      const ttH = tooltipEl.offsetHeight || 58;
      if (left + ttW > rect.width - 8) left = Math.max(8, clientX - rect.left - ttW - 14);
      if (top + ttH > rect.height - 8) top = Math.max(8, rect.height - ttH - 8);
      if (top < 8) top = 8;
      tooltipEl.style.left = `${left}px`;
      tooltipEl.style.top = `${top}px`;
    }

    // Polygon pointer events (hover + click select + dblclick zoom in)
    host.querySelectorAll('.hcm-unit-poly').forEach(el => {
      const code = el.dataset.code;
      const isInsetPoly = el.classList.contains('hcm-inset-poly');
      el.addEventListener('mouseenter', (ev) => {
        hoveredCode = code;
        syncStates();
        showTooltip(code, ev.clientX, ev.clientY);
      });
      el.addEventListener('mousemove', (ev) => {
        showTooltip(code, ev.clientX, ev.clientY);
      });
      el.addEventListener('mouseleave', () => {
        hoveredCode = null;
        tooltipEl.style.display = 'none';
        syncStates();
      });
      el.addEventListener('click', () => {
        selectedCode = code;
        syncStates();
      });
      el.addEventListener('dblclick', (ev) => {
        ev.preventDefault();
        selectedCode = code;
        zoomToUnit(code, isInsetPoly);
        syncStates();
      });
    });

    // Smooth mouse-wheel cursor-centered zooming inside map stage
    svgWrap.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 0.78 : 1.28;
      zoomAroundClientPoint(factor, ev.clientX, ev.clientY);
    }, { passive: false });

    // Panning on SVG when zoomed
    let isDragging = false;
    let dragStart = null;
    svgWrap.addEventListener('mousedown', (ev) => {
      if (ev.button !== 0) return;
      isDragging = true;
      dragStart = { x: ev.clientX, y: ev.clientY, vb: { ...currentVb } };
    });
    window.addEventListener('mousemove', (ev) => {
      if (!isDragging || !dragStart) return;
      const rect = svgWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((ev.clientX - dragStart.x) / rect.width) * dragStart.vb.w;
      const dy = ((ev.clientY - dragStart.y) / rect.height) * dragStart.vb.h;
      applyViewBox({
        x: dragStart.vb.x - dx,
        y: dragStart.vb.y - dy,
        w: dragStart.vb.w,
        h: dragStart.vb.h
      });
    });
    window.addEventListener('mouseup', () => {
      isDragging = false;
      dragStart = null;
    });

    // Zoom presets, +/- buttons & zoom slider
    host.querySelectorAll('[data-hcm-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.hcmPreset;
        if (p === 'FULL') applyViewBox(FULL_VB);
        else if (p === 'INSET') applyViewBox(INSET_VB);
        else if (p === 'PHUTHO') {
          selectedCode = phuThoUnit.code;
          applyViewBox(PHUTHO_VB);
          syncStates();
        } else if (p === 'CONDAO') {
          const cd = units.find(u => u.isConDao);
          if (cd) selectedCode = cd.code;
          applyViewBox(CONDAO_VB);
          syncStates();
        }
      });
    });

    host.querySelectorAll('[data-hcm-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const factor = btn.dataset.hcmZoom === 'in' ? 0.68 : 1.45;
        const nw = currentVb.w * factor;
        const nh = currentVb.h * factor;
        applyViewBox({
          x: currentVb.x + (currentVb.w - nw) / 2,
          y: currentVb.y + (currentVb.h - nh) / 2,
          w: nw,
          h: nh
        });
      });
    });

    if (zoomSlider) {
      zoomSlider.addEventListener('input', () => {
        const pct = Math.max(100, Number(zoomSlider.value) || 100);
        const ratio = pct / 100;
        const nw = mapData.width / ratio;
        const nh = mapData.height / ratio;
        applyViewBox({
          x: currentVb.x + (currentVb.w - nw) / 2,
          y: currentVb.y + (currentVb.h - nh) / 2,
          w: nw,
          h: nh
        });
      });
    }

    // Filter pills
    host.querySelectorAll('[data-hcm-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        typeFilter = btn.dataset.hcmFilter;
        host.querySelectorAll('[data-hcm-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (typeFilter === 'INSET') applyViewBox(INSET_VB);
        else if (typeFilter === 'DAC_KHU') applyViewBox(CONDAO_VB);
        else if (typeFilter === 'ALL') applyViewBox(FULL_VB);
        renderList();
        syncStates();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value.trim();
        renderList();
        const first = units.find(matchesUnit);
        if (searchTerm && first) {
          selectedCode = first.code;
          zoomToUnit(first.code, false);
        }
        syncStates();
      });
    }

    renderList();
    syncStates();
    applyViewBox(FULL_VB);
  };
})();
