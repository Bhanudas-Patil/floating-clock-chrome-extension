(() => {
  // Prevent duplicate injection (for example, after SPA navigation).
  if (window.__floatingClockLoaded) return;
  window.__floatingClockLoaded = true;

  const HOST_ID = "floating-clock-extension-host";
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = [
    "all: initial",
    "position: fixed",
    "top: 0",
    "left: 0",
    "width: 0",
    "height: 0",
    "z-index: 2147483647",
    "pointer-events: none"
  ].join(";");
  (document.documentElement || document.body).appendChild(host);

  const shadow = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .clock-wrap {
      position: fixed;
      left: 50%;
      top: 14px;
      transform: translateX(-50%);
      z-index: 2147483647;
      pointer-events: auto;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #f5f5f5;
      user-select: none;
      -webkit-user-select: none;
    }
    .pill {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-width: 88px;
      padding: 7px 13px;
      border: 1px solid rgba(255,255,255,.16);
      border-radius: 999px;
      background: rgba(25,25,27,.82);
      color: #f7f7f7;
      box-shadow: 0 3px 14px rgba(0,0,0,.22);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      cursor: grab;
      outline: none;
      transition: background .15s ease, border-color .15s ease, box-shadow .15s ease;
      font-size: 14px;
      line-height: 1;
      letter-spacing: .035em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .pill:hover {
      background: rgba(35,35,38,.94);
      border-color: rgba(255,255,255,.28);
      box-shadow: 0 4px 18px rgba(0,0,0,.28);
    }
    .pill:active { cursor: grabbing; }
    .pill:focus-visible { outline: 2px solid #8ab4f8; outline-offset: 3px; }
    .clock-icon {
      width: 13px; height: 13px; opacity: .82; flex: 0 0 auto;
    }
    .panel {
      display: none;
      position: absolute;
      top: calc(100% + 9px);
      left: 50%;
      transform: translateX(-50%);
      min-width: 218px;
      padding: 15px 17px 13px;
      border: 1px solid rgba(255,255,255,.13);
      border-radius: 13px;
      background: rgba(22,22,24,.94);
      box-shadow: 0 10px 34px rgba(0,0,0,.32);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      text-align: center;
      color: #f5f5f5;
      pointer-events: auto;
    }
    .panel.open { display: block; }
    .panel-time {
      font-size: 29px;
      line-height: 1.2;
      font-weight: 500;
      letter-spacing: .025em;
      font-variant-numeric: tabular-nums;
    }
    .panel-date {
      margin-top: 7px;
      color: rgba(255,255,255,.68);
      font-size: 12px;
      letter-spacing: .02em;
    }
    .hint {
      margin-top: 10px;
      color: rgba(255,255,255,.38);
      font-size: 10px;
    }
    @media (prefers-reduced-motion: reduce) {
      .pill { transition: none; }
    }
  `;

  const wrap = document.createElement("div");
  wrap.className = "clock-wrap";
  wrap.innerHTML = `
    <button class="pill" type="button" aria-label="Show date and time" aria-expanded="false">
      <svg class="clock-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/>
        <path d="M12 7v5l3.2 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="pill-time">--:--</span>
    </button>
    <div class="panel" role="status" aria-live="polite">
      <div class="panel-time">--:--:--</div>
      <div class="panel-date">Loading date…</div>
      <div class="hint">Drag the clock to move it</div>
    </div>
  `;

  shadow.append(style, wrap);

  const pill = wrap.querySelector(".pill");
  const pillTime = wrap.querySelector(".pill-time");
  const panel = wrap.querySelector(".panel");
  const panelTime = wrap.querySelector(".panel-time");
  const panelDate = wrap.querySelector(".panel-date");

  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const detailedTimeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  function updateClock() {
    const now = new Date();
    pillTime.textContent = timeFormatter.format(now);
    panelTime.textContent = detailedTimeFormatter.format(now);
    panelDate.textContent = dateFormatter.format(now);
  }
  updateClock();
  const timer = window.setInterval(updateClock, 1000);

  function setExpanded(expanded) {
    panel.classList.toggle("open", expanded);
    pill.setAttribute("aria-expanded", String(expanded));
  }
  pill.addEventListener("click", () => {
    if (wasDragged) {
      wasDragged = false;
      return;
    }
    setExpanded(!panel.classList.contains("open"));
  });

  // Close the expanded panel when the user clicks elsewhere or presses Escape.
  shadow.addEventListener("pointerdown", (event) => event.stopPropagation());
  document.addEventListener("pointerdown", (event) => {
    if (!host.contains(event.target)) setExpanded(false);
  }, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setExpanded(false);
  }, true);

  let dragging = false;
  let wasDragged = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  let currentX = null;
  let currentY = 14;

  function applyPosition(x, y) {
    const rect = pill.getBoundingClientRect();
    const maxX = Math.max(8, window.innerWidth - rect.width - 8);
    const maxY = Math.max(8, window.innerHeight - rect.height - 8);
    currentX = Math.min(Math.max(8, x), maxX);
    currentY = Math.min(Math.max(8, y), maxY);
    wrap.style.left = `${currentX}px`;
    wrap.style.top = `${currentY}px`;
    wrap.style.transform = "none";
  }

  function savePosition() {
    if (currentX === null) return;
    try {
      chrome.storage.local.set({
        floatingClockPosition: { x: currentX, y: currentY }
      });
    } catch (_) {
      // The clock still works if storage is unavailable in a restricted context.
    }
  }

  try {
    chrome.storage.local.get(["floatingClockPosition"], (result) => {
      const pos = result && result.floatingClockPosition;
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
        requestAnimationFrame(() => applyPosition(pos.x, pos.y));
      }
    });
  } catch (_) {}

  pill.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragging = true;
    wasDragged = false;
    startX = event.clientX;
    startY = event.clientY;
    const rect = wrap.getBoundingClientRect();
    originX = rect.left;
    originY = rect.top;
    pill.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  pill.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) wasDragged = true;
    if (wasDragged) {
      setExpanded(false);
      applyPosition(originX + dx, originY + dy);
    }
  });

  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    if (wasDragged) savePosition();
  }
  pill.addEventListener("pointerup", finishDrag);
  pill.addEventListener("pointercancel", finishDrag);

  window.addEventListener("resize", () => {
    if (currentX !== null) applyPosition(currentX, currentY);
  });

  // Avoid leaving an interval behind if the page removes the host.
  const observer = new MutationObserver(() => {
    if (!host.isConnected) {
      clearInterval(timer);
      observer.disconnect();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
