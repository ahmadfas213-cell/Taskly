(() => {
  const nav = document.querySelector(".mobile-nav");
  if (!nav || nav.dataset.liquidReady === "true") return;
  nav.dataset.liquidReady = "true";
  const lens = document.createElement("span");
  lens.className = "nav-glass-lens";
  lens.setAttribute("aria-hidden", "true");
  nav.prepend(lens);
  let activeButton = nav.querySelector(".nav-item.active") || nav.querySelector(".nav-item");
  let dragging = false, startX = 0, moved = false, previewButton = null, raf = 0;
  const getButton = (x, y) => document.elementFromPoint(x, y)?.closest?.(".mobile-nav .nav-item") || null;
  function moveLens(button, animate = true) {
    if (!button) return;
    activeButton = button;
    const nr = nav.getBoundingClientRect(), br = button.getBoundingClientRect();
    const x = br.left - nr.left + br.width / 2 - lens.offsetWidth / 2;
    lens.classList.toggle("no-transition", !animate);
    lens.style.transform = `translate3d(${x}px,-50%,0)`;
    if (!animate) requestAnimationFrame(() => lens.classList.remove("no-transition"));
  }
  function reveal(button) {
    const left = button.offsetLeft, right = left + button.offsetWidth;
    if (left < nav.scrollLeft + 12) nav.scrollTo({left:left - 12,behavior:"smooth"});
    else if (right > nav.scrollLeft + nav.clientWidth - 12) nav.scrollTo({left:right - nav.clientWidth + 12,behavior:"smooth"});
  }
  nav.addEventListener("click", e => {
    const b = e.target.closest(".nav-item");
    if (b) { moveLens(b); reveal(b); }
  });
  nav.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const b = getButton(e.clientX,e.clientY);
    if (!b) return;
    dragging = true; moved = false; startX = e.clientX; previewButton = b;
    moveLens(b); nav.setPointerCapture?.(e.pointerId);
  });
  nav.addEventListener("pointermove", e => {
    if (!dragging) return;
    if (Math.abs(e.clientX - startX) > 7) moved = true;
    if (!moved) return;
    const r = nav.getBoundingClientRect(), edge = 38;
    if (e.clientX < r.left + edge) nav.scrollLeft -= Math.max(2,(r.left + edge - e.clientX)*.2);
    else if (e.clientX > r.right - edge) nav.scrollLeft += Math.max(2,(e.clientX - (r.right-edge))*.2);
    const b = getButton(e.clientX,e.clientY);
    if (b && b !== previewButton) { previewButton = b; moveLens(b); }
  });
  function finish(e) {
    if (!dragging) return;
    dragging = false;
    const b = getButton(e.clientX,e.clientY) || previewButton;
    if (b) { moveLens(b); reveal(b); if (moved && !b.classList.contains("active")) b.click(); }
    previewButton = null;
  }
  nav.addEventListener("pointerup",finish);
  nav.addEventListener("pointercancel",() => {
    dragging = false; previewButton = null;
    moveLens(nav.querySelector(".nav-item.active") || activeButton,false);
  });
  nav.addEventListener("scroll",() => {
    if (dragging) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => moveLens(activeButton,false));
  },{passive:true});
  new MutationObserver(() => {
    const b = nav.querySelector(".nav-item.active");
    if (b && b !== activeButton) { moveLens(b); reveal(b); }
  }).observe(nav,{subtree:true,attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",() => moveLens(nav.querySelector(".nav-item.active") || activeButton,false));
  requestAnimationFrame(() => moveLens(activeButton,false));
})();