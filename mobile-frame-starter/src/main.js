function initFrameZoomFallback() {
  if (!CSS.supports("zoom", "1") || CSS.supports("zoom", "calc(100dvh / 874px)")) return;

  const shell = document.querySelector(".app-shell");
  if (!shell) return;

  const frameHeight = parseFloat(getComputedStyle(shell).getPropertyValue("--frame-height"));

  function fitFrame() {
    const { paddingTop, paddingBottom } = getComputedStyle(document.body);
    const availableHeight = window.innerHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    shell.style.setProperty("--frame-zoom", Math.min(1, Math.max(1, availableHeight) / frameHeight));
  }

  fitFrame();
  window.addEventListener("resize", fitFrame);
}

function initCustomCursor() {
  const isDesktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isTouchDevice = navigator.maxTouchPoints > 0 || "ontouchstart" in window;

  if (!isDesktopPointer || isTouchDevice || !window.PointerEvent) return;

  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);
  document.documentElement.classList.add("custom-cursor-enabled");

  let pressedPointerId = null;

  function moveCursor(event) {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add("visible");
  }

  function resetPress() {
    pressedPointerId = null;
    cursor.classList.remove("clicking");
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;

    moveCursor(event);
    if (event.pointerId === pressedPointerId && !(event.buttons & 1)) resetPress();
  }, true);

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    moveCursor(event);
    pressedPointerId = event.pointerId;
    cursor.classList.add("clicking");
  }, true);

  function endPress(event) {
    if (event.pointerId === pressedPointerId) resetPress();
  }

  document.addEventListener("pointerup", endPress, true);
  document.addEventListener("pointercancel", endPress, true);
  document.addEventListener("lostpointercapture", endPress, true);

  document.documentElement.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") cursor.classList.remove("visible");
  });

  window.addEventListener("blur", () => {
    resetPress();
    cursor.classList.remove("visible");
  });
}

function initBlueprintDebugToggle() {
  const appShell = document.querySelector(".app-shell");
  const toggle = document.querySelector(".blueprint-debug-toggle");

  if (!appShell || !toggle) return;

  toggle.addEventListener("click", () => {
    const isVisible = appShell.classList.toggle("show-blueprint-debug");
    toggle.setAttribute("aria-pressed", String(isVisible));
  });
}

initFrameZoomFallback();
initCustomCursor();
initBlueprintDebugToggle();
