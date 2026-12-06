/*
 * ZEP Arbeitsort Quick Select
 * Erkennt das "Arbeitsort"-Dropdown (Optionen "NULL" + "Mobil") und setzt
 * einen animierten Segment-Switch davor: Büro · Home Office · Sonstiges.
 * Das Original-Select bleibt die einzige Datenquelle – wir setzen nur dessen
 * Wert und feuern input/change, damit ZEP die Änderung ganz normal übernimmt.
 */
(() => {
  "use strict";
  if (window.__zqsLoaded) return;
  window.__zqsLoaded = true;

  const OFFICE = "NULL";
  const MOBILE = "Mobil";
  const SYNC_MS = 300;

  const ICONS = {
    office:
      '<svg class="zqs__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10"/><path d="M2 21h20"/><path d="M8 7h4M8 11h4M8 15h4"/></svg>',
    home:
      '<svg class="zqs__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    other:
      '<svg class="zqs__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  };

  const SEGMENTS = [
    { key: "office", label: "Büro", hint: "Erste Tätigkeitsstätte (Alt+B)" },
    { key: "home", label: "Home Office", hint: "Mobil – Arbeiten von zu Hause (Alt+H)" },
    { key: "other", label: "Sonstiges", hint: "Anderen Arbeitsort wählen (Alt+S)" },
  ];

  const instances = new Map(); // select -> instance

  // ---------- Erkennung ----------
  function isArbeitsortSelect(sel) {
    if (!(sel instanceof HTMLSelectElement) || sel.multiple) return false;
    let hasOffice = false;
    let hasMobile = false;
    for (const o of sel.options) {
      if (o.value === OFFICE) hasOffice = true;
      else if (o.value === MOBILE) hasMobile = true;
    }
    return hasOffice && hasMobile;
  }

  /** Element, das wir beim Ausblenden einklappen (Select oder dessen reiner Wrapper mit Chevron). */
  function collapseTarget(sel) {
    let el = sel;
    for (let i = 0; i < 3; i++) {
      const p = el.parentElement;
      if (!p || p === document.body) break;
      const fields = p.querySelectorAll("select, input, textarea, label, button");
      if (fields.length !== 1) break;
      // Text außerhalb des Selects (z.B. das Label "Arbeitsort") => nicht weiter hoch
      const ownText = [...p.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent.trim())
        .join("");
      if (ownText) break;
      if ([...p.children].some((c) => c !== el && c.textContent.trim())) break;
      el = p;
    }
    return el;
  }

  // ---------- Wert lesen / schreiben ----------
  const nativeValueSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;

  function setSelectValue(sel, value) {
    if (sel.value === value) return;
    nativeValueSetter.call(sel, value);
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function keyFor(value) {
    if (value === OFFICE) return "office";
    if (value === MOBILE) return "home";
    return value ? "other" : "none";
  }

  function shortLabel(sel) {
    const opt = sel.selectedOptions[0];
    if (!opt) return "Sonstiges";
    const code = opt.textContent.split("(")[0].trim();
    return code && code.length <= 16 ? code : "Sonstiges";
  }

  // ---------- UI ----------
  function mount(sel) {
    const target = collapseTarget(sel);
    target.classList.add("zqs-managed");

    const root = document.createElement("div");
    root.className = "zqs";
    root.setAttribute("role", "radiogroup");
    root.setAttribute("aria-label", "Arbeitsort Schnellauswahl");
    root.innerHTML =
      '<span class="zqs__indicator" aria-hidden="true"></span>' +
      SEGMENTS.map(
        (s) =>
          `<button type="button" class="zqs__btn" role="radio" data-key="${s.key}" title="${s.hint}" aria-checked="false">` +
          `${ICONS[s.key]}<span class="zqs__label">${s.label}</span></button>`
      ).join("");

    const buttons = [...root.querySelectorAll(".zqs__btn")];
    const otherLabel = root.querySelector('[data-key="other"] .zqs__label');

    const inst = { sel, target, root, buttons, lastValue: null, forceOther: false, timer: 0 };

    function render() {
      let key = keyFor(sel.value);
      if (inst.forceOther && key !== "other") key = "other";
      const idx = SEGMENTS.findIndex((s) => s.key === key);
      root.dataset.active = key;
      buttons.forEach((b) => {
        const on = b.dataset.key === key;
        if ((b.getAttribute("aria-checked") === "true") !== on) b.setAttribute("aria-checked", String(on));
        b.tabIndex = on || (idx < 0 && b === buttons[0]) ? 0 : -1;
      });
      const showSelect = key === "other" || key === "none";
      target.classList.toggle("zqs-hidden", !showSelect);
      otherLabel.textContent = key === "other" && !inst.forceOther ? shortLabel(sel) : "Sonstiges";
      inst.lastValue = sel.value;
      placeIndicator();
    }

    function placeIndicator() {
      const active = buttons.find((b) => b.getAttribute("aria-checked") === "true");
      if (!active || !root.isConnected) return;
      root.classList.toggle("zqs--compact", root.clientWidth < 340);
      root.style.setProperty("--zqs-x", active.offsetLeft + "px");
      root.style.setProperty("--zqs-w", active.offsetWidth + "px");
      if (!root.classList.contains("zqs--ready") && root.clientWidth > 0) {
        requestAnimationFrame(() => root.classList.add("zqs--ready"));
      }
    }
    new ResizeObserver(placeIndicator).observe(root);

    function choose(key, { fromKeyboard = false } = {}) {
      if (key === "office") {
        inst.forceOther = false;
        setSelectValue(sel, OFFICE);
      } else if (key === "home") {
        inst.forceOther = false;
        setSelectValue(sel, MOBILE);
      } else {
        inst.forceOther = keyFor(sel.value) !== "other";
        render();
        // Select ausklappen, sobald es sichtbar ist
        setTimeout(() => {
          sel.focus({ preventScroll: true });
          if (!fromKeyboard && typeof sel.showPicker === "function") {
            try { sel.showPicker(); } catch (_) { /* nicht überall erlaubt */ }
          }
        }, 180);
        return;
      }
      render();
    }

    function ripple(btn, ev) {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement("span");
      dot.className = "zqs__ripple";
      dot.style.width = dot.style.height = size + "px";
      const x = ev.clientX ? ev.clientX - r.left : r.width / 2;
      const y = ev.clientY ? ev.clientY - r.top : r.height / 2;
      dot.style.left = x - size / 2 + "px";
      dot.style.top = y - size / 2 + "px";
      btn.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    }

    root.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".zqs__btn");
      if (!btn) return;
      ripple(btn, ev);
      choose(btn.dataset.key);
    });

    root.addEventListener("keydown", (ev) => {
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      let next = null;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (i + 1) % buttons.length;
      if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (i - 1 + buttons.length) % buttons.length;
      if (next === null) return;
      ev.preventDefault();
      buttons[next].focus();
      choose(buttons[next].dataset.key, { fromKeyboard: true });
    });

    sel.addEventListener("change", () => {
      if (keyFor(sel.value) === "other") inst.forceOther = false;
      render();
    });

    // ZEP kann den Wert programmatisch setzen (z.B. beim Öffnen eines Eintrags) – ohne Event.
    inst.timer = setInterval(() => {
      if (!sel.isConnected) return unmount(sel);
      if (!root.isConnected) target.parentNode && target.parentNode.insertBefore(root, target);
      if (sel.value !== inst.lastValue) {
        inst.forceOther = false;
        render();
      }
    }, SYNC_MS);

    inst.choose = choose;
    target.parentNode.insertBefore(root, target);
    sel.dataset.zqs = "1";
    instances.set(sel, inst);
    render();
  }

  function unmount(sel) {
    const inst = instances.get(sel);
    if (!inst) return;
    clearInterval(inst.timer);
    inst.root.remove();
    inst.target.classList.remove("zqs-managed", "zqs-hidden");
    instances.delete(sel);
  }

  // ---------- Beobachten ----------
  function scan() {
    for (const sel of document.querySelectorAll("select")) {
      if (!instances.has(sel) && isArbeitsortSelect(sel)) mount(sel);
    }
    for (const sel of instances.keys()) if (!sel.isConnected) unmount(sel);
  }

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  scan();

  // ---------- Tastenkürzel: Alt+B / Alt+H / Alt+S ----------
  document.addEventListener(
    "keydown",
    (ev) => {
      if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      const key = { KeyB: "office", KeyH: "home", KeyS: "other" }[ev.code];
      if (!key) return;
      const inst = [...instances.values()].find((i) => i.root.isConnected && i.root.offsetParent !== null);
      if (!inst) return;
      ev.preventDefault();
      ev.stopPropagation();
      inst.choose(key);
      const btn = inst.buttons.find((b) => b.dataset.key === key);
      btn.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.94)" }, { transform: "scale(1)" }],
        { duration: 220, easing: "ease-out" }
      );
    },
    true
  );
})();
