(function (global) {
  'use strict';

  const MathCinema = (global.MathCinema = global.MathCinema || {});

  // Precompute Feigenbaum logistic bifurcation points for Movement IX logic canvas
  const BIFURCATION_PTS = [];
  (function buildBifurcation() {
    for (let i = 0; i < 160; i++) {
      const r = 2.5 + (i / 159) * 1.49;
      let x = 0.5;
      for (let k = 0; k < 120; k++) x = r * x * (1 - x);
      for (let k = 0; k < 22; k++) {
        x = r * x * (1 - x);
        BIFURCATION_PTS.push([i / 159, x]);
      }
    }
  })();

  class LogicInspector {
    constructor() {
      this.canvas = document.getElementById('logic-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.elBranchTag = document.getElementById('logic-branch-tag');
      this.elStepBadge = document.getElementById('logic-step-badge');
      this.elFormula = document.getElementById('logic-formula');
      this.elExplanation = document.getElementById('logic-explanation');
      this.elDiagramTitle = document.getElementById('logic-diagram-title');
      this.elTelemetry = document.getElementById('logic-telemetry');
      this.elCode = document.getElementById('logic-code');

      this.lastChapterId = null;
      this.lastStepIdx = -1;
      this.lastCodeLine = -1;
      this.telemetryCounter = 0;
      this.resize();
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(160, Math.round(rect.width * dpr));
      const targetH = Math.max(90, Math.round(rect.height * dpr));
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }

    update(frameState) {
      const { chapter, index, stepIdx, codeLine, telemetry, logicState } = frameState;
      const i18n = global.CinemaI18n;
      const lang = i18n ? i18n.getLang() : 'en';
      const locChapter = i18n ? i18n.getLocalizedChapter('math', chapter, index, lang) : chapter;

      // Update chapter static metadata when movement or language changes
      const chapterKey = `${chapter.id}:${lang}`;
      const chapterChanged = this.lastChapterId !== chapterKey;
      if (chapterChanged) {
        this.lastChapterId = chapterKey;
        this.lastStepIdx = -1;
        this.lastCodeLine = -1;
        if (this.elBranchTag) this.elBranchTag.textContent = locChapter.tag;
        if (this.elDiagramTitle) this.elDiagramTitle.textContent = locChapter.diagramTitle;
        this._renderCodeBlock(locChapter.code, codeLine);
      }

      if (this.lastStepIdx !== stepIdx) {
        this.lastStepIdx = stepIdx;
        const ui = i18n ? i18n.getUI() : null;
        const lawLbl = (ui && ui.stepLabels && ui.stepLabels.LAW) || 'LAW';
        if (this.elStepBadge) this.elStepBadge.textContent = `${lawLbl} ${stepIdx + 1}/${locChapter.formulas.length}`;
        if (this.elFormula) this.elFormula.textContent = locChapter.formulas[stepIdx] || locChapter.formulas[0];
        if (this.elExplanation) this.elExplanation.textContent = locChapter.explanations[stepIdx] || locChapter.explanations[0];
      }

      if (this.lastCodeLine !== codeLine) {
        this.lastCodeLine = codeLine;
        this._highlightCodeLine(codeLine);
      }

      // Throttle DOM telemetry updates slightly (~15Hz) so text stays crisp & readable
      this.telemetryCounter++;
      if (chapterChanged || this.telemetryCounter % 4 === 0 || this.telemetryCounter === 1) {
        this._renderTelemetry(telemetry);
      }

      // Render secondary live structural diagram on #logic-canvas
      if (this.ctx && this.canvas.offsetParent !== null) {
        this.resize();
        const w = this.canvas.width;
        const h = this.canvas.height;
        this.ctx.clearRect(0, 0, w, h);
        this.ctx.fillStyle = '#040712';
        this.ctx.fillRect(0, 0, w, h);
        this._drawLogicDiagram(index, this.ctx, w, h, chapter.accent, chapter.accent2, logicState, frameState.localT);
      }
    }

    _renderCodeBlock(lines, activeIdx) {
      if (!this.elCode) return;
      this.elCode.textContent = '';
      lines.forEach((line, i) => {
        const span = document.createElement('span');
        span.className = 'code-line' + (i === activeIdx ? ' code-line--active' : '');
        span.textContent = `${i + 1}  ${line}`;
        this.elCode.appendChild(span);
      });
    }

    _highlightCodeLine(activeIdx) {
      if (!this.elCode) return;
      const children = this.elCode.children;
      for (let i = 0; i < children.length; i++) {
        children[i].classList.toggle('code-line--active', i === activeIdx);
      }
    }

    _renderTelemetry(pairs) {
      if (!this.elTelemetry || !pairs) return;
      if (this.elTelemetry.children.length !== pairs.length) {
        this.elTelemetry.textContent = '';
        for (let i = 0; i < pairs.length; i++) {
          const wrap = document.createElement('div');
          wrap.className = 'telemetry-item';
          const dt = document.createElement('dt');
          const dd = document.createElement('dd');
          wrap.appendChild(dt);
          wrap.appendChild(dd);
          this.elTelemetry.appendChild(wrap);
        }
      }
      for (let i = 0; i < pairs.length; i++) {
        const item = this.elTelemetry.children[i];
        item.children[0].textContent = pairs[i][0];
        item.children[1].textContent = pairs[i][1];
      }
    }

    _drawLogicDiagram(idx, ctx, w, h, accent, accent2, state, lt) {
      const fs = Math.max(10, Math.round(h * 0.092));
      ctx.font = `600 ${fs}px ui-monospace, monospace`;

      if (idx === 0) {
        // I. Foundations: Boolean Truth Table for Modus Ponens
        const rows = [
          ['P', 'Q', 'P→Q', 'MP'],
          ['⊤', '⊤', '⊤', '⊤'],
          ['⊤', '⊥', '⊥', '⊤'],
          ['⊥', '⊤', '⊤', '⊤'],
          ['⊥', '⊥', '⊤', '⊤']
        ];
        const activeRow = 1 + (Math.floor(lt * 1.1) % 4);
        const padX = w * 0.08, padY = h * 0.1;
        const rowH = (h - padY * 2) / rows.length;
        const colW = (w - padX * 2) / 4;

        for (let r = 0; r < rows.length; r++) {
          const y = padY + r * rowH;
          if (r === activeRow) {
            ctx.fillStyle = accent + '28';
            ctx.fillRect(padX, y, w - padX * 2, rowH - 2);
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.4;
            ctx.strokeRect(padX, y, w - padX * 2, rowH - 2);
          }
          for (let c = 0; c < 4; c++) {
            ctx.fillStyle = r === 0 ? '#94a3b8' : (c === 3 ? '#fde047' : '#e2e8f0');
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(rows[r][c], padX + (c + 0.5) * colW, y + rowH * 0.5);
          }
        }
      } else if (idx === 1) {
        // II. Number Theory: π(N) exact vs N/ln(N)
        const padL = w * 0.12, padR = w * 0.06, padT = h * 0.14, padB = h * 0.18;
        const pw = w - padL - padR, ph = h - padT - padB;
        const curN = Math.max(10, state.activeN || 100);
        const maxPi = Math.max(10, MathCinema.PRIME_PI[MathCinema.MAX_N]);

        // Axes
        ctx.strokeStyle = 'rgba(148,163,214,0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph);
        ctx.stroke();

        // N / ln(N) dashed cyan
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let n = 3; n <= curN; n += 4) {
          const x = padL + (n / MathCinema.MAX_N) * pw;
          const y = padT + ph - ((n / Math.log(n)) / maxPi) * ph;
          if (n === 3) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Exact π(N) solid gold
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let n = 2; n <= curN; n += 3) {
          const x = padL + (n / MathCinema.MAX_N) * pw;
          const y = padT + ph - (MathCinema.PRIME_PI[n] / maxPi) * ph;
          if (n === 2) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = accent;
        ctx.fillText('— π(N) exact', padL + 8, padT + 10);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('--- N/ln(N)', padL + 8, padT + 26);
      } else if (idx === 2) {
        // III. Abstract Algebra: 6x6 Cayley Table for Z₆ / rotations of D₆
        const n = 6;
        const size = Math.min(w * 0.72, h * 0.84);
        const cell = size / n;
        const ox = (w - size) * 0.5, oy = (h - size) * 0.5;
        const activeR = state.activeRot || 0;
        const activeC = (Math.floor(lt * 0.9) % 6);
        const palette = ['#6ee7f9', '#818cf8', '#c084fc', '#ec4899', '#fbbf24', '#34d399'];

        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const prod = (r + c) % n;
            const isSel = (r === activeR && c === activeC);
            const isCross = (r === activeR || c === activeC);
            ctx.fillStyle = palette[prod] + (isSel ? 'cc' : isCross ? '55' : '24');
            ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
            if (isSel) {
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2;
              ctx.strokeRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
            }
            ctx.fillStyle = isSel ? '#040712' : '#e2e8f0';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(prod === 0 ? 'e' : `r${prod}`, ox + (c + 0.5) * cell, oy + (r + 0.5) * cell);
          }
        }
      } else if (idx === 3) {
        // IV. Linear Algebra: Trace-Determinant Phase Plane
        const cx = w * 0.5, cy = h * 0.62;
        const sx = w * 0.12, sy = h * 0.14;

        ctx.strokeStyle = 'rgba(148,163,214,0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(w * 0.08, cy); ctx.lineTo(w * 0.92, cy);
        ctx.moveTo(cx, h * 0.1); ctx.lineTo(cx, h * 0.9);
        ctx.stroke();

        // Parabola det = tr^2 / 4 (boundary between real & complex eigenvalues)
        ctx.strokeStyle = accent2;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = -40; i <= 40; i++) {
          const tr = i * 0.1;
          const det = (tr * tr) / 4;
          const px = cx + tr * sx, py = cy - det * sy;
          if (i === -40) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Plot live matrix point (tr, det)
        const px = cx + (state.tr || 0) * sx;
        const py = cy - (state.det || 0) * sy;
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'left';
        ctx.fillText('det = tr²/4', w * 0.08, h * 0.16);
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'right';
        ctx.fillText(state.realEigs ? 'Real λ₁,λ₂' : 'Complex λ', w * 0.94, h * 0.16);
      } else if (idx === 4) {
        // V. Geometry: Live Curvature Flexing Triangle & K Meter
        const K = state.K || 0;
        const cx = w * 0.36, cy = h * 0.54, r = Math.min(w, h) * 0.31;
        const pts = [0, 1, 2].map(k => {
          const a = (k / 3) * Math.PI * 2 - Math.PI / 2;
          return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
        });

        ctx.strokeStyle = accent;
        ctx.fillStyle = accent + '22';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const p1 = pts[k], p2 = pts[(k + 1) % 3];
          const midX = (p1[0] + p2[0]) * 0.5, midY = (p1[1] + p2[1]) * 0.5;
          // Outward for K>0, inward for K<0
          const outX = midX - cx, outY = midY - cy;
          const ctrlX = midX + outX * K * 0.65;
          const ctrlY = midY + outY * K * 0.65;
          if (k === 0) ctx.moveTo(p1[0], p1[1]);
          ctx.quadraticCurveTo(ctrlX, ctrlY, p2[0], p2[1]);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Curvature gauge bar on right
        const gx = w * 0.74, gy1 = h * 0.16, gy2 = h * 0.84;
        ctx.strokeStyle = 'rgba(148,163,214,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(gx, gy1); ctx.lineTo(gx, gy2); ctx.stroke();

        const ky = gy1 + ((1 - K) * 0.5) * (gy2 - gy1);
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(gx, ky, 5.5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#cbd5f5';
        ctx.textAlign = 'left';
        ctx.fillText('K=+1', gx + 10, gy1 + 4);
        ctx.fillText('K=0', gx + 10, (gy1 + gy2) * 0.5 + 4);
        ctx.fillText('K=-1', gx + 10, gy2 + 4);
      } else if (idx === 5) {
        // VI. Analysis: Fourier Harmonic Spectrum |c_k|
        const harmonics = state.harmonics || [];
        const padX = w * 0.10, baseY = h * 0.82, maxH = h * 0.62;
        const barSlot = (w - padX * 2) / Math.max(1, harmonics.length);
        harmonics.forEach((hrm, i) => {
          const amp = (hrm.r / 0.17) * maxH;
          const pulse = 0.92 + 0.08 * Math.sin(lt * 3 + hrm.phase);
          const bh = amp * pulse;
          const x = padX + i * barSlot + barSlot * 0.18;
          const bw = barSlot * 0.64;
          ctx.fillStyle = i % 2 === 0 ? accent : accent2;
          ctx.fillRect(x, baseY - bh, bw, bh);
          ctx.fillStyle = '#cbd5f5';
          ctx.textAlign = 'center';
          ctx.fillText(`k=${hrm.k}`, x + bw * 0.5, h * 0.94);
        });
        ctx.strokeStyle = 'rgba(148,163,214,0.4)';
        ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(w - padX, baseY); ctx.stroke();
      } else if (idx === 6) {
        // VII. Topology: Betti Number Bar Chart & Euler χ = β₀ - β₁ + β₂
        const isMob = (state.morphMobius || 0) > 0.5;
        const isTor = (state.morphTorus || 0) > 0.5;
        const vals = isMob ? [1, 1, 0] : isTor ? [1, 2, 1] : [1, 0, 1];
        const labels = ['β₀ Comp', 'β₁ Loop', 'β₂ Void'];
        const padX = w * 0.08, baseY = h * 0.76, maxH = h * 0.48;
        const slot = (w - padX * 2) / 3;
        const lblFs = Math.max(9, Math.round(h * 0.075));

        vals.forEach((v, i) => {
          const bh = (v / 2.2) * maxH;
          const x = padX + i * slot + slot * 0.24;
          const bw = slot * 0.52;
          ctx.fillStyle = i === 1 ? accent : accent2;
          ctx.fillRect(x, baseY - bh, bw, bh);
          ctx.font = `700 ${fs}px ui-monospace, monospace`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(String(v), x + bw * 0.5, baseY - bh - 7);
          ctx.font = `600 ${lblFs}px ui-monospace, monospace`;
          ctx.fillStyle = '#cbd5f5';
          ctx.fillText(labels[i], x + bw * 0.5, h * 0.91);
        });
        ctx.font = `600 ${lblFs}px ui-monospace, monospace`;
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'right';
        ctx.fillText(`χ = β₀−β₁+β₂ = ${vals[0] - vals[1] + vals[2]}`, w * 0.94, h * 0.14);
      } else if (idx === 7) {
        // VIII. Probability: LLN Sample Mean Convergence + Bayesian Prior->Posterior
        const padL = w * 0.10, padR = w * 0.08, midY = h * 0.50;
        const pw = w - padL - padR;

        // Target theoretical mean line μ = 6
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(padL, midY); ctx.lineTo(padL + pw, midY); ctx.stroke();
        ctx.restore();

        // Converging empirical mean trace
        const steps = Math.max(8, Math.floor((state.p || 0.1) * 90));
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let i = 1; i <= steps; i++) {
          const x = padL + (i / 90) * pw;
          // Damped stochastic oscillation ~ 1/sqrt(n)
          const err = Math.sin(i * 1.9) * Math.cos(i * 0.7) * (h * 0.34) / Math.sqrt(i);
          const y = midY + err;
          if (i === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = '#cbd5f5';
        ctx.textAlign = 'left';
        ctx.fillText('x̄ₙ → μ = 6.0 (LLN)', padL, h * 0.16);
      } else if (idx === 8) {
        // IX. Chaos: Feigenbaum Logistic Bifurcation Diagram
        const padX = w * 0.08, padY = h * 0.12;
        const pw = w - padX * 2, ph = h - padY * 2;
        ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
        for (let i = 0; i < BIFURCATION_PTS.length; i++) {
          const [rx, yv] = BIFURCATION_PTS[i];
          ctx.fillRect(padX + rx * pw, padY + (1 - yv) * ph, 1.5, 1.5);
        }
        // Scanning r-value cursor
        const scan = (state.p || 0);
        const sx = padX + scan * pw;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(sx, padY); ctx.lineTo(sx, padY + ph); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'left';
        ctx.fillText(`r = ${(2.5 + scan * 1.49).toFixed(2)}`, padX + 4, padY + 10);
      } else {
        // X. Category Theory: Animated Commutative Naturality Square
        const xL = w * 0.24, xR = w * 0.76, yT = h * 0.26, yB = h * 0.76;
        const nodes = [
          [xL, yT, 'F(A)'], [xR, yT, 'F(B)'],
          [xL, yB, 'G(A)'], [xR, yB, 'G(B)']
        ];

        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 1.8;
        // Arrows
        ctx.beginPath();
        ctx.moveTo(xL + 22, yT); ctx.lineTo(xR - 22, yT);
        ctx.moveTo(xL + 22, yB); ctx.lineTo(xR - 22, yB);
        ctx.moveTo(xL, yT + 14); ctx.lineTo(xL, yB - 14);
        ctx.moveTo(xR, yT + 14); ctx.lineTo(xR, yB - 14);
        ctx.stroke();

        // Two commuting photons: Path 1 (top->right) & Path 2 (down->bottom) arrive together!
        const s = (lt * 0.6) % 1;
        const p1 = s < 0.5
          ? [xL + (xR - xL) * (s * 2), yT]
          : [xR, yT + (yB - yT) * ((s - 0.5) * 2)];
        const p2 = s < 0.5
          ? [xL, yT + (yB - yT) * (s * 2)]
          : [xL + (xR - xL) * ((s - 0.5) * 2), yB];

        ctx.fillStyle = '#6ee7f9';
        ctx.beginPath(); ctx.arc(p1[0], p1[1], 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(p2[0], p2[1], 4.5, 0, Math.PI * 2); ctx.fill();

        nodes.forEach(([nx, ny, lbl]) => {
          ctx.fillStyle = '#0c1328';
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(nx - 22, ny - 12, 44, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, nx, ny);
        });

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText('F(f)', (xL + xR) * 0.5, yT - 10);
        ctx.fillText('G(f)', (xL + xR) * 0.5, yB + 14);
        ctx.fillText('η_A', xL - 22, (yT + yB) * 0.5);
        ctx.fillText('η_B', xR + 22, (yT + yB) * 0.5);
      }
    }
  }

  MathCinema.LogicInspector = LogicInspector;
})(window);
