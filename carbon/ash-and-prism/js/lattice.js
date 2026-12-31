/*
 * lattice.js — Precomputed crystallographic topologies and zero-GC per-frame
 * geometry builder for all six movements of "Ash & Prism" (Carbon · Z = 6).
 *
 * Instance layouts:
 *   ATOM_STRIDE = 8  → [x, y, z, radius, r, g, b, glow]
 *   BOND_STRIDE = 11 → [x0, y0, z0, x1, y1, z1, radius, r, g, b, pulse]
 */
(function (root) {
  'use strict';

  const Carbon = (root.Carbon = root.Carbon || {});

  const MAX_ATOMS = 512;
  const MAX_BONDS = 1024;
  const ATOM_STRIDE = 8;
  const BOND_STRIDE = 11;

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const vLen = (x, y, z) => Math.hypot(x, y, z);

  function vNorm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  function rotY(x, y, z, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c + z * s, y, -x * s + z * c];
  }

  function rotX(x, y, z, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x, y * c - z * s, y * s + z * c];
  }

  function rotZ(x, y, z, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c, z];
  }

  /* ------------------------------------------------------------------------
   * 1. Precomputed C₆₀ Buckminsterfullerene (Exact Truncated Icosahedron)
   *    12 pentagons (60 5-6 bonds) + 20 hexagons (30 6-6 fusion bonds)
   * ------------------------------------------------------------------------ */
  function buildFullereneTopology() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const ico = [];
    const s = [-1, 1];
    for (const a of s) {
      for (const b of s) {
        ico.push([0, a, b * phi]);
        ico.push([a, b * phi, 0]);
        ico.push([b * phi, 0, a]);
      }
    }

    // 30 icosahedron edges where unnormalized distance == 2.0
    const rawVerts = [];
    const edgeVertIndices = [];
    for (let i = 0; i < ico.length; i++) {
      for (let j = i + 1; j < ico.length; j++) {
        const dx = ico[i][0] - ico[j][0];
        const dy = ico[i][1] - ico[j][1];
        const dz = ico[i][2] - ico[j][2];
        const d = Math.hypot(dx, dy, dz);
        if (Math.abs(d - 2.0) < 0.05) {
          const a = ico[i], b = ico[j];
          const v1 = vNorm([a[0] * 2 / 3 + b[0] / 3, a[1] * 2 / 3 + b[1] / 3, a[2] * 2 / 3 + b[2] / 3]);
          const v2 = vNorm([a[0] / 3 + b[0] * 2 / 3, a[1] / 3 + b[1] * 2 / 3, a[2] / 3 + b[2] * 2 / 3]);
          const idx1 = rawVerts.length;
          rawVerts.push(v1);
          const idx2 = rawVerts.length;
          rawVerts.push(v2);
          edgeVertIndices.push([i, j, idx1, idx2]);
        }
      }
    }

    // Align icosahedron vertex 0 (center of pentagon 0) to exact North pole (0, 1, 0)
    const pole = vNorm(ico[0]);
    const up = [0, 1, 0];
    // Rodrigues rotation matrix aligning pole → up
    const cx = pole[1] * up[2] - pole[2] * up[1];
    const cy = pole[2] * up[0] - pole[0] * up[2];
    const cz = pole[0] * up[1] - pole[1] * up[0];
    const dot = pole[0] * up[0] + pole[1] * up[1] + pole[2] * up[2];
    const sinA = Math.hypot(cx, cy, cz);
    const axis = sinA > 1e-6 ? [cx / sinA, cy / sinA, cz / sinA] : [1, 0, 0];
    const angle = Math.atan2(sinA, dot);

    function applyAlign(v) {
      if (angle < 1e-6) return v;
      const c = Math.cos(angle), sn = Math.sin(angle);
      const ad = axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2];
      const crx = axis[1] * v[2] - axis[2] * v[1];
      const cry = axis[2] * v[0] - axis[0] * v[2];
      const crz = axis[0] * v[1] - axis[1] * v[0];
      return [
        v[0] * c + crx * sn + axis[0] * ad * (1 - c),
        v[1] * c + cry * sn + axis[1] * ad * (1 - c),
        v[2] * c + crz * sn + axis[2] * ad * (1 - c)
      ];
    }

    const verts = rawVerts.map(applyAlign);
    const icoNorm = ico.map((v) => applyAlign(vNorm(v)));

    // Each of the 60 vertices belongs to exactly 1 pentagon (its nearest ico vertex)
    const vertPentagon = new Int32Array(verts.length);
    for (let i = 0; i < verts.length; i++) {
      let best = 0, bestD = -2;
      for (let k = 0; k < icoNorm.length; k++) {
        const dp = verts[i][0] * icoNorm[k][0] + verts[i][1] * icoNorm[k][1] + verts[i][2] * icoNorm[k][2];
        if (dp > bestD) { bestD = dp; best = k; }
      }
      vertPentagon[i] = best;
    }

    // 90 nearest-neighbor bonds (chord length on unit sphere ≈ 0.4035)
    const bonds = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
        if (d < 0.48) {
          const isPentagon = vertPentagon[i] === vertPentagon[j];
          bonds.push([i, j, isPentagon ? 1 : 0]);
        }
      }
    }

    // Precompute spherical coords for singularity-free osculating-sphere folding
    const spherical = verts.map((v) => {
      const theta = Math.acos(clamp(v[1], -1, 1));
      const az = Math.atan2(v[2], v[0]);
      return [theta, az];
    });

    return { verts, spherical, bonds, vertPentagon, icoNorm };
  }

  // Fold unit-sphere C₆₀ point from flat disk (u = 0) to closed sphere (u = 1)
  function foldC60Vertex(theta, az, u, scale) {
    let r, y;
    if (u < 1e-3) {
      r = theta;
      y = -0.5 * u * theta * theta;
    } else {
      r = Math.sin(u * theta) / u;
      y = (Math.cos(u * theta) - 1) / u + u * 0.92;
    }
    const radialScale = lerp(0.56, 1.08, smoothstep(0, 1, u));
    const rr = r * radialScale * scale;
    const yy = y * lerp(0.55, 1.08, u) * scale;
    return [rr * Math.cos(az), yy, rr * Math.sin(az)];
  }

  /* ------------------------------------------------------------------------
   * 2. Precomputed 3-Layer AB-Bernal Graphene Honeycomb (Exact 120.0° bonds)
   * ------------------------------------------------------------------------ */
  function buildGrapheneTopology() {
    const a = 0.275; // C-C bond length in scene units
    const sqrt3 = Math.sqrt(3);
    const layers = [];
    const atoms = [];
    const bonds = [];

    for (let L = 0; L < 3; L++) {
      const layerAtoms = [];
      const offsetX = L === 1 ? a * 0.5 : 0;
      const offsetZ = L === 1 ? (a * sqrt3) / 6 : 0;
      const baseY = (L - 1) * 0.62;
      const idxStart = atoms.length;

      for (let q = -4; q <= 4; q++) {
        for (let r = -4; r <= 4; r++) {
          const cx = a * (1.5 * q) + offsetX;
          const cz = a * (sqrt3 * (r + q * 0.5)) + offsetZ;
          // Sublattice A and B
          const pts = [
            [cx, cz],
            [cx + a, cz]
          ];
          for (let p = 0; p < 2; p++) {
            const x = pts[p][0], z = pts[p][1];
            if (Math.hypot(x, z) < 1.52) {
              const id = atoms.length;
              atoms.push({ x, y: baseY, z, layer: L, sub: p });
              layerAtoms.push(id);
            }
          }
        }
      }

      // Connect exact nearest neighbors inside layer (length == a)
      for (let i = 0; i < layerAtoms.length; i++) {
        const ai = atoms[layerAtoms[i]];
        for (let j = i + 1; j < layerAtoms.length; j++) {
          const aj = atoms[layerAtoms[j]];
          const d = Math.hypot(ai.x - aj.x, ai.z - aj.z);
          if (d < a * 1.15 && d > a * 0.5) {
            bonds.push([layerAtoms[i], layerAtoms[j], L]);
          }
        }
      }
      layers.push({ start: idxStart, count: layerAtoms.length, baseY });
    }

    return { atoms, bonds, layers, bondLen: a };
  }

  /* ------------------------------------------------------------------------
   * 3. Precomputed Octahedral Diamond Cubic Lattice (Exact 109.4712° bonds)
   *    Framed around the central ray-traced Tolkowsky diamond crystal
   * ------------------------------------------------------------------------ */
  function buildDiamondTopology() {
    const unit = 1.05;
    const basis = [
      [0, 0, 0],
      [0, 0.5, 0.5],
      [0.5, 0, 0.5],
      [0.5, 0.5, 0],
      [0.25, 0.25, 0.25],
      [0.25, 0.75, 0.75],
      [0.75, 0.25, 0.75],
      [0.75, 0.75, 0.25]
    ];
    const pts = [];
    for (let ix = -2; ix <= 2; ix++) {
      for (let iy = -2; iy <= 2; iy++) {
        for (let iz = -2; iz <= 2; iz++) {
          for (const b of basis) {
            const x = (ix + b[0] - 0.125) * unit;
            const y = (iy + b[1] - 0.125) * unit;
            const z = (iz + b[2] - 0.125) * unit;
            const oct = Math.abs(x) + Math.abs(y) + Math.abs(z);
            const r = Math.hypot(x, y, z);
            if (oct <= 2.95 && r >= 1.15 && r <= 2.55) {
              // Also build a flat-buckled variant along (111) plane for chair-puckering animation
              pts.push([x, y, z]);
            }
          }
        }
      }
    }
    const bondLen = (Math.sqrt(3) / 4) * unit;
    const bonds = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]);
        if (Math.abs(d - bondLen) < 0.08) {
          bonds.push([i, j]);
        }
      }
    }
    // Keep only bonded atoms so none float disconnected
    const used = new Int32Array(pts.length).fill(-1);
    const atoms = [];
    const cleanBonds = [];
    for (const [i, j] of bonds) {
      if (used[i] === -1) { used[i] = atoms.length; atoms.push(pts[i]); }
      if (used[j] === -1) { used[j] = atoms.length; atoms.push(pts[j]); }
      cleanBonds.push([used[i], used[j]]);
    }
    return { atoms, bonds: cleanBonds };
  }

  /* ------------------------------------------------------------------------
   * 4. Precomputed Sumi Ink Calligraphic Strokes & Char Hex Fragments
   * ------------------------------------------------------------------------ */
  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t, uu = u * u;
    const uuu = uu * u, ttt = tt * t;
    return [
      uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
      uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
      uuu * p0[2] + 3 * uu * t * p1[2] + 3 * u * tt * p2[2] + ttt * p3[2]
    ];
  }

  function buildSumiTopology() {
    const curves = [
      [[-2.1, 0.72, -0.35], [-0.95, 1.05, 0.25], [0.4, -0.58, 0.4], [2.05, 0.38, -0.2]],
      [[-1.8, -0.78, 0.3], [-0.5, -0.15, -0.35], [0.85, 0.92, -0.2], [1.9, -0.68, 0.25]],
      [[-0.35, -1.25, -0.1], [-0.85, 0.05, 0.3], [0.75, 0.55, 0.25], [0.25, 1.32, -0.15]]
    ];
    const strokes = curves.map((c, ci) => {
      const pts = [];
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        pts.push(cubicBezier(c[0], c[1], c[2], c[3], i / steps));
      }
      return { pts, startFrac: ci * 0.16, endFrac: ci * 0.16 + 0.56 };
    });

    // 7 drifting tiny turbostratic hexagonal ash fragments
    const fragments = [];
    for (let f = 0; f < 7; f++) {
      const ang = (f / 7) * Math.PI * 2 + 0.4;
      const rad = 1.05 + (f % 3) * 0.42;
      fragments.push({
        cx: Math.cos(ang) * rad,
        cy: Math.sin(ang * 1.3) * 0.78,
        cz: ((f % 4) - 1.5) * 0.42,
        tiltX: f * 0.9,
        tiltY: f * 1.4,
        speed: 0.25 + (f % 3) * 0.11,
        r: 0.14 + (f % 2) * 0.045
      });
    }
    return { strokes, fragments };
  }

  /* ------------------------------------------------------------------------
   * 5. Precomputed Triple-Alpha Nucleon Tetrahedra & Nebula Ash Motes
   * ------------------------------------------------------------------------ */
  function buildHoyleTopology() {
    const tR = 0.115;
    const tet = [
      [tR, tR, tR],
      [tR, -tR, -tR],
      [-tR, tR, -tR],
      [-tR, -tR, tR]
    ];
    const motes = [];
    for (let i = 0; i < 64; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 64));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      motes.push({
        dx: Math.sin(phi) * Math.cos(theta),
        dy: Math.cos(phi),
        dz: Math.sin(phi) * Math.sin(theta),
        speed: 0.35 + ((i * 37) % 100) / 140,
        seed: i * 1.71
      });
    }
    return { tet, motes };
  }

  /* ------------------------------------------------------------------------
   * 6. Precomputed Chiral Living Carbon Arbor & Double Helix
   * ------------------------------------------------------------------------ */
  function buildChiralTopology() {
    const helixA = [];
    const helixB = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const y = lerp(-1.55, 1.55, u);
      const ang = u * Math.PI * 3.8;
      const r = lerp(0.76, 0.36, Math.abs(u - 0.5) * 0.85);
      helixA.push([Math.cos(ang) * r, y, Math.sin(ang) * r, u]);
      helixB.push([Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r, u]);
    }

    // 4 branching aromatic tendrils studded with planar hexagonal rings
    const branches = [];
    for (let b = 0; b < 4; b++) {
      const baseAngle = b * (Math.PI / 2) + 0.35;
      const y0 = -0.35 + (b % 2) * 0.42;
      const pts = [];
      for (let s = 0; s < 6; s++) {
        const f = s / 5;
        const rad = 0.62 + f * 1.15;
        const ang = baseAngle + f * 0.58;
        pts.push([Math.cos(ang) * rad, y0 + f * (b < 2 ? 0.85 : -0.45) + Math.sin(f * Math.PI) * 0.22, Math.sin(ang) * rad]);
      }
      branches.push({ pts, ringPos: pts[5], ringTilt: b * 0.72 + 0.3, colorIdx: b % 3 });
    }
    return { helixA, helixB, branches };
  }

  /* ------------------------------------------------------------------------
   * Precompute once at load time
   * ------------------------------------------------------------------------ */
  const C60 = buildFullereneTopology();
  const GRAPHENE = buildGrapheneTopology();
  const DIAMOND = buildDiamondTopology();
  const SUMI = buildSumiTopology();
  const HOYLE = buildHoyleTopology();
  const CHIRAL = buildChiralTopology();

  // Compute exact triple-alpha positions (shared with GLSL shader uniforms!)
  function getAlphaCenters(localT, morphOverride) {
    // localT in [0, 30]
    let u = morphOverride !== null ? morphOverride : clamp(localT / 30, 0, 1);
    const lockT = smoothstep(0.45, 0.52, u); // Locks at t = 15.0s (u = 0.5)
    const breathe = Math.sin(localT * 0.85) * 0.04;

    // Two fleeting ⁸Be near-misses around u = 0.18 (5.4s) and u = 0.34 (10.2s)
    const approach1 = Math.exp(-Math.pow((u - 0.18) / 0.048, 2));
    const approach2 = Math.exp(-Math.pow((u - 0.34) / 0.052, 2));
    const spin = localT * 0.62 + lockT * 0.4;

    const rBase = lerp(1.55, 0.27, lockT);
    const r0 = rBase * (1 - 0.48 * approach1 - 0.55 * approach2);
    const r1 = rBase * (1 - 0.48 * approach1 - 0.55 * approach2);
    const r2 = rBase * (1 + 0.22 * approach1 - 0.42 * approach2);

    const a0 = spin;
    const a1 = spin + (Math.PI * 2) / 3 + (1 - lockT) * 0.28 * Math.sin(localT * 0.9);
    const a2 = spin + (Math.PI * 4) / 3 + (1 - lockT) * 0.22 * Math.cos(localT * 0.7);

    const c0 = [Math.cos(a0) * r0, Math.sin(localT * 0.55) * 0.34 * (1 - lockT) + breathe, Math.sin(a0) * r0];
    const c1 = [Math.cos(a1) * r1, Math.cos(localT * 0.48) * 0.29 * (1 - lockT) - breathe * 0.6, Math.sin(a1) * r1];
    const c2 = [Math.cos(a2) * r2, Math.sin(localT * 0.71 + 1.2) * 0.38 * (1 - lockT) + breathe * 0.4, Math.sin(a2) * r2];

    const flash = Math.exp(-Math.pow((u - 0.50) / 0.032, 2));
    const wave = clamp((u - 0.495) / 0.505, 0, 1);
    return { centers: [c0, c1, c2], lockT, flash, wave };
  }

  /* ------------------------------------------------------------------------
   * Zero-GC writer helpers
   * ------------------------------------------------------------------------ */
  function writeAtom(buf, count, x, y, z, rad, r, g, b, glow) {
    if (count >= MAX_ATOMS) return count;
    const o = count * ATOM_STRIDE;
    buf[o] = x;
    buf[o + 1] = y;
    buf[o + 2] = z;
    buf[o + 3] = rad;
    buf[o + 4] = r;
    buf[o + 5] = g;
    buf[o + 6] = b;
    buf[o + 7] = glow;
    return count + 1;
  }

  function writeBond(buf, count, x0, y0, z0, x1, y1, z1, rad, r, g, b, pulse) {
    if (count >= MAX_BONDS) return count;
    const o = count * BOND_STRIDE;
    buf[o] = x0;
    buf[o + 1] = y0;
    buf[o + 2] = z0;
    buf[o + 3] = x1;
    buf[o + 4] = y1;
    buf[o + 5] = z1;
    buf[o + 6] = rad;
    buf[o + 7] = r;
    buf[o + 8] = g;
    buf[o + 9] = b;
    buf[o + 10] = pulse;
    return count + 1;
  }

  /* ------------------------------------------------------------------------
   * Main Per-Frame Geometry Builder
   *   params: { time, animTime, weights[6], morphOverride (null | 0..1),
   *             exploreMode, exploreMvt, calm }
   *   returns: { atomCount, bondCount, alphaInfo, c60Fold, angleDeg }
   * ------------------------------------------------------------------------ */
  function buildFrameGeometry(params, outAtoms, outBonds) {
    const t = params.time;
    const anim = params.animTime;
    const w = params.weights;
    const morph = params.morphOverride;
    const motionScale = params.calm ? 0.16 : 1.0;

    let na = 0;
    let nb = 0;

    // Movement I: Triple-Alpha Hoyle Resonance
    const w0 = w[0];
    const alphaInfo = getAlphaCenters(
      params.exploreMode && params.exploreMvt === 0 ? anim * 0.8 : clamp(t, 0, 30),
      params.exploreMode && params.exploreMvt === 0 ? morph : null
    );
    if (w0 > 0.01) {
      const { centers, lockT, flash, wave } = alphaInfo;
      const glowMul = w0 * (0.95 + flash * 1.4);

      for (let c = 0; c < 3; c++) {
        const ctr = centers[c];
        const clusterNodes = [];
        for (let k = 0; k < 4; k++) {
          const tp = HOYLE.tet[k];
          const [rx, ry, rz] = rotY(tp[0], tp[1], tp[2], anim * (0.9 + c * 0.25) * motionScale + c);
          const px = ctr[0] + rx, py = ctr[1] + ry, pz = ctr[2] + rz;
          clusterNodes.push([px, py, pz]);
          // Alternate warm proton-amber and cool neutron-ivory nucleons
          const isProton = k % 2 === 0;
          const r = isProton ? 1.0 : 0.94;
          const g = isProton ? 0.72 : 0.85;
          const b = isProton ? 0.34 : 0.72;
          na = writeAtom(outAtoms, na, px, py, pz, (0.088 + flash * 0.03) * w0, r, g, b, glowMul);
        }
        // Tetrahedral bonds inside each alpha particle
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            nb = writeBond(
              outBonds, nb,
              clusterNodes[i][0], clusterNodes[i][1], clusterNodes[i][2],
              clusterNodes[j][0], clusterNodes[j][1], clusterNodes[j][2],
              0.017 * w0, 0.98, 0.74, 0.38, w0 * (0.5 + 0.5 * lockT)
            );
          }
        }
      }

      // Resonance triangle connecting the 3 alpha clusters as they lock
      const d01 = vLen(centers[0][0] - centers[1][0], centers[0][1] - centers[1][1], centers[0][2] - centers[1][2]);
      const bridgeVis = w0 * clamp(1.3 - d01 * 0.45, 0, 1);
      if (bridgeVis > 0.04) {
        for (let c = 0; c < 3; c++) {
          const a = centers[c], b = centers[(c + 1) % 3];
          nb = writeBond(outBonds, nb, a[0], a[1], a[2], b[0], b[1], b[2], 0.022 * bridgeVis, 1.0, 0.82, 0.48, bridgeVis * (0.7 + flash));
        }
      }

      // Expanding ash motes emitted after triple-alpha fusion
      const moteCount = Math.floor(HOYLE.motes.length * (0.35 + 0.65 * Math.min(1, wave * 1.4)));
      for (let i = 0; i < moteCount; i++) {
        const m = HOYLE.motes[i];
        const dist = 0.35 + wave * 3.2 * m.speed + 0.14 * Math.sin(anim * 0.45 + m.seed);
        const [px, py, pz] = rotY(m.dx * dist, m.dy * dist * 0.78, m.dz * dist, anim * 0.1 * motionScale);
        const fade = w0 * clamp(1.0 - dist * 0.24, 0.12, 0.95);
        na = writeAtom(outAtoms, na, px, py, pz, (0.022 + 0.015 * Math.sin(m.seed + anim)) * fade, 0.96, 0.76, 0.44, fade * 0.75);
      }
    }

    // Movement II: Char & Sumi — Calligraphic 3D soot strokes + turbostratic hex flakes
    const w1 = w[1];
    if (w1 > 0.01) {
      const localT = clamp(t - 30, 0, 30);
      const u = params.exploreMode && params.exploreMvt === 1
        ? (morph !== null ? morph : 0.75)
        : clamp(localT / 26, 0, 1);

      for (const stroke of SUMI.strokes) {
        const prog = clamp((u - stroke.startFrac) / (stroke.endFrac - stroke.startFrac), 0, 1);
        const maxIdx = Math.floor(prog * (stroke.pts.length - 1));
        for (let i = 0; i <= maxIdx; i++) {
          const p = stroke.pts[i];
          const [rx, ry, rz] = rotY(p[0], p[1], p[2], Math.sin(anim * 0.22 * motionScale) * 0.16);
          const taper = Math.sin((i / (stroke.pts.length - 1)) * Math.PI);
          const rad = (0.018 + 0.036 * taper) * w1;
          na = writeAtom(outAtoms, na, rx, ry, rz, rad * 1.15, 0.85, 0.74, 0.56, w1 * (0.28 + 0.25 * taper));
          if (i < maxIdx) {
            const p2 = stroke.pts[i + 1];
            const [rx2, ry2, rz2] = rotY(p2[0], p2[1], p2[2], Math.sin(anim * 0.22 * motionScale) * 0.16);
            nb = writeBond(outBonds, nb, rx, ry, rz, rx2, ry2, rz2, rad * 0.65, 0.86, 0.74, 0.52, w1 * 0.35);
          }
        }
      }

      // Drifting 6-atom turbostratic char hex-rings settling like warm ash
      for (let f = 0; f < SUMI.fragments.length; f++) {
        const fr = SUMI.fragments[f];
        const fy = fr.cy - ((anim * fr.speed * 0.14 * motionScale + f * 0.3) % 1.4 - 0.7) * 0.55;
        const pts = [];
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          let [x, y, z] = [Math.cos(a) * fr.r, 0, Math.sin(a) * fr.r];
          [x, y, z] = rotX(x, y, z, fr.tiltX + anim * 0.28 * motionScale);
          [x, y, z] = rotY(x, y, z, fr.tiltY + anim * 0.2 * motionScale);
          pts.push([fr.cx + x, fy + y, fr.cz + z]);
          na = writeAtom(outAtoms, na, fr.cx + x, fy + y, fr.cz + z, 0.025 * w1, 0.92, 0.78, 0.58, w1 * 0.45);
        }
        for (let k = 0; k < 6; k++) {
          const a = pts[k], b = pts[(k + 1) % 6];
          nb = writeBond(outBonds, nb, a[0], a[1], a[2], b[0], b[1], b[2], 0.011 * w1, 0.88, 0.72, 0.48, w1 * 0.35);
        }
      }
    }

    // Movement III: AB-Bernal Stacked Graphene Sheets (exact 120.00°)
    const w2 = w[2];
    if (w2 > 0.01) {
      const localT = clamp(t - 60, 0, 30);
      const shear = params.exploreMode && params.exploreMvt === 2 && morph !== null
        ? (morph - 0.5) * 0.9
        : Math.sin(localT * 0.35) * 0.26 * motionScale;
      const tiltX = 0.42;
      const yaw = anim * 0.14 * motionScale;

      const worldPos = new Float32Array(GRAPHENE.atoms.length * 3);
      for (let i = 0; i < GRAPHENE.atoms.length; i++) {
        const at = GRAPHENE.atoms[i];
        const layerShift = (at.layer - 1) * shear;
        const waveY = 0.075 * Math.sin(at.x * 2.4 + at.z * 1.9 - anim * 1.65 * motionScale + at.layer * 1.1);
        const expand = lerp(1.0, 1.12, at.layer === 1 ? 0 : 0.3);
        let [x, y, z] = [at.x * expand + layerShift, at.y + waveY, at.z * expand];
        [x, y, z] = rotY(x, y, z, yaw);
        [x, y, z] = rotX(x, y, z, tiltX);
        worldPos[i * 3] = x;
        worldPos[i * 3 + 1] = y;
        worldPos[i * 3 + 2] = z;

        const isMid = at.layer === 1;
        const piGlow = 0.5 + 0.5 * Math.sin(at.x * 2.4 + at.z * 1.9 - anim * 1.65 * motionScale);
        const r = isMid ? 0.65 : 0.52;
        const g = isMid ? 0.84 : 0.68;
        const b = isMid ? 1.0 : 0.86;
        na = writeAtom(
          outAtoms, na, x, y, z,
          (isMid ? 0.044 : 0.036) * w2,
          r, g, b,
          w2 * (isMid ? 0.72 + piGlow * 0.42 : 0.45 + piGlow * 0.25)
        );
      }

      for (let i = 0; i < GRAPHENE.bonds.length; i++) {
        const [i0, i1, L] = GRAPHENE.bonds[i];
        const o0 = i0 * 3, o1 = i1 * 3;
        const isMid = L === 1;
        const pulse = 0.5 + 0.5 * Math.sin((worldPos[o0] + worldPos[o0 + 2]) * 2.2 - anim * 2.0 * motionScale);
        nb = writeBond(
          outBonds, nb,
          worldPos[o0], worldPos[o0 + 1], worldPos[o0 + 2],
          worldPos[o1], worldPos[o1 + 1], worldPos[o1 + 2],
          (isMid ? 0.015 : 0.011) * w2,
          isMid ? 0.62 : 0.44,
          isMid ? 0.82 : 0.62,
          isMid ? 0.98 : 0.82,
          w2 * (isMid ? 0.5 + pulse * 0.5 : 0.28 + pulse * 0.25)
        );
      }
    }

    // Movement IV: Folding C₆₀ Buckminsterfullerene (12 Copper Pentagons, 20 Silver Hexagons)
    const w3 = w[3];
    let c60Fold = 1.0;
    if (w3 > 0.01) {
      const localT = clamp(t - 90, 0, 30);
      c60Fold = params.exploreMode && params.exploreMvt === 3 && morph !== null
        ? clamp(morph, 0.001, 1.0)
        : smoothstep(1.5, 19.5, localT);

      const scale = lerp(0.95, 1.24, c60Fold);
      const yaw = anim * 0.26 * motionScale;
      const pitch = lerp(0.58, 0.28, c60Fold);
      const worldPts = new Array(C60.verts.length);

      for (let i = 0; i < C60.verts.length; i++) {
        const [th, az] = C60.spherical[i];
        let [x, y, z] = foldC60Vertex(th, az, c60Fold, scale);
        [x, y, z] = rotY(x, y, z, yaw);
        [x, y, z] = rotX(x, y, z, pitch);
        worldPts[i] = [x, y, z];

        const pentId = C60.vertPentagon[i];
        const pentWave = 0.5 + 0.5 * Math.sin(anim * 1.4 * motionScale - pentId * 0.52);
        // Subtle copper-gold accent on vertices around highlighted pentagons
        const r = lerp(0.86, 0.96, pentWave);
        const g = lerp(0.64, 0.72, pentWave);
        const b = lerp(0.46, 0.42, 1 - c60Fold * 0.35);
        na = writeAtom(outAtoms, na, x, y, z, 0.048 * w3, r, g, b, w3 * (0.68 + pentWave * 0.38));
      }

      for (let i = 0; i < C60.bonds.length; i++) {
        const [a, b, isPent] = C60.bonds[i];
        const pa = worldPts[a], pb = worldPts[b];
        const d = vLen(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
        // Guard against any rim seam artifact near ultra-flat fold
        const vis = d < 0.85 ? 1.0 : clamp(1.2 - d, 0, 1);
        if (vis < 0.04) continue;
        if (isPent) {
          // 12 Pentagons: luminous copper-coral gold
          const pulse = 0.5 + 0.5 * Math.sin(anim * 1.9 * motionScale - C60.vertPentagon[a] * 0.55);
          nb = writeBond(
            outBonds, nb,
            pa[0], pa[1], pa[2], pb[0], pb[1], pb[2],
            0.021 * w3 * vis,
            0.96, 0.53, 0.36,
            w3 * vis * (0.62 + pulse * 0.55)
          );
        } else {
          // 20 Hexagons inter-pentagon fusion bonds: cool silver-cyan
          nb = writeBond(
            outBonds, nb,
            pa[0], pa[1], pa[2], pb[0], pb[1], pb[2],
            0.015 * w3 * vis,
            0.60, 0.82, 0.94,
            w3 * vis * 0.48
          );
        }
      }
    }

    // Movement V: Diamond Cubic Tetrahedral Crown Lattice (framing the analytical diamond crystal)
    const w4 = w[4];
    if (w4 > 0.01) {
      const localT = clamp(t - 120, 0, 30);
      const buckle = params.exploreMode && params.exploreMvt === 4 && morph !== null
        ? morph
        : smoothstep(0.0, 9.0, localT);
      const yaw = anim * 0.16 * motionScale;
      const pitch = 0.24;
      const worldPts = new Array(DIAMOND.atoms.length);

      for (let i = 0; i < DIAMOND.atoms.length; i++) {
        const p = DIAMOND.atoms[i];
        // Chair-puckering compression: flattens slightly toward 120° sheets at buckle=0, snaps to 109.47° tetrahedral at buckle=1
        const sx = p[0] * lerp(1.18, 1.0, buckle);
        const sy = p[1] * lerp(0.55, 1.0, buckle);
        const sz = p[2] * lerp(1.18, 1.0, buckle);
        let [x, y, z] = rotY(sx, sy, sz, yaw);
        [x, y, z] = rotX(x, y, z, pitch);
        worldPts[i] = [x, y, z];

        const radial = clamp((vLen(x, y, z) - 1.15) / 1.4, 0, 1);
        const spec = (i % 7) / 6;
        const r = lerp(0.75, 1.0, spec);
        const g = lerp(0.92, 0.88, Math.abs(spec - 0.5) * 1.4);
        const b = lerp(1.0, 0.72, spec);
        na = writeAtom(
          outAtoms, na, x, y, z,
          (0.036 + 0.012 * (1 - radial)) * w4,
          r, g, b,
          w4 * (0.48 + 0.42 * buckle * (1 - radial * 0.45))
        );
      }

      for (let i = 0; i < DIAMOND.bonds.length; i++) {
        const [a, b] = DIAMOND.bonds[i];
        const pa = worldPts[a], pb = worldPts[b];
        const pulse = 0.5 + 0.5 * Math.sin(anim * 1.7 * motionScale - i * 0.14);
        nb = writeBond(
          outBonds, nb,
          pa[0], pa[1], pa[2], pb[0], pb[1], pb[2],
          0.011 * w4,
          0.72, 0.90, 1.0,
          w4 * (0.26 + pulse * 0.34)
        );
      }
    }

    // Movement VI: Chiral Double-Helix & Living Carbon Arbor → 6-State Coda Constellation
    const w5 = w[5];
    if (w5 > 0.01) {
      const localT = clamp(t - 150, 0, 30);
      const codaBlend = params.exploreMode && params.exploreMvt === 5 && morph !== null
        ? morph
        : smoothstep(18.5, 28.0, localT);
      const yaw = anim * 0.22 * motionScale;

      const palette = [
        [0.42, 0.94, 0.72], // chlorophyll emerald
        [0.95, 0.75, 0.38], // warm amber
        [0.94, 0.52, 0.62]  // living rose
      ];

      const pA = [];
      const pB = [];
      for (let i = 0; i < CHIRAL.helixA.length; i++) {
        const a = CHIRAL.helixA[i];
        const b = CHIRAL.helixB[i];
        const angCodaA = (i / CHIRAL.helixA.length) * Math.PI * 2;
        const codaR = 1.48;
        const targetAx = Math.cos(angCodaA) * codaR;
        const targetAy = Math.sin(angCodaA * 3) * 0.08;
        const targetAz = Math.sin(angCodaA) * codaR;
        const targetBx = Math.cos(angCodaA + 0.25) * (codaR * 0.62);
        const targetBy = Math.cos(angCodaA * 3) * 0.14;
        const targetBz = Math.sin(angCodaA + 0.25) * (codaR * 0.62);

        const breathe = 1 + 0.045 * Math.sin(anim * 1.15 * motionScale + a[3] * 4);
        let [ax, ay, az] = [
          lerp(a[0] * breathe, targetAx, codaBlend),
          lerp(a[1], targetAy, codaBlend),
          lerp(a[2] * breathe, targetAz, codaBlend)
        ];
        let [bx, by, bz] = [
          lerp(b[0] * breathe, targetBx, codaBlend),
          lerp(b[1], targetBy, codaBlend),
          lerp(b[2] * breathe, targetBz, codaBlend)
        ];
        [ax, ay, az] = rotY(ax, ay, az, yaw);
        [bx, by, bz] = rotY(bx, by, bz, yaw);
        pA.push([ax, ay, az]);
        pB.push([bx, by, bz]);

        const sig = 0.5 + 0.5 * Math.sin(a[3] * 10 - anim * 2.2 * motionScale);
        na = writeAtom(outAtoms, na, ax, ay, az, (0.042 + 0.015 * sig) * w5, 0.43, 0.91, 0.72, w5 * (0.58 + 0.52 * sig));
        na = writeAtom(outAtoms, na, bx, by, bz, (0.040 + 0.012 * sig) * w5, 0.95, 0.76, 0.42, w5 * (0.52 + 0.46 * (1 - sig)));
      }

      for (let i = 0; i < pA.length - 1; i++) {
        const sig = 0.5 + 0.5 * Math.sin((i / pA.length) * 10 - anim * 2.2 * motionScale);
        nb = writeBond(outBonds, nb, pA[i][0], pA[i][1], pA[i][2], pA[i + 1][0], pA[i + 1][1], pA[i + 1][2], 0.016 * w5, 0.42, 0.90, 0.70, w5 * (0.42 + sig * 0.48));
        nb = writeBond(outBonds, nb, pB[i][0], pB[i][1], pB[i][2], pB[i + 1][0], pB[i + 1][1], pB[i + 1][2], 0.015 * w5, 0.94, 0.74, 0.40, w5 * (0.38 + (1 - sig) * 0.42));
        if (i % 3 === 1 && codaBlend < 0.85) {
          const rf = 1 - codaBlend;
          nb = writeBond(outBonds, nb, pA[i][0], pA[i][1], pA[i][2], pB[i][0], pB[i][1], pB[i][2], 0.010 * w5 * rf, 0.78, 0.88, 0.96, w5 * rf * 0.36);
        }
      }

      // Branching organic tendrils & aromatic hexagonal rings fading gracefully into the 6-state coda
      const branchVis = w5 * (1 - codaBlend * 0.78);
      if (branchVis > 0.05) {
        for (const br of CHIRAL.branches) {
          const col = palette[br.colorIdx];
          let prev = null;
          for (const pt of br.pts) {
            const [rx, ry, rz] = rotY(pt[0], pt[1], pt[2], yaw);
            na = writeAtom(outAtoms, na, rx, ry, rz, 0.032 * branchVis, col[0], col[1], col[2], branchVis * 0.65);
            if (prev) {
              nb = writeBond(outBonds, nb, prev[0], prev[1], prev[2], rx, ry, rz, 0.012 * branchVis, col[0], col[1], col[2], branchVis * 0.48);
            }
            prev = [rx, ry, rz];
          }
          // Planar 6-membered aromatic ring at branch tip
          const rPts = [];
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2;
            let [x, y, z] = [Math.cos(ang) * 0.22, 0, Math.sin(ang) * 0.22];
            [x, y, z] = rotZ(x, y, z, br.ringTilt);
            [x, y, z] = [br.ringPos[0] + x, br.ringPos[1] + y, br.ringPos[2] + z];
            [x, y, z] = rotY(x, y, z, yaw);
            rPts.push([x, y, z]);
            na = writeAtom(outAtoms, na, x, y, z, 0.028 * branchVis, col[0], col[1], col[2], branchVis * 0.85);
          }
          for (let k = 0; k < 6; k++) {
            nb = writeBond(outBonds, nb, rPts[k][0], rPts[k][1], rPts[k][2], rPts[(k + 1) % 6][0], rPts[(k + 1) % 6][1], rPts[(k + 1) % 6][2], 0.012 * branchVis, col[0], col[1], col[2], branchVis * 0.7);
          }
        }
      }

      // Luminous central carbon nucleus & 6 orbital emblem nodes during the coda
      const codaGlow = w5 * (0.28 + 0.72 * codaBlend);
      na = writeAtom(outAtoms, na, 0, 0, 0, 0.11 * codaGlow, 0.96, 0.93, 0.88, codaGlow * 1.15);
      const emblemColors = [
        [0.92, 0.70, 0.39],
        [0.85, 0.72, 0.54],
        [0.58, 0.77, 0.99],
        [0.91, 0.49, 0.33],
        [0.65, 0.95, 0.99],
        [0.43, 0.91, 0.72]
      ];
      if (codaBlend > 0.08) {
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + anim * 0.14 * motionScale;
          const [ex, ey, ez] = rotY(Math.cos(ang) * 0.95, 0, Math.sin(ang) * 0.95, yaw * 0.3);
          const ec = emblemColors[k];
          na = writeAtom(outAtoms, na, ex, ey, ez, 0.056 * w5 * codaBlend, ec[0], ec[1], ec[2], w5 * codaBlend * 1.1);
          nb = writeBond(outBonds, nb, 0, 0, 0, ex, ey, ez, 0.008 * w5 * codaBlend, ec[0], ec[1], ec[2], w5 * codaBlend * 0.45);
        }
      }
    }

    return {
      atomCount: na,
      bondCount: nb,
      alphaInfo,
      c60Fold
    };
  }

  Carbon.Lattice = {
    MAX_ATOMS,
    MAX_BONDS,
    ATOM_STRIDE,
    BOND_STRIDE,
    buildFrameGeometry,
    getAlphaCenters,
    C60
  };
})(window);
