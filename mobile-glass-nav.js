(() => {
  const nav = document.querySelector(".mobile-nav");
  if (!nav) return;

  const lens = document.createElement("span");
  lens.className = "nav-glass-lens";
  lens.setAttribute("aria-hidden", "true");
  nav.prepend(lens);

  let activeButton = nav.querySelector(".nav-item.active") || nav.querySelector(".nav-item");
  let pointerDown = false;
  let moved = false;
  let startX = 0;
  let previewButton = null;

  function moveLens(button, animate = true) {
    if (!button) return;
    activeButton = button;
    const navRect = nav.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const x = buttonRect.left - navRect.left + nav.scrollLeft + buttonRect.width / 2 - lens.offsetWidth / 2;
    lens.classList.toggle("is-snapping", !animate);
    lens.style.transform = `translate3d(${x}px, -50%, 0)`;
    requestAnimationFrame(() => lens.classList.remove("is-snapping"));
  }

  function buttonAt(x, y) {
    const element = document.elementFromPoint(x, y);
    return element?.closest(".mobile-nav .nav-item") || null;
  }

  nav.addEventListener("click", event => {
    const button = event.target.closest(".nav-item");
    if (button) moveLens(button);
  });

  nav.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerDown = true;
    moved = false;
    startX = event.clientX;
    previewButton = buttonAt(event.clientX, event.clientY);
    if (previewButton) moveLens(previewButton);
  });

  nav.addEventListener("pointermove", event => {
    if (!pointerDown) return;
    if (Math.abs(event.clientX - startX) > 7) moved = true;
    const button = buttonAt(event.clientX, event.clientY);
    if (button && button !== previewButton) {
      previewButton = button;
      moveLens(button);
    }
  });

  function finishPointer(event) {
    if (!pointerDown) return;
    pointerDown = false;
    const button = buttonAt(event.clientX, event.clientY) || previewButton;
    if (button && moved) button.click();
    else if (button) moveLens(button);
    previewButton = null;
  }

  nav.addEventListener("pointerup", finishPointer);
  nav.addEventListener("pointercancel", () => {
    pointerDown = false;
    previewButton = null;
    moveLens(nav.querySelector(".nav-item.active") || activeButton);
  });

  nav.addEventListener("scroll", () => moveLens(activeButton), { passive: true });
  window.addEventListener("resize", () => moveLens(nav.querySelector(".nav-item.active") || activeButton));

  const observer = new MutationObserver(() => {
    const selected = nav.querySelector(".nav-item.active");
    if (selected && selected !== activeButton) moveLens(selected);
  });
  observer.observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });

  requestAnimationFrame(() => moveLens(activeButton, false));
})();