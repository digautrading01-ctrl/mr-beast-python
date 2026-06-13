(function () {
  'use strict';

  // ─── CANVAS DIMENSIONS ──────────────────────────────────────────────────────
  const W = 1280, H = 720;

  // ─── FONT STACKS ────────────────────────────────────────────────────────────
  const FONTS = {
    bebas: '"Bebas Neue", Impact, "Arial Narrow", sans-serif',
    impact: 'Impact, "Arial Narrow", "Haettenschweiler", sans-serif',
    arial_black: '"Arial Black", "Gadget", sans-serif',
  };

  // ─── STATE ───────────────────────────────────────────────────────────────────
  let _idCounter = 0;
  function uid() { return 'tl' + (++_idCounter); }

  function defaultTextLayer(overrides) {
    return Object.assign({
      id: uid(),
      text: 'YOUR TEXT',
      fontSize: 120,
      fontFamily: 'bebas',
      fontWeight: '700',
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 12,
      shadowColor: 'rgba(0,0,0,0.85)',
      shadowBlur: 20,
      shadowOffsetX: 4,
      shadowOffsetY: 4,
      x: 0.05,
      y: 0.1,
      align: 'left',
      badge: false,
      badgeColor: '#CC0000',
    }, overrides);
  }

  const State = {
    background: {
      type: 'gradient',
      color: '#CC0000',
      gradient: { type: 'linear', angle: 135, stops: [[0, '#CC0000'], [1, '#FF4400']] },
      imageEl: null,
      tint: 0.4,
    },
    textLayers: [],
    imageLayer: { el: null, x: 0.55, y: 0.0, scale: 1.0, opacity: 1.0 },
    decorators: { showArrow: false, arrowDir: 'right', arrowX: 0.45, arrowY: 0.5, showStarburst: false, starburstColor1: '#FFFFFF', starburstColor2: '#FFD700' },
    activeLayerId: null,
    hitAreas: [],
  };

  // ─── CANVAS REFS ─────────────────────────────────────────────────────────────
  const previewCanvas = document.getElementById('previewCanvas');
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = W;
  exportCanvas.height = H;

  // ─── RENDERER ────────────────────────────────────────────────────────────────
  function renderToCtx(ctx, cw, ch, forExport) {
    ctx.clearRect(0, 0, cw, ch);

    // Layer 0: Background
    drawBackground(ctx, cw, ch);

    // Layer 2: Starburst (behind photo)
    if (State.decorators.showStarburst) {
      drawStarburst(ctx, cw, ch);
    }

    // Layer 3: Photo overlay
    const img = State.imageLayer;
    if (img.el) {
      const iw = img.el.naturalWidth || img.el.width;
      const ih = img.el.naturalHeight || img.el.height;
      const scale = img.scale;
      const drawH = ch * scale;
      const drawW = iw / ih * drawH;
      ctx.save();
      ctx.globalAlpha = img.opacity;
      ctx.drawImage(img.el, img.x * cw, img.y * ch, drawW, drawH);
      ctx.restore();
    }

    // Layer 4: Arrow decorator
    if (State.decorators.showArrow) {
      drawArrow(ctx, cw, ch);
    }

    // Layer 5–6: Text layers + badges
    const hitAreas = [];
    for (const layer of State.textLayers) {
      const bbox = drawTextLayer(ctx, layer, cw, ch);
      hitAreas.push({ id: layer.id, ...bbox });
    }
    State.hitAreas = hitAreas;

    // Layer 7: Selection handles (preview only)
    if (!forExport && State.activeLayerId) {
      const ha = State.hitAreas.find(h => h.id === State.activeLayerId);
      if (ha) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(ha.x - 4, ha.y - 4, ha.w + 8, ha.h + 8);
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
  }

  function render() {
    const ctx = previewCanvas.getContext('2d');
    renderToCtx(ctx, previewCanvas.width, previewCanvas.height, false);
  }

  // ─── BACKGROUND ──────────────────────────────────────────────────────────────
  function drawBackground(ctx, cw, ch) {
    const bg = State.background;
    if (bg.type === 'solid') {
      ctx.fillStyle = bg.color;
      ctx.fillRect(0, 0, cw, ch);
    } else if (bg.type === 'gradient') {
      const g = bg.gradient;
      let grad;
      if (g.type === 'linear') {
        const rad = (g.angle * Math.PI) / 180;
        const x1 = cw / 2 - Math.cos(rad) * cw / 2;
        const y1 = ch / 2 - Math.sin(rad) * ch / 2;
        const x2 = cw / 2 + Math.cos(rad) * cw / 2;
        const y2 = ch / 2 + Math.sin(rad) * ch / 2;
        grad = ctx.createLinearGradient(x1, y1, x2, y2);
      } else {
        grad = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, Math.max(cw, ch) * 0.7);
      }
      for (const [pos, color] of g.stops) {
        grad.addColorStop(pos, color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
    } else if (bg.type === 'image' && bg.imageEl) {
      ctx.drawImage(bg.imageEl, 0, 0, cw, ch);
      ctx.fillStyle = `rgba(0,0,0,${bg.tint})`;
      ctx.fillRect(0, 0, cw, ch);
    } else {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, cw, ch);
    }
  }

  // ─── TEXT LAYER ──────────────────────────────────────────────────────────────
  function drawTextLayer(ctx, layer, cw, ch) {
    const fontSize = layer.fontSize * (cw / W);
    const x = layer.x * cw;
    const y = layer.y * ch;

    ctx.save();
    ctx.font = `${layer.fontWeight} ${fontSize}px ${FONTS[layer.fontFamily] || FONTS.bebas}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = layer.align;

    const metrics = ctx.measureText(layer.text);
    const textW = metrics.width;
    const textH = fontSize * 1.1;

    let bboxX = x;
    if (layer.align === 'center') bboxX = x - textW / 2;
    if (layer.align === 'right') bboxX = x - textW;

    // Badge background
    if (layer.badge) {
      const pad = { x: fontSize * 0.18, y: fontSize * 0.08 };
      ctx.save();
      ctx.fillStyle = layer.badgeColor;
      roundRect(ctx, bboxX - pad.x, y - pad.y, textW + pad.x * 2, textH + pad.y * 2, fontSize * 0.08);
      ctx.fill();
      ctx.restore();
    }

    // Pass 1: Shadow + fill
    ctx.shadowColor = layer.shadowColor;
    ctx.shadowBlur = layer.shadowBlur * (cw / W);
    ctx.shadowOffsetX = layer.shadowOffsetX * (cw / W);
    ctx.shadowOffsetY = layer.shadowOffsetY * (cw / W);
    ctx.fillStyle = layer.color;
    ctx.fillText(layer.text, x, y);

    // Pass 2: Thick stroke (no shadow)
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = layer.strokeWidth * (cw / W) * 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = layer.strokeColor;
    ctx.strokeText(layer.text, x, y);

    // Pass 3: Fill on top
    ctx.fillStyle = layer.color;
    ctx.fillText(layer.text, x, y);

    ctx.restore();

    return { x: bboxX, y, w: textW, h: textH };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  // ─── STARBURST ───────────────────────────────────────────────────────────────
  function drawStarburst(ctx, cw, ch) {
    ctx.save();
    const cx = cw * 0.75, cy = ch * 0.5;
    const rays = 18;
    const maxR = Math.max(cw, ch) * 0.55;
    const c1 = State.decorators.starburstColor1 || '#FFFFFF';
    const c2 = State.decorators.starburstColor2 || '#FFD700';
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const a1 = angle - Math.PI / rays;
      const a2 = angle + Math.PI / rays;
      ctx.lineTo(cx + Math.cos(a1) * maxR, cy + Math.sin(a1) * maxR);
      ctx.lineTo(cx + Math.cos(a2) * maxR, cy + Math.sin(a2) * maxR);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.fill();
    }
    ctx.restore();
  }

  // ─── ARROW ───────────────────────────────────────────────────────────────────
  function drawArrow(ctx, cw, ch) {
    const d = State.decorators;
    const ax = d.arrowX * cw;
    const ay = d.arrowY * ch;
    const size = cw * 0.06;

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = size * 0.12;
    ctx.lineJoin = 'round';

    const dirs = {
      right: 0,
      down: Math.PI / 2,
      left: Math.PI,
      up: -Math.PI / 2,
    };
    const angle = dirs[d.arrowDir] || 0;

    ctx.translate(ax, ay);
    ctx.rotate(angle);

    // Arrow shape pointing right
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, -size * 0.3);
    ctx.lineTo(size * 0.2, -size * 0.3);
    ctx.lineTo(size * 0.2, -size * 0.55);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(size * 0.2, size * 0.55);
    ctx.lineTo(size * 0.2, size * 0.3);
    ctx.lineTo(-size * 0.5, size * 0.3);
    ctx.closePath();

    ctx.stroke();
    ctx.fill();

    ctx.restore();
  }

  // ─── INTERACTIONS ────────────────────────────────────────────────────────────
  let dragging = null;
  let dragOffset = { x: 0, y: 0 };

  function canvasCoords(e) {
    const rect = previewCanvas.getBoundingClientRect();
    const scaleX = previewCanvas.width / rect.width;
    const scaleY = previewCanvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function hitTest(px, py) {
    // Check text layers in reverse order (top-drawn last = visually on top)
    for (let i = State.hitAreas.length - 1; i >= 0; i--) {
      const ha = State.hitAreas[i];
      if (px >= ha.x - 8 && px <= ha.x + ha.w + 8 && py >= ha.y - 8 && py <= ha.y + ha.h + 8) {
        return { type: 'text', id: ha.id };
      }
    }
    // Check image layer
    const img = State.imageLayer;
    if (img.el) {
      const iw = img.el.naturalWidth || img.el.width;
      const ih = img.el.naturalHeight || img.el.height;
      const cw = previewCanvas.width, ch = previewCanvas.height;
      const drawH = ch * img.scale;
      const drawW = iw / ih * drawH;
      const ix = img.x * cw, iy = img.y * ch;
      if (px >= ix && px <= ix + drawW && py >= iy && py <= iy + drawH) {
        return { type: 'image' };
      }
    }
    // Check arrow
    if (State.decorators.showArrow) {
      const cw = previewCanvas.width, ch = previewCanvas.height;
      const ax = State.decorators.arrowX * cw;
      const ay = State.decorators.arrowY * ch;
      const size = cw * 0.07;
      if (px >= ax - size && px <= ax + size && py >= ay - size && py <= ay + size) {
        return { type: 'arrow' };
      }
    }
    return null;
  }

  previewCanvas.addEventListener('mousedown', onDown);
  previewCanvas.addEventListener('touchstart', onDown, { passive: true });

  function onDown(e) {
    const { x, y } = canvasCoords(e);
    const hit = hitTest(x, y);
    if (hit) {
      dragging = hit;
      if (hit.type === 'text') {
        const layer = State.textLayers.find(l => l.id === hit.id);
        if (layer) {
          dragOffset.x = x / previewCanvas.width - layer.x;
          dragOffset.y = y / previewCanvas.height - layer.y;
          setActiveLayer(hit.id);
        }
      } else if (hit.type === 'image') {
        dragOffset.x = x / previewCanvas.width - State.imageLayer.x;
        dragOffset.y = y / previewCanvas.height - State.imageLayer.y;
      } else if (hit.type === 'arrow') {
        dragOffset.x = x / previewCanvas.width - State.decorators.arrowX;
        dragOffset.y = y / previewCanvas.height - State.decorators.arrowY;
      }
    } else {
      setActiveLayer(null);
    }
  }

  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: true });

  function onMove(e) {
    if (!dragging) return;
    const { x, y } = canvasCoords(e);
    if (dragging.type === 'text') {
      const layer = State.textLayers.find(l => l.id === dragging.id);
      if (layer) {
        layer.x = Math.max(0, Math.min(1, x / previewCanvas.width - dragOffset.x));
        layer.y = Math.max(0, Math.min(0.9, y / previewCanvas.height - dragOffset.y));
        syncLayerCardControls(layer);
        render();
      }
    } else if (dragging.type === 'image') {
      // Allow moving beyond canvas edges (no clamp limits)
      State.imageLayer.x = x / previewCanvas.width - dragOffset.x;
      State.imageLayer.y = y / previewCanvas.height - dragOffset.y;
      syncImageControls();
      render();
    } else if (dragging.type === 'arrow') {
      State.decorators.arrowX = Math.max(0, Math.min(1, x / previewCanvas.width - dragOffset.x));
      State.decorators.arrowY = Math.max(0, Math.min(1, y / previewCanvas.height - dragOffset.y));
      render();
    }
  }

  window.addEventListener('mouseup', () => { dragging = null; });
  window.addEventListener('touchend', () => { dragging = null; });

  // ─── ACTIVE LAYER ────────────────────────────────────────────────────────────
  function setActiveLayer(id) {
    State.activeLayerId = id;
    document.querySelectorAll('.layer-card').forEach(card => {
      card.classList.toggle('active', card.dataset.layerId === id);
    });
    render();
  }

  // ─── PRESETS ─────────────────────────────────────────────────────────────────
  function applyPreset(preset) {
    const p = JSON.parse(JSON.stringify(preset));

    State.background = p.background;
    State.background.imageEl = null;

    // Reassign unique IDs
    State.textLayers = p.textLayers.map(l => ({ ...l, id: uid() }));
    State.imageLayer = { ...p.imageLayer, el: null };
    State.decorators = p.decorators;
    State.activeLayerId = null;

    syncAllControls();
    buildLayerCards();
    render();

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.presetId === preset.id);
    });
  }

  // ─── SIDEBAR BUILD ────────────────────────────────────────────────────────────
  function buildPresets() {
    const grid = document.getElementById('presetGrid');
    grid.innerHTML = '';
    PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.className = 'preset-btn';
      btn.dataset.presetId = preset.id;

      const swatch = document.createElement('canvas');
      swatch.className = 'preset-swatch';
      swatch.width = 56;
      swatch.height = 36;
      const sc = swatch.getContext('2d');
      preset.swatchColors.forEach((color, i) => {
        sc.fillStyle = color;
        sc.fillRect(i * 19, 0, 19, 36);
      });

      const name = document.createElement('span');
      name.textContent = preset.name;

      btn.appendChild(swatch);
      btn.appendChild(name);
      btn.addEventListener('click', () => applyPreset(preset));
      grid.appendChild(btn);
    });
  }

  function buildLayerCards() {
    const container = document.getElementById('layerCards');
    container.innerHTML = '';
    State.textLayers.forEach(layer => {
      container.appendChild(createLayerCard(layer));
    });
  }

  function createLayerCard(layer) {
    const card = document.createElement('div');
    card.className = 'layer-card' + (layer.id === State.activeLayerId ? ' open active' : '');
    card.dataset.layerId = layer.id;

    card.innerHTML = `
      <div class="layer-card-header">
        <span class="layer-card-title">${escHtml(layer.text)}</span>
        <span class="chevron">▼</span>
      </div>
      <div class="layer-card-body">
        <div class="form-row">
          <label>Text</label>
          <input type="text" class="lc-text" value="${escHtml(layer.text)}" placeholder="Enter text">
        </div>
        <div class="form-row">
          <label>Font</label>
          <select class="lc-font">
            <option value="bebas" ${layer.fontFamily === 'bebas' ? 'selected' : ''}>Bebas Neue</option>
            <option value="impact" ${layer.fontFamily === 'impact' ? 'selected' : ''}>Impact</option>
            <option value="arial_black" ${layer.fontFamily === 'arial_black' ? 'selected' : ''}>Arial Black</option>
          </select>
        </div>
        <div class="form-row">
          <label>Size: <span class="lc-size-val">${layer.fontSize}</span>px</label>
          <div class="slider-row">
            <input type="range" class="lc-size" min="20" max="300" value="${layer.fontSize}">
          </div>
        </div>
        <div class="color-row" style="margin-bottom:10px">
          <span>Fill Color</span>
          <input type="color" class="lc-color" value="${layer.color}">
          <span>Stroke</span>
          <input type="color" class="lc-stroke-color" value="${layer.strokeColor}">
        </div>
        <div class="form-row">
          <label>Stroke Width: <span class="lc-sw-val">${layer.strokeWidth}</span></label>
          <div class="slider-row">
            <input type="range" class="lc-stroke-width" min="0" max="40" value="${layer.strokeWidth}">
          </div>
        </div>
        <div class="form-row">
          <label>Align</label>
          <select class="lc-align">
            <option value="left" ${layer.align === 'left' ? 'selected' : ''}>Left</option>
            <option value="center" ${layer.align === 'center' ? 'selected' : ''}>Center</option>
            <option value="right" ${layer.align === 'right' ? 'selected' : ''}>Right</option>
          </select>
        </div>
        <div class="form-row-inline">
          <label>Number Badge</label>
          <input type="checkbox" class="lc-badge" ${layer.badge ? 'checked' : ''}>
          <input type="color" class="lc-badge-color" value="${layer.badgeColor}" title="Badge color">
        </div>
        <div class="form-row">
          <label>Position Presets</label>
          <div class="position-presets">
            <button class="pos-btn" data-px="0.03" data-py="0.05">↖ TL</button>
            <button class="pos-btn" data-px="0.5" data-py="0.05">↑ TC</button>
            <button class="pos-btn" data-px="0.97" data-py="0.05">↗ TR</button>
            <button class="pos-btn" data-px="0.03" data-py="0.5">← ML</button>
            <button class="pos-btn" data-px="0.5" data-py="0.5">⊕ MC</button>
            <button class="pos-btn" data-px="0.97" data-py="0.5">→ MR</button>
            <button class="pos-btn" data-px="0.03" data-py="0.82">↙ BL</button>
            <button class="pos-btn" data-px="0.5" data-py="0.82">↓ BC</button>
            <button class="pos-btn" data-px="0.97" data-py="0.82">↘ BR</button>
          </div>
        </div>
        <button class="btn btn-danger btn-full lc-delete">Delete Layer</button>
      </div>
    `;

    // Wire events
    const header = card.querySelector('.layer-card-header');
    header.addEventListener('click', () => {
      card.classList.toggle('open');
      setActiveLayer(card.classList.contains('open') ? layer.id : null);
    });

    const bind = (sel, prop, transform) => {
      const el = card.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        const val = transform ? transform(el.value) : el.value;
        layer[prop] = val;
        if (prop === 'text') {
          card.querySelector('.layer-card-title').textContent = layer.text || '(empty)';
        }
        render();
      });
    };

    bind('.lc-text', 'text');
    bind('.lc-font', 'fontFamily');
    bind('.lc-color', 'color');
    bind('.lc-stroke-color', 'strokeColor');
    bind('.lc-align', 'align');
    bind('.lc-badge-color', 'badgeColor');

    const sizeSlider = card.querySelector('.lc-size');
    sizeSlider.addEventListener('input', () => {
      layer.fontSize = parseInt(sizeSlider.value);
      card.querySelector('.lc-size-val').textContent = layer.fontSize;
      render();
    });

    const swSlider = card.querySelector('.lc-stroke-width');
    swSlider.addEventListener('input', () => {
      layer.strokeWidth = parseInt(swSlider.value);
      card.querySelector('.lc-sw-val').textContent = layer.strokeWidth;
      render();
    });

    const badgeChk = card.querySelector('.lc-badge');
    badgeChk.addEventListener('change', () => { layer.badge = badgeChk.checked; render(); });

    card.querySelectorAll('.pos-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        layer.x = parseFloat(btn.dataset.px);
        layer.y = parseFloat(btn.dataset.py);
        // Adjust align for center/right
        if (layer.x > 0.6) layer.align = 'right';
        else if (layer.x > 0.3) layer.align = 'center';
        else layer.align = 'left';
        card.querySelector('.lc-align').value = layer.align;
        render();
      });
    });

    card.querySelector('.lc-delete').addEventListener('click', () => {
      State.textLayers = State.textLayers.filter(l => l.id !== layer.id);
      if (State.activeLayerId === layer.id) State.activeLayerId = null;
      card.remove();
      render();
    });

    return card;
  }

  function syncLayerCardControls(layer) {
    // Sync position sliders if needed (currently no per-axis sliders, just drag)
  }

  function syncImageControls() {
    const img = State.imageLayer;
    const scaleEl = document.getElementById('imgScale');
    const opEl = document.getElementById('imgOpacity');
    if (scaleEl) scaleEl.value = img.scale;
    if (opEl) opEl.value = img.opacity;
  }

  function syncAllControls() {
    // Background
    const bg = State.background;
    setActiveBgTab(bg.type);
    document.getElementById('bgColor').value = bg.color || '#CC0000';
    const g = bg.gradient;
    if (g) {
      document.getElementById('gradType').value = g.type;
      const angle = g.angle || 135;
      document.getElementById('gradAngle').value = angle;
      document.getElementById('gradAngleVal').textContent = angle + '°';
      document.getElementById('gradStop1').value = g.stops[0][1];
      document.getElementById('gradStop2').value = g.stops[1][1];
    }
    // Decorators
    const dec = State.decorators;
    document.getElementById('showArrow').checked = dec.showArrow;
    document.getElementById('arrowDir').value = dec.arrowDir;
    document.getElementById('showStarburst').checked = dec.showStarburst;
    document.getElementById('starburstColor1').value = dec.starburstColor1 || '#FFFFFF';
    document.getElementById('starburstColor2').value = dec.starburstColor2 || '#FFD700';

    syncImageControls();
  }

  // ─── BACKGROUND CONTROLS ─────────────────────────────────────────────────────
  function setActiveBgTab(type) {
    document.querySelectorAll('.radio-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.bgType === type);
    });
    document.getElementById('solidControls').classList.toggle('hidden', type !== 'solid');
    document.getElementById('gradientControls').classList.toggle('hidden', type !== 'gradient');
    document.getElementById('bgImageControls').classList.toggle('hidden', type !== 'image');
  }

  document.querySelectorAll('.radio-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const type = tab.dataset.bgType;
      State.background.type = type;
      setActiveBgTab(type);
      render();
    });
  });

  document.getElementById('bgColor').addEventListener('input', e => {
    State.background.color = e.target.value;
    render();
  });

  ['gradType', 'gradAngle', 'gradStop1', 'gradStop2'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      const g = State.background.gradient;
      g.type = document.getElementById('gradType').value;
      g.angle = parseInt(document.getElementById('gradAngle').value);
      g.stops[0][1] = document.getElementById('gradStop1').value;
      g.stops[1][1] = document.getElementById('gradStop2').value;
      document.getElementById('gradAngleVal').textContent = g.angle + '°';
      render();
    });
  });

  // Background image upload
  document.getElementById('bgImageUpload').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => { State.background.imageEl = img; render(); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('bgTint').addEventListener('input', e => {
    State.background.tint = parseFloat(e.target.value);
    document.getElementById('bgTintVal').textContent = State.background.tint.toFixed(1);
    render();
  });

  // ─── ADD TEXT LAYER ───────────────────────────────────────────────────────────
  document.getElementById('addLayerBtn').addEventListener('click', () => {
    const layer = defaultTextLayer({ text: 'NEW TEXT', x: 0.05, y: 0.1 + State.textLayers.length * 0.2 });
    State.textLayers.push(layer);
    const card = createLayerCard(layer);
    document.getElementById('layerCards').appendChild(card);
    setActiveLayer(layer.id);
    card.classList.add('open');
    render();
  });

  // ─── PHOTO OVERLAY ───────────────────────────────────────────────────────────
  document.getElementById('photoUpload').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => { State.imageLayer.el = img; render(); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('imgScale').addEventListener('input', e => {
    State.imageLayer.scale = parseFloat(e.target.value);
    document.getElementById('imgScaleVal').textContent = parseFloat(e.target.value).toFixed(2);
    render();
  });

  document.getElementById('imgOpacity').addEventListener('input', e => {
    State.imageLayer.opacity = parseFloat(e.target.value);
    document.getElementById('imgOpacityVal').textContent = parseFloat(e.target.value).toFixed(2);
    render();
  });

  document.getElementById('removePhoto').addEventListener('click', () => {
    State.imageLayer.el = null;
    document.getElementById('photoUpload').value = '';
    render();
  });

  // ─── DECORATORS ───────────────────────────────────────────────────────────────
  document.getElementById('showArrow').addEventListener('change', e => {
    State.decorators.showArrow = e.target.checked;
    render();
  });
  document.getElementById('arrowDir').addEventListener('change', e => {
    State.decorators.arrowDir = e.target.value;
    render();
  });
  document.getElementById('showStarburst').addEventListener('change', e => {
    State.decorators.showStarburst = e.target.checked;
    render();
  });
  document.getElementById('starburstColor1').addEventListener('input', e => {
    State.decorators.starburstColor1 = e.target.value;
    render();
  });
  document.getElementById('starburstColor2').addEventListener('input', e => {
    State.decorators.starburstColor2 = e.target.value;
    render();
  });

  // ─── EXPORT ──────────────────────────────────────────────────────────────────
  function renderExport() {
    const ctx = exportCanvas.getContext('2d');
    renderToCtx(ctx, W, H, true);
  }

  document.getElementById('exportPng').addEventListener('click', () => {
    renderExport();
    const link = document.createElement('a');
    link.download = 'mrbeast-thumbnail.png';
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
    showToast('PNG downloaded!');
  });

  document.getElementById('copyClipboard').addEventListener('click', () => {
    renderExport();
    exportCanvas.toBlob(async blob => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Copied to clipboard!');
      } catch (err) {
        showToast('Copy failed — use Download PNG instead');
      }
    }, 'image/png');
  });

  // ─── TOAST ───────────────────────────────────────────────────────────────────
  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // ─── SECTION ACCORDIONS ───────────────────────────────────────────────────────
  document.querySelectorAll('.section-header').forEach(header => {
    header.addEventListener('click', () => {
      header.closest('.section').classList.toggle('open');
    });
  });

  // ─── UTILS ───────────────────────────────────────────────────────────────────
  function escHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ─── INIT ────────────────────────────────────────────────────────────────────
  buildPresets();
  // Apply first preset on load
  applyPreset(PRESETS[0]);

  // Open first sections by default
  document.querySelectorAll('.section').forEach((s, i) => {
    if (i < 3) s.classList.add('open');
  });

})();
