/* NGUYEN VIET LUXURY — HIEU UNG THE MEMBER
   Bo cuc xep sat 25 do; mat the 1:2.2; luot 0.85s, dung 0.28s, mo di 0.20s.
   V5: dieu huong truc tiep tung section, khong dung giua hai muc.
   Them file nay bang <script src="nv-member.js?v=5" defer></script>.
*/
(() => {
  function mountMemberEffect() {
    if (!document.getElementById("mainWebsite")) return;
    if (!document.getElementById("nvMemberTransition")) {
      document.body.insertAdjacentHTML("beforeend", `
<!-- ===== NV MEMBER TRANSITION: BAT DAU ===== -->
<div id="nvMemberTransition" hidden aria-hidden="true" inert>
  <div class="nvmt-backdrop"></div>
  <div class="nvmt-wall" id="nvMemberWall"></div>
</div>

<svg class="nvmt-shared-defs" width="0" height="0" aria-hidden="true"><defs><pattern id="nvmt-shared-v6" width="52" height="52" patternUnits="userSpaceOnUse">
          <path d="M26 0 L52 26 L26 52 L0 26 Z" stroke="#bda06d" stroke-width=".7" fill="none"></path>
          <g transform="translate(26 26)" fill="#d7b87d"><path d="M0 -9 C3 -5 5 -3 9 0 C5 3 3 5 0 9 C-3 5 -5 3 -9 0 C-5 -3 -3 -5 0 -9 Z"></path><circle r="2.3" fill="#202021"></circle></g>
          <path d="M0 -4 L1.2 -1.2 L4 0 L1.2 1.2 L0 4 L-1.2 1.2 L-4 0 L-1.2 -1.2 Z" fill="#c4a26d"></path>
        </pattern></defs></svg>
<template id="nvMemberCardTemplate">
    <div class="nvmt-slot"><div class="nvmt-member">
      <svg class="nvmt-motifs" viewBox="0 0 200 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="200" height="440" fill="url(#nvmt-shared-v6)"></rect>
      </svg>
      <div class="nvmt-member-content nvmt-card-top"><span>NV / 2026</span><span>✦</span></div>
      <div class="nvmt-member-content nvmt-card-center"><b class="nvmt-card-logo">NV</b><small>NGUYỄN VIỆT LUXURY</small></div>
      <div class="nvmt-member-content"><div class="nvmt-card-name">THE SIGNATURE</div><div class="nvmt-card-sub">EXCLUSIVE MEMBERSHIP</div></div>
    </div></div>
  </template>
<!-- ===== NV MEMBER TRANSITION: KET THUC ===== -->
`);
    }

/* ===== NV MEMBER TRANSITION: BAT DAU ===== */
(() => {
  "use strict";

  const main = document.getElementById("mainWebsite");
  const overlay = document.getElementById("nvMemberTransition");
  const wall = document.getElementById("nvMemberWall");
  const template = document.getElementById("nvMemberCardTemplate");
  if (!main || !overlay || !wall || !template || overlay.dataset.ready) return;

  const sections = Array.from(main.querySelectorAll("main > section[id]"));
  if (sections.length < 2) return;
  overlay.dataset.ready = "true";

  const DURATION = 850; // Giu nguyen toc do luot V2.
  const END_HOLD = 280; // Dung han tai diem cuoi 0.28 giay.
  const EXIT_FADE = 200; // Sau khi dung, mo dan va bien mat trong 0.20 giay.
  const ANGLE = 25;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSection = -1;
  let lastScrollY = window.scrollY;
  let running = false;
  let animations = [];
  let endTimer = null;
  let sequence = 0;
  let scrollIdleTimer = null;
  let cooldownUntil = 0;
  let touchStartY = null;
  let touchLastY = null;
  let touchWasBlocked = false;
  let lanes = [];
  let pitch = 0;
  let layoutKey = "";
  let destinationSection = -1;

  function headerHeight() {
    const h = main.querySelector(".site-header");
    return h ? Math.ceil(h.getBoundingClientRect().height) : 0;
  }

  function syncViewport() {
    main.style.setProperty("--nvmt-header-height", headerHeight() + "px");
  }

  function sectionY(index) {
    const section = sections[index];
    if (!section) return window.scrollY;
    return Math.max(0, Math.round(
      section.getBoundingClientRect().top + window.scrollY - headerHeight()
    ));
  }

  // Can chinh vao DUNG dau section ngay duoi header, khong cong them offset.
  function snapToSection(index) {
    const section = sections[index];
    if (!section || !websiteReady()) return;
    syncViewport();
    const desiredTop = sectionY(index);
    const html = document.documentElement;
    const oldBehavior = html.style.scrollBehavior;
    // Web goc dat html { scroll-behavior: smooth }. Tat tam de snap ngay.
    html.style.scrollBehavior = "auto";
    window.scrollTo({ top: desiredTop, behavior: "instant" });
    html.style.scrollBehavior = oldBehavior;
    activeSection = index;
    lastScrollY = window.scrollY;
  }

  // Section cuoi nho hon viewport (contact min-height: 70vh) can du
  // chieu cao de cuon den DAU muc, ke ca khi footer nam sau contact.
  function ensureFinalSectionFits() {
    if (main.hidden) return; // Khong do layout khi man hinh gioi thieu chua dong.
    const last = sections[sections.length - 1];
    if (!last) return;
    const header = main.querySelector(".site-header");
    const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    const minHeight = Math.max(0, window.innerHeight - headerHeight);
    last.style.minHeight = ""; // Doc lai min-height CSS goc khi doi kich thuoc.
    if (last.scrollHeight < minHeight) {
      last.style.minHeight = minHeight + "px";
    }
  }

  const clamp = (value) => Math.min(1, Math.max(0, value));
  const smooth = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  function websiteReady() {
    return !document.hidden && !main.hidden &&
      main.getClientRects().length > 0 &&
      !document.body.classList.contains("intro-open") &&
      !document.getElementById("royalLoader");
  }

  function findSection() {
    const viewportHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    if (window.scrollY + viewportHeight >= documentHeight - 3) {
      return sections.length - 1;
    }

    // Chi doi muc khi dau muc moi qua khoang 40% chieu cao man hinh.
    const marker = viewportHeight * 0.4;
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) index = i;
    });
    return index;
  }

  function baseline() {
    activeSection = websiteReady() ? findSection() : -1;
    lastScrollY = window.scrollY;
  }

  function makeCard(column, row) {
    const card = template.content.firstElementChild.cloneNode(true);

    const royal = (column + row) % 2 === 0;
    card.querySelector(".nvmt-card-logo").textContent = royal ? "♛" : "NV";
    card.querySelector(".nvmt-card-name").textContent =
      royal ? "ROYAL MEMBER" : "THE SIGNATURE";
    return card;
  }

  function buildWall() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const key = width + "x" + height;
    if (key === layoutKey) return;
    layoutKey = key;

    // Scale dong deu mat the 200 x 440: khong lam be ngang / ep chieu cao.
    const cardWidth = Math.max(90, Math.min(320, width * 0.165));
    const cardHeight = cardWidth * 2.2;
    const gap = Math.max(6, Math.min(20, width * 0.0104));
    const angle = ANGLE * Math.PI / 180;
    const localWidth = width * Math.cos(angle) + height * Math.sin(angle);
    const localHeight = height * Math.cos(angle) + width * Math.sin(angle);
    pitch = cardHeight + gap;

    const columnCount = Math.ceil((localWidth + gap) / (cardWidth + gap)) + 1;
    const rowCount = Math.ceil(localHeight / pitch) + 4;
    const laneHeight = rowCount * cardHeight + (rowCount - 1) * gap;
    wall.style.setProperty("--nvmt-width", cardWidth + "px");
    wall.style.setProperty("--nvmt-height", cardHeight + "px");
    wall.style.setProperty("--nvmt-gap", gap + "px");
    wall.style.setProperty("--nvmt-scale", String(cardWidth / 200));
    wall.style.setProperty("--nvmt-angle", ANGLE + "deg");
    wall.style.width = (columnCount * cardWidth + (columnCount - 1) * gap) + "px";
    wall.style.height = localHeight + "px";
    wall.replaceChildren();
    lanes = [];

    for (let c = 0; c < columnCount; c++) {
      const lane = document.createElement("div");
      lane.className = "nvmt-lane";
      for (let r = 0; r < rowCount; r++) lane.appendChild(makeCard(c, r));
      wall.appendChild(lane);
      lanes.push({
        element: lane,
        base: (localHeight - laneHeight) / 2 + (c % 2 ? 0.22 : -0.22) * pitch,
        sign: c % 2 ? -1 : 1
      });
    }
  }

  function finish() {
    sequence++; // Chan callback cua lan chay truoc sau khi huy.
    if (endTimer !== null) {
      clearTimeout(endTimer);
      endTimer = null;
    }
    for (const animation of animations) animation.cancel();
    animations = [];
    overlay.hidden = true;
    overlay.style.opacity = "0";
    // Sap xep lai chinh xac truoc khi mo khoa scroll / touch.
    if (destinationSection >= 0) snapToSection(destinationSection);
    destinationSection = -1;
    running = false;
    cooldownUntil = performance.now() + 400;
    baseline();
  }

  function play(direction, nextSectionIndex) {
    if (running || reducedMotion.matches || !websiteReady()) return;
    // Neu chua cap nhat CSS thi khong do the xuong cuoi trang.
    if (window.getComputedStyle(overlay).position !== "fixed") return;
    // Khach dang mo hop chat thi uu tien noi dung hoi thoai.
    if (document.getElementById("luxCare")?.classList.contains("open")) return;

    running = true;
    destinationSection = nextSectionIndex;
    overlay.style.opacity = "0";
    overlay.hidden = false;
    try {
      buildWall();
    } catch (error) {
      finish();
      console.error("NV member transition:", error);
      return;
    }

    // Compositor animation: luot 0.85s -> dung tai cuoi 0.28s -> mo di 0.20s.
    // Tuyet doi khong lam mo di trong luc the dang luot.
    const run = ++sequence;
    const distance = pitch * 0.52;
    const travelEase = "cubic-bezier(0.45, 0, 0.55, 1)";
    const laneMotions = lanes.map((lane) => {
      const startY = lane.base - lane.sign * direction * distance;
      const endY = lane.base + lane.sign * direction * distance;
      return lane.element.animate([
        { transform: `translate3d(0, ${startY}px, 0)` },
        { transform: `translate3d(0, ${endY}px, 0)` }
      ], {
        duration: DURATION,
        easing: travelEase,
        fill: "both" // Giu the dung yen tai vi tri cuoi.
      });
    });
    animations.push(...laneMotions);

    // Chi fade in nhanh luc bat dau; khong fade out truoc khi luot xong.
    const fadeIn = overlay.animate([
      { opacity: 0 }, { opacity: 1 }
    ], { duration: 105, easing: "ease-out", fill: "both" });
    animations.push(fadeIn);
    fadeIn.onfinish = () => {
      if (run !== sequence) return;
      overlay.style.opacity = "1";
      fadeIn.cancel();
    };

    Promise.all(laneMotions.map((a) => a.finished)).then(() => {
      if (run !== sequence) return;
      // Trang duoc can dung DAU section DUOI lop the, truoc khi lop the tan.
      snapToSection(destinationSection);
      // Tat ca cot dung nguyen; giu khung hinh cuoi de nguoi xem nhan ra.
      endTimer = window.setTimeout(() => {
        endTimer = null;
        if (run !== sequence) return;
        const fadeOut = overlay.animate([
          { opacity: 1 }, { opacity: 0 }
        ], {
          duration: EXIT_FADE,
          easing: "ease-in-out",
          fill: "both"
        });
        animations.push(fadeOut);
        fadeOut.onfinish = () => {
          if (run === sequence) finish();
        };
      }, END_HOLD);
    }).catch(() => {
      // Khi resize, doi tab hoac mo chat, finish() huy animation.
    });
  }

  // Dieu huong theo section: voi section ngan, chan wheel truoc khi
  // browser scroll. Voi section dai, cho phep doc noi dung ben trong.
  function hasChatOpen() {
    return Boolean(document.getElementById("luxCare")?.classList.contains("open"));
  }

  function atSectionEdge(direction) {
    const section = sections[activeSection];
    if (!section) return true;
    const view = Math.max(1, window.innerHeight - headerHeight());
    const height = section.getBoundingClientRect().height;
    if (height <= view + 45) return true;
    const start = sectionY(activeSection);
    if (direction < 0) return window.scrollY <= start + 12;
    const sectionEnd = section.getBoundingClientRect().bottom + window.scrollY;
    return window.scrollY >= sectionEnd - window.innerHeight - 12;
  }

  function goTo(index) {
    if (!websiteReady() || running || hasChatOpen()) return false;
    if (index < 0 || index >= sections.length) return false;
    if (activeSection < 0) baseline();
    const from = activeSection < 0 ? 0 : activeSection;
    if (index === from) {
      snapToSection(index);
      return true;
    }
    if (reducedMotion.matches) {
      snapToSection(index);
      return true;
    }
    play(Math.sign(index - from), index);
    return true;
  }

  // Nut demo hoac menu co the chuyen thang den section, khong can
  // cuon qua 20% viewport nhu V4 (nguyen nhan gay trang lung chung).
  window.NVMemberTransition = {
    goTo,
    next: () => goTo(Math.min(sections.length - 1, activeSection + 1)),
    previous: () => goTo(Math.max(0, activeSection - 1)),
    getCurrent: () => activeSection
  };

  window.addEventListener("wheel", (event) => {
    if (!websiteReady() || hasChatOpen()) return;
    if (running || performance.now() < cooldownUntil) {
      event.preventDefault();
      return;
    }
    if (Math.abs(event.deltaY) < 4 || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const dir = Math.sign(event.deltaY);
    if (activeSection < 0) baseline();
    const index = activeSection + dir;
    if (index < 0 || index >= sections.length) return;
    if (!atSectionEdge(dir)) return; // Doc section dai binh thuong.
    event.preventDefault();
    goTo(index);
  }, { capture: true, passive: false });

  window.addEventListener("touchstart", (event) => {
    if (!websiteReady() || hasChatOpen() || event.touches.length !== 1) {
      touchStartY = null;
      return;
    }
    touchStartY = event.touches[0].clientY;
    touchLastY = touchStartY;
    touchWasBlocked = false;
  }, { capture: true, passive: true });

  window.addEventListener("touchmove", (event) => {
    if (!websiteReady() || hasChatOpen() || touchStartY === null || !event.touches.length) return;
    touchLastY = event.touches[0].clientY;
    const delta = touchStartY - touchLastY;
    const dir = Math.sign(delta);
    if (running || performance.now() < cooldownUntil ||
        (dir !== 0 && activeSection + dir >= 0 &&
         activeSection + dir < sections.length && atSectionEdge(dir))) {
      event.preventDefault();
      touchWasBlocked = true;
    }
  }, { capture: true, passive: false });

  window.addEventListener("touchend", () => {
    if (touchStartY === null) return;
    const delta = touchStartY - touchLastY;
    if (touchWasBlocked && Math.abs(delta) > 42 && !running &&
        performance.now() >= cooldownUntil) {
      goTo(activeSection + Math.sign(delta));
    }
    touchStartY = null;
    touchLastY = null;
    touchWasBlocked = false;
  }, { capture: true, passive: true });

  window.addEventListener("touchcancel", () => { touchStartY = null; }, { capture: true });

  window.addEventListener("keydown", (event) => {
    if (!websiteReady() || hasChatOpen()) return;
    const tag = event.target?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable) return;
    const dir = (["ArrowDown", "PageDown", " "].includes(event.key)) ? 1 :
      (["ArrowUp", "PageUp"].includes(event.key) ? -1 : 0);
    if (!dir) return;
    if (running || performance.now() < cooldownUntil) {
      event.preventDefault();
      return;
    }
    if (activeSection + dir >= 0 && activeSection + dir < sections.length && atSectionEdge(dir)) {
      event.preventDefault();
      goTo(activeSection + dir);
    }
  }, { capture: true });

  main.addEventListener("click", (event) => {
    const a = event.target.closest?.('a[href^="#"]');
    if (!a || !websiteReady()) return;
    const id = a.getAttribute("href").slice(1);
    const index = sections.findIndex((s) => s.id === id);
    if (index === -1) return;
    event.preventDefault();
    if (goTo(index)) history.replaceState(null, "", "#" + id);
  });

  // Kéo thanh cuộn hay scroll bên ngoài: chỉ nhận biết khi dừng; sau đó
  // điều hướng trực tiếp về đầu mục, thay vì giữ trang nửa chừng.
  window.addEventListener("scroll", () => {
    if (running || !websiteReady()) return;
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(() => {
      if (running || !websiteReady() || performance.now() < cooldownUntil) return;
      const seen = findSection();
      if (activeSection < 0) { activeSection = seen; return; }
      if (seen !== activeSection) goTo(Math.max(0, Math.min(sections.length - 1,
        activeSection + Math.sign(seen - activeSection))));
    }, 140);
  }, { passive: true });

  window.addEventListener("resize", () => {
    layoutKey = "";
    syncViewport();
    ensureFinalSectionFits();
    if (running) finish();
  }, { passive: true });
  window.addEventListener("pageshow", finish);
  window.addEventListener("load", baseline, { once: true });
  document.addEventListener("visibilitychange", finish);
  reducedMotion.addEventListener("change", finish);

  // Theo doi nut vao website va loading; khong tu chay hieu ung khi F5.
  const observer = new MutationObserver(() => {
    if (running && !websiteReady()) finish();
    else {
      if (websiteReady()) { syncViewport(); ensureFinalSectionFits(); }
      if (!running) baseline();
    }
  });
  observer.observe(main, { attributes: true, attributeFilter: ["hidden"] });
  observer.observe(document.body, {
    attributes: true, attributeFilter: ["class"], childList: true
  });

  const chat = document.getElementById("luxCare");
  if (chat) {
    new MutationObserver(() => {
      if (chat.classList.contains("open")) finish();
    }).observe(chat, { attributes: true, attributeFilter: ["class"] });
  }
  syncViewport();
  ensureFinalSectionFits();
  try {
    buildWall();
  } catch (error) {
    console.error("NV member preload:", error);
  }
  baseline();
})();
/* ===== NV MEMBER TRANSITION: KET THUC ===== */

  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountMemberEffect, { once: true });
  } else {
    mountMemberEffect();
  }
})();
