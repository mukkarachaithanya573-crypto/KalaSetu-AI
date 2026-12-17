(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  function project(p, rx, ry, rz, camDist, fov) {
    // Rotate around X
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const y1 = p.y * cosX - p.z * sinX;
    const z1 = p.y * sinX + p.z * cosX;
    const x1 = p.x;

    // Rotate around Y
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const x2 = x1 * cosY + z1 * sinY;
    const z2 = -x1 * sinY + z1 * cosY;
    const y2 = y1;

    // Rotate around Z
    const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
    const x3 = x2 * cosZ - y2 * sinZ;
    const y3 = x2 * sinZ + y2 * cosZ;
    const z3 = z2;

    const denom = Math.max(40, camDist + z3);
    const scale = fov / denom;
    return {
      x: x3 * scale,
      y: y3 * scale,
      z: z3,
      scale,
      wx: x3,
      wy: y3,
      wz: z3
    };
  }

  function norm(v) {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  function cross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  function sub(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }

  function dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  function shadeColor(rgb, intensity, spec = 0, rim = 0, rimRgb = [192, 132, 252]) {
    const r = Math.min(255, Math.round(rgb[0] * intensity + 255 * spec + rimRgb[0] * rim));
    const g = Math.min(255, Math.round(rgb[1] * intensity + 245 * spec + rimRgb[1] * rim));
    const b = Math.min(255, Math.round(rgb[2] * intensity + 225 * spec + rimRgb[2] * rim));
    return `rgb(${r},${g},${b})`;
  }

  // Build Lathe Mesh helper (profile from bottom +y to top -y yields outward normals)
  function buildLatheQuads(profile, segs, colorFn, opts = {}) {
    const quads = [];
    const doubleSided = !!opts.doubleSided;
    for (let i = 0; i < profile.length - 1; i++) {
      const p0 = profile[i];
      const p1 = profile[i + 1];
      for (let j = 0; j < segs; j++) {
        const a0 = (j / segs) * Math.PI * 2;
        const a1 = ((j + 1) / segs) * Math.PI * 2;

        const v00 = { x: p0.r * Math.cos(a0), y: p0.y, z: p0.r * Math.sin(a0) };
        const v10 = { x: p0.r * Math.cos(a1), y: p0.y, z: p0.r * Math.sin(a1) };
        const v11 = { x: p1.r * Math.cos(a1), y: p1.y, z: p1.r * Math.sin(a1) };
        const v01 = { x: p1.r * Math.cos(a0), y: p1.y, z: p1.r * Math.sin(a0) };

        quads.push({
          pts: [v00, v10, v11, v01],
          color: colorFn(i, j, profile.length - 1, segs),
          doubleSided,
          shininess: opts.shininess || 14
        });
      }
    }
    return quads;
  }

  // Helper: add a 3D box/prism segment for sculpted accessories
  function addPrismQuad(quads, cx, cy, cz, rx, ry, rz, color, doubleSided = false) {
    const x0 = cx - rx, x1 = cx + rx;
    const y0 = cy - ry, y1 = cy + ry;
    const z0 = cz - rz, z1 = cz + rz;
    const faces = [
      [{ x: x0, y: y0, z: z0 }, { x: x1, y: y0, z: z0 }, { x: x1, y: y1, z: z0 }, { x: x0, y: y1, z: z0 }], // front
      [{ x: x1, y: y0, z: z1 }, { x: x0, y: y0, z: z1 }, { x: x0, y: y1, z: z1 }, { x: x1, y: y1, z: z1 }], // back
      [{ x: x0, y: y0, z: z1 }, { x: x0, y: y0, z: z0 }, { x: x0, y: y1, z: z0 }, { x: x0, y: y1, z: z1 }], // left
      [{ x: x1, y: y0, z: z0 }, { x: x1, y: y0, z: z1 }, { x: x1, y: y1, z: z1 }, { x: x1, y: y1, z: z0 }], // right
      [{ x: x0, y: y0, z: z1 }, { x: x1, y: y0, z: z1 }, { x: x1, y: y0, z: z0 }, { x: x0, y: y0, z: z0 }], // top
      [{ x: x0, y: y1, z: z0 }, { x: x1, y: y1, z: z0 }, { x: x1, y: y1, z: z1 }, { x: x0, y: y1, z: z1 }]  // bottom
    ];
    faces.forEach((pts) => quads.push({ pts, color, doubleSided, shininess: 10 }));
  }

  // 1. Jaipur Blue Pottery Vase Mesh (Glazed Quartz-Frit Surahi)
  function createVaseQuads() {
    const profile = [
      { y: 120, r: 2 },   // Base center
      { y: 120, r: 48 },  // Brass foot base
      { y: 110, r: 54 },  // Foot flare
      { y: 86, r: 80 },   // Lower belly
      { y: 46, r: 106 },  // Mid belly lower
      { y: 4, r: 114 },   // Belly equator
      { y: -40, r: 94 },  // Upper shoulder
      { y: -74, r: 54 },  // Neck collar
      { y: -108, r: 34 }, // Narrow throat
      { y: -130, r: 52 }, // Flared lotus lip outer
      { y: -136, r: 48 }, // Rim crest
      { y: -130, r: 34 }, // Rim inner lip
      { y: -102, r: 22 }  // Dark glazed cavity
    ];
    return buildLatheQuads(profile, 24, (i, j) => {
      if (i === 0 || i === 1 || i === 9 || i === 10) return [245, 190, 65]; // Gold base & lip rim
      if (i === 11) return [15, 23, 42]; // Deep inner cavity shadow
      if (i === 3 || i === 5) {
        return (j % 2 === 0) ? [29, 78, 216] : [56, 189, 248]; // Cobalt & Turquoise floral band
      }
      if (i === 4) {
        return (j % 3 === 0) ? [224, 242, 254] : (j % 2 === 0 ? [37, 99, 235] : [14, 165, 233]); // Quartz floral inlay
      }
      if (i === 7) return [186, 230, 253]; // Quartz ivory neck collar
      return [24, 68, 196]; // Deep Jaipur cobalt glaze
    }, { shininess: 20 });
  }

  // 2. Banarasi Gold-Zari Loom Motif Mesh (Kadwa Jacquard Chakra)
  function createLoomMotifQuads() {
    const quads = [];
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      const a0 = (i / petals) * Math.PI * 2;
      const aMid = ((i + 0.5) / petals) * Math.PI * 2;
      const a1 = ((i + 1) / petals) * Math.PI * 2;

      const rIn = 34;
      const rOut = 114;
      const zTilt = (i % 2 === 0) ? 14 : -14;

      const pA = { x: rIn * Math.cos(a0), y: rIn * Math.sin(a0), z: 0 };
      const pB = { x: rOut * Math.cos(aMid), y: rOut * Math.sin(aMid), z: zTilt };
      const pC = { x: rIn * Math.cos(a1), y: rIn * Math.sin(a1), z: 0 };
      const pD = { x: 0, y: 0, z: (i % 2 === 0 ? -18 : 18) };

      quads.push({
        pts: [pA, pB, pC, pD],
        color: i % 2 === 0 ? [245, 178, 42] : [147, 51, 234],
        doubleSided: true,
        shininess: 22
      });

      // Back face thickness for true 3D weave relief
      quads.push({
        pts: [pC, pB, pA, { x: 0, y: 0, z: -pD.z }],
        color: i % 2 === 0 ? [217, 119, 6] : [107, 33, 168],
        doubleSided: true,
        shininess: 18
      });

      // Inner crimson silk & zari diamond floret
      const rGem = 62;
      const gA = { x: 24 * Math.cos(a0), y: 24 * Math.sin(a0), z: 6 };
      const gB = { x: rGem * Math.cos(aMid), y: rGem * Math.sin(aMid), z: 16 };
      const gC = { x: 24 * Math.cos(a1), y: 24 * Math.sin(a1), z: 6 };
      const gD = { x: 0, y: 0, z: 22 };
      quads.push({
        pts: [gA, gB, gC, gD],
        color: i % 2 === 0 ? [220, 38, 38] : [251, 191, 36],
        doubleSided: true,
        shininess: 24
      });
    }

    // Outer Gold Zari Rim & Beveled Warp Ring
    const ringSegs = 28;
    for (let j = 0; j < ringSegs; j++) {
      const a0 = (j / ringSegs) * Math.PI * 2;
      const a1 = ((j + 1) / ringSegs) * Math.PI * 2;
      const r1 = 116, r2 = 132;
      quads.push({
        pts: [
          { x: r1 * Math.cos(a0), y: r1 * Math.sin(a0), z: 9 },
          { x: r2 * Math.cos(a0), y: r2 * Math.sin(a0), z: -9 },
          { x: r2 * Math.cos(a1), y: r2 * Math.sin(a1), z: -9 },
          { x: r1 * Math.cos(a1), y: r1 * Math.sin(a1), z: 9 }
        ],
        color: j % 2 === 0 ? [251, 191, 36] : [253, 230, 138],
        doubleSided: true,
        shininess: 26
      });
    }
    return quads;
  }

  // 3. Kondapalli Royal Figurine Mesh (Tella Poniki Lacquered Wood)
  function createFigurineQuads() {
    const profile = [
      { y: 128, r: 2 },   // Pedestal bottom
      { y: 128, r: 74 },  // Pedestal base
      { y: 108, r: 78 },  // Pedestal step
      { y: 98, r: 56 },   // Pedestal collar
      { y: 86, r: 52 },   // Ankle hem
      { y: 42, r: 62 },   // Flowing royal skirt / dhoti
      { y: -6, r: 40 },   // Sculpted waist
      { y: -46, r: 48 },  // Broad shoulders
      { y: -62, r: 22 },  // Gold necklace collar
      { y: -90, r: 32 },  // Sculpted head
      { y: -112, r: 22 }, // Mukut Crown base
      { y: -144, r: 4 }   // Crown spire
    ];
    const quads = buildLatheQuads(profile, 22, (i, j) => {
      if (i <= 2) return [180, 83, 9]; // Seasoned Tella Poniki teak pedestal
      if (i === 3 || i === 4) return (j % 2 === 0) ? [220, 38, 38] : [245, 158, 11]; // Crimson & saffron pleats
      if (i === 5) return [16, 185, 129]; // Emerald royal sash
      if (i === 6) return (j % 2 === 0) ? [220, 38, 38] : [234, 88, 12]; // Brocade torso
      if (i === 7) return [251, 191, 36]; // Gold Kanthi collar
      if (i === 8) return [245, 194, 145]; // Hand-painted face tone
      if (i >= 9) return [251, 191, 36]; // Gold Mukut crown
      return [245, 158, 11];
    }, { shininess: 14 });

    // Sculpted side arms holding ceremonial kalash / lotus buds + temple arch pillars
    addPrismQuad(quads, -56, -12, 8, 9, 28, 9, [245, 194, 145]);
    addPrismQuad(quads, 56, -12, 8, 9, 28, 9, [245, 194, 145]);
    addPrismQuad(quads, -58, 18, 14, 12, 12, 12, [251, 191, 36]); // Left gold lotus vessel
    addPrismQuad(quads, 58, 18, 14, 12, 12, 12, [251, 191, 36]);  // Right gold lotus vessel
    addPrismQuad(quads, -78, 22, -16, 6, 86, 6, [217, 119, 6]);   // Left prabhavali pillar
    addPrismQuad(quads, 78, 22, -16, 6, 86, 6, [217, 119, 6]);    // Right prabhavali pillar
    addPrismQuad(quads, 0, -64, -18, 84, 6, 6, [251, 191, 36]);   // Prabhavali top arch beam

    return quads;
  }

  const MESHES = {
    vase: {
      label: 'Jaipur Blue Pottery Vase',
      tag: 'GI-RJ-144 • QUARTZ GLAZE',
      rimRgb: [56, 189, 248],
      quads: createVaseQuads()
    },
    loom: {
      label: 'Banarasi Gold-Zari Loom Motif',
      tag: 'GI-UP-099 • KADWA JARI',
      rimRgb: [251, 191, 36],
      quads: createLoomMotifQuads()
    },
    figurine: {
      label: 'Kondapalli Royal Figurine',
      tag: 'GI-AP-078 • TELLA PONIKI',
      rimRgb: [245, 158, 11],
      quads: createFigurineQuads()
    }
  };

  let activeArtifactKey = 'vase';
  let animFrameId = null;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerCurrX = 0;
  let pointerCurrY = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let isDragging = false;
  let lastDragX = 0;
  let lastDragY = 0;
  let scrollDepth = 0; // 0 (central hub hero) -> 1 (transitioning deeper)

  // Floating GI heritage dust sparkles
  const particles = Array.from({ length: 30 }, (_, i) => ({
    angle: (i / 30) * Math.PI * 2,
    radius: 138 + (i % 5) * 24,
    yOff: ((i % 7) - 3) * 30,
    speed: 0.32 + (i % 4) * 0.14,
    size: 1.4 + (i % 3) * 0.85,
    gold: i % 2 === 0
  }));

  // Draw either the back half (z > 0) or front half (z <= 0) of a 3D orbital glowing ring
  function drawRingArc3D(ctx, cx, cy, rx, ry, rz, radius, color, glowColor, camDist, fov, t, pass) {
    const segs = 72;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = pass === 'front' ? 1.8 : 1.15;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = pass === 'front' ? 16 : 8;
    ctx.globalAlpha = pass === 'front' ? 0.92 : 0.42;

    let drawing = false;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const pt = project({ x: radius * Math.cos(a), y: 0, z: radius * Math.sin(a) }, rx, ry, rz, camDist, fov);
      const isBack = pt.z > 0;
      const matchesPass = (pass === 'back' && isBack) || (pass === 'front' && !isBack);

      if (matchesPass) {
        if (!drawing) {
          ctx.moveTo(cx + pt.x, cy + pt.y);
          drawing = true;
        } else {
          ctx.lineTo(cx + pt.x, cy + pt.y);
        }
      } else {
        drawing = false;
      }
    }
    ctx.stroke();

    // Orbiting beacon dot on the matching depth pass
    const bAngle = t * 1.15 + rx * 2.4;
    const bPt = project({ x: radius * Math.cos(bAngle), y: 0, z: radius * Math.sin(bAngle) }, rx, ry, rz, camDist, fov);
    const beaconInPass = (pass === 'back' && bPt.z > 0) || (pass === 'front' && bPt.z <= 0);
    if (beaconInPass) {
      ctx.beginPath();
      ctx.arc(cx + bPt.x, cy + bPt.y, Math.max(2.2, 4.2 * bPt.scale), 0, Math.PI * 2);
      ctx.fillStyle = glowColor;
      ctx.shadowBlur = 20;
      ctx.globalAlpha = pass === 'front' ? 1 : 0.55;
      ctx.fill();
    }
    ctx.restore();
  }

  KS.artifact3d = {
    getActiveKey: () => activeArtifactKey,
    setActiveKey: (key) => {
      if (MESHES[key]) activeArtifactKey = key;
    },
    getMeta: () => MESHES[activeArtifactKey],
    setScrollDepth: (val) => {
      scrollDepth = Math.max(0, Math.min(1, val));
    },
    mount: (canvas) => {
      if (!canvas) return;
      if (animFrameId) cancelAnimationFrame(animFrameId);

      const ctx = canvas.getContext('2d');
      const startTime = performance.now();

      function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(global.devicePixelRatio || 1, 2);
        const w = Math.max(280, Math.round(rect.width * dpr));
        const h = Math.max(280, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      }

      const stage = canvas.closest('.artifact-stage') || canvas;

      const onGlobalMove = (e) => {
        const rect = stage.getBoundingClientRect();
        const stageCx = rect.left + rect.width * 0.5;
        const stageCy = rect.top + rect.height * 0.5;
        const spanX = Math.max(rect.width * 0.5, (global.innerWidth || 1200) * 0.48);
        const spanY = Math.max(rect.height * 0.5, (global.innerHeight || 800) * 0.45);
        const nx = (e.clientX - stageCx) / spanX;
        const ny = (e.clientY - stageCy) / spanY;
        pointerTargetX = Math.max(-1, Math.min(1, nx));
        pointerTargetY = Math.max(-1, Math.min(1, ny));

        if (isDragging) {
          dragYaw += (e.clientX - lastDragX) * 0.011;
          dragPitch = Math.max(-0.85, Math.min(0.85, dragPitch + (e.clientY - lastDragY) * 0.008));
          lastDragX = e.clientX;
          lastDragY = e.clientY;
        }
      };

      const onDown = (e) => {
        isDragging = true;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      };

      const onUp = () => { isDragging = false; };

      global.addEventListener('pointermove', onGlobalMove, { passive: true });
      stage.addEventListener('pointerdown', onDown);
      global.addEventListener('pointerup', onUp);

      function frame(now) {
        if (!document.body.contains(canvas)) {
          global.removeEventListener('pointermove', onGlobalMove);
          stage.removeEventListener('pointerdown', onDown);
          global.removeEventListener('pointerup', onUp);
          return;
        }

        resize();
        const w = canvas.width;
        const h = canvas.height;
        const t = (now - startTime) * 0.001;

        // Smooth cursor spring
        pointerCurrX += (pointerTargetX - pointerCurrX) * 0.08;
        pointerCurrY += (pointerTargetY - pointerCurrY) * 0.08;

        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5;
        const floatY = Math.sin(t * 1.55) * (h * 0.024);
        const cy = h * 0.5 + floatY;

        // Camera depth pushes gracefully deeper as user scrolls toward the Living History Archive
        const camDist = 500 + scrollDepth * 260;
        const fov = Math.min(w, h) * 1.15;

        // Ambient radial aura behind artifact (subtly shifts with cursor)
        const auraCx = cx + pointerCurrX * 22;
        const auraCy = cy + pointerCurrY * 14;
        const aura = ctx.createRadialGradient(auraCx, auraCy, 12, cx, cy, Math.min(w, h) * 0.46);
        aura.addColorStop(0, 'rgba(147, 51, 234, 0.32)');
        aura.addColorStop(0.48, 'rgba(245, 158, 11, 0.14)');
        aura.addColorStop(1, 'rgba(9, 8, 20, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);

        const rx = 0.2 + pointerCurrY * 0.36 + dragPitch + scrollDepth * 0.3;
        const ry = t * 0.52 + pointerCurrX * 0.78 + dragYaw;
        const rz = pointerCurrX * 0.09;

        const rings = [
          { rx: 0.34 + pointerCurrY * 0.16, ry: t * 0.28, rz: 0.28, r: 176, color: 'rgba(168, 85, 247, 0.52)', glow: '#c084fc', speed: t },
          { rx: -0.44 - pointerCurrY * 0.14, ry: -t * 0.22, rz: -0.36, r: 202, color: 'rgba(251, 191, 36, 0.44)', glow: '#fbbf24', speed: t * 1.3 },
          { rx: 0.18 + pointerCurrY * 0.1, ry: t * 0.42, rz: 0.12, r: 150, color: 'rgba(56, 189, 248, 0.42)', glow: '#38bdf8', speed: t * 0.85 }
        ];

        // 1. Back half of glowing orbital rings (behind artifact)
        for (let i = 0; i < rings.length; i++) {
          const rg = rings[i];
          drawRingArc3D(ctx, cx, cy, rg.rx, rg.ry, rg.rz, rg.r, rg.color, rg.glow, camDist, fov, rg.speed, 'back');
        }

        // 2. Project & depth-sort 3D artifact mesh faces
        const activeMesh = MESHES[activeArtifactKey];
        const mesh = activeMesh.quads;
        const lightDir = norm({ x: 0.52 + pointerCurrX * 0.55, y: -0.62 + pointerCurrY * 0.35, z: -0.78 });
        const projectedFaces = [];

        for (let i = 0; i < mesh.length; i++) {
          const face = mesh[i];
          const p0 = project(face.pts[0], rx, ry, rz, camDist, fov);
          const p1 = project(face.pts[1], rx, ry, rz, camDist, fov);
          const p2 = project(face.pts[2], rx, ry, rz, camDist, fov);
          const p3 = project(face.pts[3], rx, ry, rz, camDist, fov);

          const w0 = { x: p0.wx, y: p0.wy, z: p0.wz };
          const w1 = { x: p1.wx, y: p1.wy, z: p1.wz };
          const w2 = { x: p2.wx, y: p2.wy, z: p2.wz };
          let normal = norm(cross(sub(w1, w0), sub(w2, w0)));

          if (!face.doubleSided && normal.z > 0.12) {
            continue;
          }
          if (face.doubleSided && normal.z > 0) {
            normal = { x: -normal.x, y: -normal.y, z: -normal.z };
          }

          const avgZ = (p0.z + p1.z + p2.z + p3.z) * 0.25;
          const nDotL = Math.max(0, dot(normal, lightDir));
          const diffuse = 0.26 + nDotL * 0.78;
          const spec = Math.pow(nDotL, face.shininess || 14) * 0.48;
          const rim = Math.pow(1 - Math.min(1, Math.abs(normal.z)), 2.6) * 0.24;

          projectedFaces.push({
            pts: [p0, p1, p2, p3],
            avgZ,
            fill: shadeColor(face.color, diffuse, spec, rim, activeMesh.rimRgb)
          });
        }

        // Painter's algorithm (far to near)
        projectedFaces.sort((a, b) => b.avgZ - a.avgZ);

        for (let i = 0; i < projectedFaces.length; i++) {
          const f = projectedFaces[i];
          ctx.beginPath();
          ctx.moveTo(cx + f.pts[0].x, cy + f.pts[0].y);
          ctx.lineTo(cx + f.pts[1].x, cy + f.pts[1].y);
          ctx.lineTo(cx + f.pts[2].x, cy + f.pts[2].y);
          ctx.lineTo(cx + f.pts[3].x, cy + f.pts[3].y);
          ctx.closePath();
          ctx.fillStyle = f.fill;
          ctx.fill();
          ctx.strokeStyle = f.fill;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }

        // 3. Front half of glowing orbital rings (wrapping in front of artifact)
        for (let i = 0; i < rings.length; i++) {
          const rg = rings[i];
          drawRingArc3D(ctx, cx, cy, rg.rx, rg.ry, rg.rz, rg.r, rg.color, rg.glow, camDist, fov, rg.speed, 'front');
        }

        // 4. Orbiting GI dust particles
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const a = pt.angle + t * pt.speed;
          const pos3 = {
            x: pt.radius * Math.cos(a),
            y: pt.yOff + Math.sin(t * 2 + i) * 10,
            z: pt.radius * Math.sin(a)
          };
          const pr = project(pos3, rx * 0.45, pointerCurrX * 0.35, 0, camDist, fov);
          ctx.beginPath();
          ctx.arc(cx + pr.x, cy + pr.y, pt.size * pr.scale, 0, Math.PI * 2);
          ctx.fillStyle = pt.gold ? 'rgba(251, 191, 36, 0.78)' : 'rgba(192, 132, 252, 0.75)';
          ctx.fill();
        }

        animFrameId = requestAnimationFrame(frame);
      }

      animFrameId = requestAnimationFrame(frame);
    }
  };
})(window);
