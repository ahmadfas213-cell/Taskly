(() => {
  const nav = document.querySelector(".mobile-nav");
  if (!nav || nav.dataset.liquidReady) return;
  nav.dataset.liquidReady = "true";

  const lens = document.createElement("span");
  lens.className = "nav-glass-lens";
  lens.setAttribute("aria-hidden", "true");
  nav.prepend(lens);

  const filter = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  filter.setAttribute("aria-hidden", "true");
  filter.setAttribute("width", "0");
  filter.setAttribute("height", "0");
  filter.style.position = "absolute";
  filter.innerHTML = '<filter id="taskly-liquid-distortion"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.035" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.append(filter);

  let activeButton = nav.querySelector(".nav-item.active") || nav.querySelector(".nav-item");
  let dragging = false;
  let lastX = 0;
  let moved = false;
  let previewButton = null;
  let raf = 0;

  const buttons = () => [...nav.querySelectorAll(".nav-item")];

  function position(button, animate = true) {
    if (!button) return;
    activeButton = button;
    const nr = nav.getBoundingClientRect();
    const br = button.getBoundingClientRect();
    const x = br.left - nr.left + nav.scrollLeft + br.width / 2 - lens.offsetWidth / 2;
    lens.classList.toggle("no-transition", !animate);
    lens.style.setProperty("--lens-x", x + "px");
    lens.style.transform = 'translate3d(var(--lens-x), -50%, 0) scale(1)';
    if (!animate) requestAnimationFrame(() => lens.classList.remove("no-transition"));
  }

  function reveal(button) {
    if (!button) return;
    const left = button.offsetLeft;
    const right = left + button.offsetWidth;
    const visibleLeft = nav.scrollLeft;
    const visibleRight = visibleLeft + nav.clientWidth;
    if (left < visibleLeft + 12) nav.scrollTo({left: left - 12, behavior: "smooth"});
    else if (right > visibleRight - 12) nav.scrollTo({left: right - nav.clientWidth + 12, behavior: "smooth"});
  }

  function underPointer(x, y) {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest(".mobile-nav .nav-item") : null;
  }

  nav.addEventListener("click", e => {
    const button = e.target.closest(".nav-item");
    if (button) {
      position(button);
      reveal(button);
    }
  });

  nav.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    moved = false;
    lastX = e.clientX;
    nav._startX = e.clientX;
    previewButton = underPointer(e.clientX, e.clientY);
    if (previewButton) position(previewButton);
    nav.setPointerCapture?.(e.pointerId);
  });

  nav.addEventListener("pointermove", e => {
    if (!dragging) return;
    const delta = e.clientX - lastX;
    if (Math.abs(e.clientX - (nav._startX ?? e.clientX)) > 8) moved = true;
    if (moved) {
      const edge = 34;
      const rect = nav.getBoundingClientRect();
      if (e.clientX < rect.left + edge) nav.scrollLeft -= Math.max(2, (rect.left + edge - e.clientX) * .22);
      else if (e.clientX > rect.right - edge) nav.scrollLeft += Math.max(2, (e.clientX - (rect.right - edge)) * .22);
      const button = underPointer(e.clientX, e.clientY);
      if (button && button !== previewButton) {
        previewButton = button;
        position(button);
      }
    }
    lastX = e.clientX;
  });

  function finish(e) {
    if (!dragging) return;
    dragging = false;
    const button = underPointer(e.clientX, e.clientY) || previewButton;
    if (button) {
      position(button);
      reveal(button);
      if (moved && !button.classList.contains("active")) button.click();
    }
    previewButton = null;
  }
  nav.addEventListener("pointerup", finish);
  nav.addEventListener("pointercancel", () => {
    dragging = false;
    previewButton = null;
    position(nav.querySelector(".nav-item.active") || activeButton);
  });

  nav.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => position(activeButton, false));
  }, {passive:true});

  const observer = new MutationObserver(() => {
    const selected = nav.querySelector(".nav-item.active");
    if (selected && selected !== activeButton) {
      position(selected);
      reveal(selected);
    }
  });
  observer.observe(nav, {subtree:true, attributes:true, attributeFilter:["class"]});

  window.addEventListener("resize", () => position(nav.querySelector(".nav-item.active") || activeButton, false));
  requestAnimationFrame(() => position(activeButton, false));
})();