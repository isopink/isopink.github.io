(() => {
  let activeRaf = null;
  let activeCleanup = null;

  function initHomeGraph() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }

    const canvas = document.getElementById("home-graph");
    if (!canvas) return;

    let data;
    try {
      data = JSON.parse(canvas.dataset.graph || "{}");
    } catch {
      return;
    }
    const rawNodes = Array.isArray(data.nodes) ? data.nodes : [];
    const rawEdges = Array.isArray(data.edges) ? data.edges : [];
    if (rawNodes.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, rect.width || 600);
      height = Math.max(220, rect.height || 340);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const idToIdx = new Map();
    rawNodes.forEach((n, i) => idToIdx.set(n.id, i));

    const edges = [];
    for (const e of rawEdges) {
      const s = idToIdx.get(e.source);
      const t = idToIdx.get(e.target);
      if (s !== undefined && t !== undefined && s !== t) {
        edges.push({ s, t });
      }
    }

    const adj = Array.from({ length: rawNodes.length }, () => new Set());
    for (const { s, t } of edges) {
      adj[s].add(t);
      adj[t].add(s);
    }

    // Place the 3 hub nodes (Who, Work, Writing) widely spread across the canvas
    const hubAnchors = {
      "hub:who": { x: 0.18, y: 0.26 },
      "hub:work": { x: 0.26, y: 0.78 },
      "hub:writing": { x: 0.68, y: 0.48 },
    };

    const nodes = rawNodes.map((n, i) => {
      const anchor = hubAnchors[n.id];
      if (anchor) {
        return {
          id: n.id,
          label: n.label || "",
          href: n.href,
          hub: true,
          x: width * anchor.x,
          y: height * anchor.y,
          vx: 0,
          vy: 0,
          r: 6.5,
        };
      }
      const angle = (i / Math.max(1, rawNodes.length - 3)) * Math.PI * 2;
      const radX = width * 0.26;
      const radY = height * 0.32;
      return {
        id: n.id,
        label: "",
        href: n.href,
        hub: false,
        x: width * 0.66 + Math.cos(angle) * radX,
        y: height * 0.5 + Math.sin(angle) * radY,
        vx: 0,
        vy: 0,
        r: 3.6,
      };
    });

    function readColors() {
      const st = getComputedStyle(document.documentElement);
      const isDark = document.documentElement.getAttribute("saved-theme") === "dark";
      const hubPalette = {
        "hub:who": isDark
          ? { fill: "rgba(229, 83, 75, 0.76)", glow: "rgba(229, 83, 75, 0.16)", active: "rgba(229, 83, 75, 0.96)", edge: "rgba(229, 83, 75, 0.55)" }
          : { fill: "rgba(201, 42, 42, 0.72)", glow: "rgba(201, 42, 42, 0.12)", active: "rgba(201, 42, 42, 0.94)", edge: "rgba(201, 42, 42, 0.48)" },
        "hub:work": isDark
          ? { fill: "rgba(108, 158, 212, 0.76)", glow: "rgba(108, 158, 212, 0.16)", active: "rgba(108, 158, 212, 0.96)", edge: "rgba(108, 158, 212, 0.55)" }
          : { fill: "rgba(58, 104, 158, 0.72)", glow: "rgba(58, 104, 158, 0.12)", active: "rgba(58, 104, 158, 0.94)", edge: "rgba(58, 104, 158, 0.48)" },
        "hub:writing": isDark
          ? { fill: "rgba(218, 168, 92, 0.76)", glow: "rgba(218, 168, 92, 0.16)", active: "rgba(218, 168, 92, 0.96)", edge: "rgba(218, 168, 92, 0.55)" }
          : { fill: "rgba(176, 124, 48, 0.74)", glow: "rgba(176, 124, 48, 0.12)", active: "rgba(176, 124, 48, 0.94)", edge: "rgba(176, 124, 48, 0.48)" },
      };
      const nodeFill = isDark ? "rgba(200, 200, 200, 0.55)" : "rgba(90, 90, 90, 0.52)";
      const nodeActive = isDark ? "rgba(242, 242, 242, 0.9)" : "rgba(17, 17, 17, 0.88)";
      const labelColor = st.getPropertyValue("--darkgray").trim() || (isDark ? "#c8c8c8" : "#3a3a3a");
      const labelActive = st.getPropertyValue("--dark").trim() || (isDark ? "#f2f2f2" : "#111111");
      const edge = isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.12)";
      const edgeLit = isDark ? "rgba(229, 83, 75, 0.55)" : "rgba(201, 42, 42, 0.48)";
      const edgeDim = isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(0, 0, 0, 0.04)";
      const font = st.getPropertyValue("--bodyFont").trim() || '"Noto Serif KR", serif';
      return {
        hubPalette,
        nodeFill,
        nodeActive,
        labelColor,
        labelActive,
        edge,
        edgeLit,
        edgeDim,
        font,
      };
    }
    let colors = readColors();

    const themeObserver = new MutationObserver(() => {
      colors = readColors();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["saved-theme"],
    });

    let hovered = -1;
    let dragging = -1;
    let downIdx = -1;
    let downX = 0;
    let downY = 0;
    let moved = false;

    function stepPhysics(alpha) {
      const cx = width / 2;
      const cy = height / 2;
      const baseRepulse = Math.max(width, height) * 7.8;
      const hubSpringLen = Math.min(width, height) * 0.32;
      const peerSpringLen = Math.min(width, height) * 0.19;
      const springK = 0.04;
      const gravityX = 0.0028;
      const gravityY = 0.0045;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist2 = dx * dx + dy * dy + 0.01;
          const dist = Math.sqrt(dist2);
          const mult = nodes[i].hub && nodes[j].hub ? 3.2 : nodes[i].hub || nodes[j].hub ? 1.5 : 1.0;
          const force = ((baseRepulse * mult) / dist2) * alpha;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          nodes[i].vx -= fx;
          nodes[i].vy -= fy;
          nodes[j].vx += fx;
          nodes[j].vy += fy;
        }
      }

      for (const { s, t } of edges) {
        const a = nodes[s];
        const b = nodes[t];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const targetLen = a.hub || b.hub ? hubSpringLen : peerSpringLen;
        const diff = (dist - targetLen) * springK * alpha;
        const fx = (dx / dist) * diff;
        const fy = (dy / dist) * diff;
        a.vx += fx;
        a.vy += fy;
        b.vx -= fx;
        b.vy -= fy;
      }

      const padX = 28;
      const padY = 20;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (i === dragging) {
          n.vx = 0;
          n.vy = 0;
          continue;
        }
        n.vx += (cx - n.x) * gravityX * alpha;
        n.vy += (cy - n.y) * gravityY * alpha;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x = Math.max(padX, Math.min(width - padX, n.x + n.vx));
        n.y = Math.max(padY, Math.min(height - padY - 16, n.y + n.vy));
      }
    }

    for (let k = 0; k < 100; k++) stepPhysics(1);

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Edges
      for (const { s, t } of edges) {
        const a = nodes[s];
        const b = nodes[t];
        const isLit = hovered !== -1 && (s === hovered || t === hovered);
        const hubRef = a.hub ? colors.hubPalette[a.id] : b.hub ? colors.hubPalette[b.id] : null;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineWidth = isLit ? 1.3 : 0.9;
        ctx.strokeStyle = isLit
          ? (hubRef ? hubRef.edge : colors.edgeLit)
          : hovered !== -1
            ? colors.edgeDim
            : colors.edge;
        ctx.stroke();
      }

      // Child nodes first, then hub nodes on top
      for (let pass = 0; pass < 2; pass++) {
        const wantHub = pass === 1;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (n.hub !== wantHub) continue;

          const isHover = i === hovered;
          const isNeighbor = hovered !== -1 && adj[hovered].has(i);
          const isDim = hovered !== -1 && !isHover && !isNeighbor;

          ctx.save();
          ctx.globalAlpha = isDim ? 0.24 : 1;

          if (n.hub) {
            const pal = colors.hubPalette[n.id] || colors.hubPalette["hub:who"];
            ctx.beginPath();
            ctx.arc(n.x, n.y, isHover ? n.r + 6 : n.r + 4.5, 0, Math.PI * 2);
            ctx.fillStyle = pal.glow;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(n.x, n.y, isHover ? n.r + 1.2 : n.r, 0, Math.PI * 2);
            ctx.fillStyle = isHover || isNeighbor ? pal.active : pal.fill;
            ctx.fill();

            // Labels ONLY on hub nodes
            ctx.font = `500 12px ${colors.font}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = isHover ? colors.labelActive : colors.labelColor;
            ctx.globalAlpha = isDim ? 0.25 : isHover ? 1 : 0.85;
            ctx.fillText(n.label, n.x, n.y + n.r + 7);
          } else {
            ctx.beginPath();
            ctx.arc(n.x, n.y, isHover ? n.r + 1.5 : n.r, 0, Math.PI * 2);
            ctx.fillStyle = isHover || isNeighbor ? colors.nodeActive : colors.nodeFill;
            ctx.fill();
          }

          ctx.restore();
        }
      }
    }

    let energy = 0.55;
    function tick() {
      if (dragging !== -1) energy = Math.max(energy, 0.35);
      if (energy > 0.008) {
        stepPhysics(energy);
        energy *= 0.985;
      }
      draw();
      activeRaf = requestAnimationFrame(tick);
    }
    activeRaf = requestAnimationFrame(tick);

    function getPos(ev) {
      const rect = canvas.getBoundingClientRect();
      const pt = ev.touches ? ev.touches[0] : ev;
      return { x: pt.clientX - rect.left, y: pt.clientY - rect.top };
    }

    function hitTest(x, y) {
      let best = -1;
      let bestD2 = 16 * 16;
      for (let i = 0; i < nodes.length; i++) {
        const dx = nodes[i].x - x;
        const dy = nodes[i].y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = i;
        }
      }
      return best;
    }

    function onPointerDown(ev) {
      const { x, y } = getPos(ev);
      const idx = hitTest(x, y);
      if (idx !== -1) {
        downIdx = idx;
        dragging = idx;
        hovered = idx;
        downX = x;
        downY = y;
        moved = false;
        energy = 0.5;
        canvas.style.cursor = "grabbing";
      }
    }

    function onPointerMove(ev) {
      const { x, y } = getPos(ev);
      if (dragging !== -1) {
        if (Math.hypot(x - downX, y - downY) > 5) moved = true;
        nodes[dragging].x = Math.max(24, Math.min(width - 24, x));
        nodes[dragging].y = Math.max(20, Math.min(height - 28, y));
        energy = 0.4;
        return;
      }
      const idx = hitTest(x, y);
      hovered = idx;
      canvas.style.cursor = idx !== -1 ? "pointer" : "default";
    }

    function onPointerUp() {
      if (dragging !== -1) {
        const target = downIdx !== -1 && !moved ? nodes[downIdx] : null;
        dragging = -1;
        downIdx = -1;
        canvas.style.cursor = hovered !== -1 ? "pointer" : "default";
        if (target && target.href) {
          window.location.href = target.href;
        }
      }
    }

    function onPointerLeave() {
      if (dragging === -1) {
        hovered = -1;
        canvas.style.cursor = "default";
      }
    }

    function onResize() {
      resize();
      energy = 0.4;
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    activeCleanup = () => {
      themeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
    };
  }

  if (!window.__homeGraphBound) {
    window.__homeGraphBound = true;
    document.addEventListener("nav", initHomeGraph);
  }
  initHomeGraph();
})();
