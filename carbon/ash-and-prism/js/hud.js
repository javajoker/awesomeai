/*
 * hud.js — Swiss-Japanese Crystallographic Monograph Overlay ("Lattice Lens")
 * and 1080p Video Export Compositor for "Ash & Prism" (Carbon · Z = 6).
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});
  const { MOVEMENTS } = Carbon.Script;

  function HUD(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = 720;
    this.dpr = 1;
  }

  HUD.prototype.resize = function (cssW, cssH, dpr) {
    this.dpr = dpr;
    this.width = Math.max(320, Math.round(cssW * dpr));
    this.height = Math.max(180, Math.round(cssH * dpr));
    if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
  };

  HUD.prototype.drawLens = function (opts) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const dpr = this.dpr;
    ctx.clearRect(0, 0, w, h);

    if (!opts.enabled) return;

    const mvt = MOVEMENTS[opts.mvtIdx] || MOVEMENTS[0];
    const t = opts.time || 0;
    const c60Fold = opts.c60Fold !== undefined ? opts.c60Fold : 1;
    const pad = Math.round(28 * dpr);
    const mono = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    const fontSm = Math.max(10, Math.round(11 * dpr));
    const fontMd = Math.max(11, Math.round(12.5 * dpr));

    ctx.save();
    ctx.strokeStyle = 'rgba(239, 233, 222, 0.24)';
    ctx.fillStyle = 'rgba(239, 233, 222, 0.80)';
    ctx.lineWidth = Math.max(1, dpr * 0.9);

    // Corner editorial registration crosshairs
    const tick = 14 * dpr;
    const corners = [
      [pad, pad + 44 * dpr, 1, 1],
      [w - pad, pad + 44 * dpr, -1, 1],
      [pad, h - pad - 56 * dpr, 1, -1],
      [w - pad, h - pad - 56 * dpr, -1, -1]
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * tick);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * tick, cy);
      ctx.stroke();
    }

    // Bottom-left atomic marginalia block (clear of transport strip)
    const lx = pad + 8 * dpr;
    const ly = h - pad - 74 * dpr;
    ctx.font = `500 ${fontSm}px ${mono}`;
    ctx.fillStyle = mvt.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`6 · C · 12.011  —  ${mvt.roman} · ${mvt.metric}`, lx, ly - 18 * dpr);
    ctx.fillStyle = 'rgba(239, 233, 222, 0.72)';
    ctx.fillText(mvt.formula, lx, ly);

    // Right-side bespoke geometric diagram per movement
    const gx = w - pad - 54 * dpr;
    const gy = h - pad - 102 * dpr;
    const gr = 32 * dpr;

    ctx.strokeStyle = 'rgba(239, 233, 222, 0.18)';
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = mvt.accent;
    ctx.lineWidth = Math.max(1.2, dpr * 1.25);

    if (opts.mvtIdx === 0) {
      // Triple-alpha resonant triangle gauge
      const phase = (t % 30) / 30;
      const spread = 0.45 + 0.5 * (1 - Math.min(1, phase * 1.8));
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2 + t * 0.35;
        const px = gx + Math.cos(a) * gr * spread;
        const py = gy + Math.sin(a) * gr * spread;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = mvt.accent;
      ctx.font = `500 ${fontSm}px ${mono}`;
      ctx.textAlign = 'center';
      ctx.fillText('0⁺', gx, gy + 4 * dpr);
    } else if (opts.mvtIdx === 1) {
      // Concentric capillary absorption ring
      for (let k = 1; k <= 3; k++) {
        ctx.globalAlpha = 0.3 + k * 0.2;
        ctx.beginPath();
        ctx.arc(gx, gy, gr * (k / 3.2), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (opts.mvtIdx === 2) {
      // Exact 120.00° planar bond-angle arc
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(-Math.PI / 2) * gr * 0.9, gy + Math.sin(-Math.PI / 2) * gr * 0.9);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(Math.PI / 6) * gr * 0.9, gy + Math.sin(Math.PI / 6) * gr * 0.9);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos((5 * Math.PI) / 6) * gr * 0.9, gy + Math.sin((5 * Math.PI) / 6) * gr * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.44, -Math.PI / 2, Math.PI / 6);
      ctx.stroke();
      ctx.fillStyle = mvt.accent;
      ctx.font = `500 ${fontMd}px ${mono}`;
      ctx.textAlign = 'center';
      ctx.fillText('120°', gx, gy + gr + 16 * dpr);
    } else if (opts.mvtIdx === 3) {
      // Euler Pentagon/Hexagon closure gauge
      const pct = Math.round(c60Fold * 100);
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        const px = gx + Math.cos(a) * gr * 0.72;
        const py = gy + Math.sin(a) * gr * 0.72;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = mvt.accent;
      ctx.font = `500 ${fontSm}px ${mono}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${pct}%`, gx, gy + 4 * dpr);
      ctx.fillText('V−E+F=2', gx, gy + gr + 16 * dpr);
    } else if (opts.mvtIdx === 4) {
      // Mini Cauchy dispersion curve n(λ)
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const px = gx - gr * 0.72 + u * gr * 1.44;
        const py = gy + gr * 0.45 - Math.pow(u, 1.8) * gr * 0.9;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = mvt.accent;
      ctx.font = `500 ${fontSm}px ${mono}`;
      ctx.textAlign = 'center';
      ctx.fillText('109.47°', gx, gy + gr + 16 * dpr);
    } else {
      // Six-state carbon orbital emblem
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + t * 0.25;
        ctx.beginPath();
        ctx.arc(gx + Math.cos(a) * gr * 0.68, gy + Math.sin(a) * gr * 0.68, 2.8 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = mvt.accent;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(gx, gy, 4 * dpr, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  HUD.prototype.renderExportComposite = function (outCtx, w, h, glCanvas, caption, mvtLabel, lang) {
    outCtx.clearRect(0, 0, w, h);
    outCtx.drawImage(glCanvas, 0, 0, w, h);
    if (this.canvas) outCtx.drawImage(this.canvas, 0, 0, w, h);

    if (mvtLabel) {
      outCtx.save();
      outCtx.font = '500 22px ui-monospace, "SF Mono", Menlo, monospace';
      outCtx.fillStyle = 'rgba(239, 233, 222, 0.72)';
      outCtx.textAlign = 'left';
      outCtx.textBaseline = 'top';
      outCtx.fillText(mvtLabel, 56, 44);
      outCtx.restore();
    }

    if (caption && caption.text && caption.opacity > 0.01) {
      outCtx.save();
      outCtx.globalAlpha = caption.opacity;
      const isCJK = lang === 'zh' || lang === 'ja';
      const serif = isCJK
        ? '"Songti SC", "Hiragino Mincho ProN", "Noto Serif CJK SC", serif'
        : '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
      outCtx.font = `400 ${isCJK ? 40 : 42}px ${serif}`;
      outCtx.textAlign = 'center';
      outCtx.textBaseline = 'bottom';
      outCtx.shadowColor = 'rgba(9, 10, 14, 0.92)';
      outCtx.shadowBlur = 22;
      outCtx.fillStyle = '#f5f0e6';
      outCtx.fillText(caption.text, w * 0.5, h - 78, w * 0.82);
      outCtx.restore();
    }
  };

  Carbon.HUD = HUD;
})(window);
