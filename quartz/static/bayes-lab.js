document.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-bayes]");
  if (!btn) return;
  const root = btn.closest(".bayes-lab");
  if (!root) return;

  const action = btn.getAttribute("data-bayes");
  let l = parseFloat(root.dataset.l || "0");
  let n = parseInt(root.dataset.n || "0", 10);
  let hist = root.dataset.hist || "0.50";

  if (action === "reset") {
    l = 0;
    n = 0;
    hist = "0.50";
  } else {
    l += action === "obs" ? 2.08 : -1.5;
    n += 1;
    const pNext = 1 / (1 + Math.exp(-l));
    hist = (hist + " → " + pNext.toFixed(2)).split(" → ").slice(-6).join(" → ");
  }

  const p = 1 / (1 + Math.exp(-l));
  root.dataset.l = l.toFixed(4);
  root.dataset.n = String(n);
  root.dataset.hist = hist;

  const lOut = root.querySelector('[data-out="l"]');
  const pOut = root.querySelector('[data-out="p"]');
  const nOut = root.querySelector('[data-out="n"]');
  const hOut = root.querySelector('[data-out="h"]');
  const fill = root.querySelector(".bayes-lab-fill");

  if (lOut) lOut.textContent = (l > 0 ? "+" : "") + l.toFixed(2);
  if (pOut) pOut.textContent = p.toFixed(3);
  if (nOut) nOut.textContent = String(n);
  if (hOut) hOut.textContent = hist;
  if (fill) fill.style.width = (p * 100).toFixed(1) + "%";
});
