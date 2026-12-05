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
      height = Math.max(220, rect.height || 320);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    // Build simulation nodes & edges
    const idToIdx = new Map();
    const degree = new Array(rawNodes.length).fill(0);
    rawNodes.forEach((n, i) => idToIdx.set(n.id, i));

    const edges = [];
    for (const e of rawEdges) {
      const s = idToIdx.get(e.source);
      const t = idToIdx.get(e.target);
      if (s !== undefined && t !== undefined && s !== t) {
        edges.push({ s, t });
        degree[s]++;
        degree[t]++;
      }
    }

    const adj = Array.from({ length: rawNodes.length }, () => new Set());
    for (const { s, t } of edges) {
      adj[s].add(t);
      adj[t].add(s);
    }

    const nodes = rawNodes.map((n, i) => {
      const angle = (i / rawNodes.length) * Math.PI * 2 + 0.3;
      const rad = Math.min(width, height) * 0.28 * (0.7 + ((i * 37) % 10) / 25);
      return {
        id: n.id,
        label: n.label,
        href: n.href,
        x: width / 2 + Math.cos(angle) * rad,
        y: height / 2 + Math.sin(angle) * rad,
        vx: 0,
        vy: 0,
        r: degree[i] > 0 ? 5 : 4.2,
      };
    });

    // Read CSS theme colors dynamically
    function readColors() {
      const st = getComputedStyle(document.documentElement);
      const isDark = document.documentElement.getAttribute("saved-theme") === "dark";
      const accent = st.getPropertyValue("--w-accent").trim() || (isDark ? "#e5534b" : "#c92a2a");
      const dark = st.getPropertyValue("--dark").trim() || (isDark ? "#f2f2f2" : "#111111");
      const darkgray = st.getPropertyValue("--darkgray").trim() || (isDark ? "#c8c8c8" : "#3a3a3a");
      const gray = st.getPropertyValue("--gray").trim() || (isDark ? "#7a7a7a" : "#8a8a8a");
      const edge = isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.14)";
      const edgeDim = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
      const font = st.getPropertyValue("--bodyFont").trim() || '"Noto Serif KR", serif';
      return { accent, dark, darkgray, gray, edge, edgeDim, font };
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
      const repulse = Math.min(width, height) * 5.2;
      const springLen = Math.min(width, height) * 0.22;
      const springK = 0.045;
      const gravity = 0.012;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          let dx = nodes[j].x - nodes[i].x;
          let dy = nodes[j].y - nodes[i].y;
          let dist2 = dx * dx + dy * dy + 0.01;
          let dist = Math.sqrt(dist2);
          let force = (repulse / dist2) * alpha;
          let fx = (dx / dist) * force;
          let fy = (dy / dist) * force;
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
        const diff = (dist - springLen) * springK * alpha;
        const fx = (dx / dist) * diff;
        const fy = (dy / dist) * diff;
        a.vx += fx;
        a.vy += fy;
        b.vx -= fx;
        b.vy -= fy;
      }

      const padX = 48;
      const padY = 26;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (i === dragging) {
          n.vx = 0;
          n.vy = 0;
          continue;
        }
        n.vx += (cx - n.x) * gravity * alpha;
        n.vy += (cy - n.y) * gravity * alpha;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x = Math.max(padX, Math.min(width - padX, n.x + n.vx));
        n.y = Math.max(padY, Math.min(height - padY - 12, n.y + n.vy));
      }
    }

    // Pre-settle layout before first paint
    for (let k = 0; k < 90; k++) stepPhysics(1);

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Draw edges
      for (const { s, t } of edges) {
        const a = nodes[s];
        const b = nodes[t];
        const isLit = hovered !== -1 && (s === hovered || t === hovered);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineWidth = isLit ? 1.4 : 1;
        ctx.strokeStyle = isLit ? colors.accent : hovered !== -1 ? colors.edgeDim : colors.edge;
        ctx.stroke();
      }

      // Draw nodes & labels
      ctx.font = `11px ${colors.font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const isHover = i === hovered;
        const isNeighbor = hovered !== -1 && adj[hovered].has(i);
        const isDim = hovered !== -1 && !isHover && !isNeighbor;

        ctx.save();
        ctx.globalAlpha = isDim ? 0.22 : 1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, isHover ? n.r + 1.8 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = isHover || isNeighbor ? colors.accent : colors.gray;
        ctx.fill();

        ctx.fillStyle = isHover ? colors.dark : colors.darkgray;
        ctx.globalAlpha = isDim ? 0.16 : isHover ? 1 : 0.72;
        ctx.fillText(n.label, n.x, n.y + n.r + 5);
        ctx.restore();
      }
    }

    let energy = 0.6;
    function tick() {
      if (dragging !== -1) energy = Math.max(energy, 0.35);
      if (energy > 0.01) {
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
      let bestD2 = 18 * 18;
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
