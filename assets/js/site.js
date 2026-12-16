/* meiji — site behaviour. No dependencies. */
(() => {
  "use strict";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  /* Header: border on scroll ------------------------------------------- */
  const header = $("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Background: grid lights up around the cursor -------------------- */
  const spot = $("[data-bg-spot]");
  if (spot && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0, y = 0, queued = false;
    const paint = () => {
      spot.style.setProperty("--mx", `${x}px`);
      spot.style.setProperty("--my", `${y}px`);
      queued = false;
    };
    window.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      document.documentElement.classList.add("has-pointer");
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    }, { passive: true });
    document.addEventListener("pointerleave", () => document.documentElement.classList.remove("has-pointer"));
  }

  /* Mobile nav --------------------------------------------------------- */
  const toggle = $("[data-nav-toggle]");
  const nav = $("[data-nav]");
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    window.matchMedia("(min-width: 761px)").addEventListener("change", () => setOpen(false));
  }

  /* Filter tabs (writeups / certificates) ------------------------------ */
  $$("[data-filter-scope]").forEach((scope) => {
    const buttons = $$("[data-filter]", scope);
    const cards = $$("[data-filter-key]", scope);
    buttons.forEach((btn) => btn.addEventListener("click", () => {
      const key = btn.dataset.filter;
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      cards.forEach((card) => { card.hidden = key !== "all" && card.dataset.filterKey !== key; });
    }));
  });

  /* Lightbox (certificates) -------------------------------------------- */
  const dialog = $("[data-lightbox-dialog]");
  if (dialog && typeof dialog.showModal === "function") {
    const img = $("[data-lightbox-img]", dialog);
    const caption = $("[data-lightbox-caption]", dialog);
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox]");
      if (!trigger) return;
      img.src = trigger.dataset.lightbox;
      img.alt = trigger.dataset.lightboxTitle || "";
      caption.textContent = trigger.dataset.lightboxTitle || "";
      dialog.showModal();
    });
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => { img.removeAttribute("src"); });
  } else {
    // Very old browsers: just open the image
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox]");
      if (trigger) window.open(trigger.dataset.lightbox, "_blank", "noopener");
    });
  }

  /* Prose: responsive tables ------------------------------------------- */
  const prose = $("[data-prose]") || $(".prose");
  if (prose) {
    $$("table", prose).forEach((table) => {
      if (table.parentElement.classList.contains("table-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "table-wrap";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
    $$("img", prose).forEach((im) => { im.loading = "lazy"; im.decoding = "async"; });
  }

  /* Table of contents + scrollspy -------------------------------------- */
  const toc = $("[data-toc]");
  const tocList = $("[data-toc-list]");
  if (toc && tocList && prose) {
    const slug = (s) => s.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
    const headings = $$("h2, h3", prose);
    if (headings.length >= 2) {
      const used = new Set();
      headings.forEach((h) => {
        if (!h.id) {
          let id = slug(h.textContent) || "section", n = 2, base = id;
          while (used.has(id) || document.getElementById(id)) id = `${base}-${n++}`;
          h.id = id;
        }
        used.add(h.id);
        const li = document.createElement("li");
        li.className = `toc-${h.tagName.toLowerCase()}`;
        const a = document.createElement("a");
        a.href = `#${h.id}`;
        a.textContent = h.textContent.trim();
        li.appendChild(a);
        tocList.appendChild(li);
      });
      toc.hidden = false;

      const links = new Map($$("a", tocList).map((a) => [a.hash.slice(1), a]));
      let current = null;
      const setActive = (id) => {
        if (id === current) return;
        current = id;
        links.forEach((a, key) => a.classList.toggle("is-active", key === id));
      };
      const spy = () => {
        const offset = 120;
        let active = headings[0].id;
        for (const h of headings) {
          if (h.getBoundingClientRect().top - offset <= 0) active = h.id; else break;
        }
        if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) active = headings[headings.length - 1].id;
        setActive(active);
      };
      let ticking = false;
      window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { spy(); ticking = false; });
      }, { passive: true });
      spy();
    }
  }

  /* Flag checker -------------------------------------------------------- */
  $$("[data-flag-form]").forEach((form) => {
    const panel = form.closest(".flag-panel");
    const feedback = $("[data-flag-feedback]", panel);
    const input = $("input", form);
    const target = (form.dataset.flagTarget || "").toLowerCase();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      if (!window.crypto || !crypto.subtle) {
        feedback.textContent = "Your browser can't check flags here (needs HTTPS).";
        return;
      }
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
      const hex = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
      const ok = hex === target;
      panel.classList.remove("is-correct", "is-wrong");
      void panel.offsetWidth; // restart shake animation
      panel.classList.add(ok ? "is-correct" : "is-wrong");
      feedback.textContent = ok ? "✓ Correct — nice work, detective." : "✗ Incorrect flag, try again.";
    });
  });

  /* Reveal on scroll ---------------------------------------------------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const targets = $$(".hero > *, .section-head, .about > *, .start-card, .grid > .card, .page-hero > *, .contact > *");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${Math.min(i % 6, 5) * 50}ms`;
      io.observe(el);
    });
  }
})();
