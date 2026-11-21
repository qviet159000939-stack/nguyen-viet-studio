
// ===================================
// NGUYỄN VIỆT STUDIO - ROYAL IMPERIAL
// ===================================

// 1. LẤY CÁC THÀNH PHẦN
const intro = document.getElementById("intro");
const enterBtn = document.getElementById("enterBtn");
const mainWebsite = document.getElementById("mainWebsite");

// 2. CHỈ VÀO WEB KHI BẤM NÚT
function enterWebsite() {
  if (!intro || !mainWebsite) return;

  // Hiện website chính phía sau intro
  mainWebsite.hidden = false;

  // Cho quảng cáo mờ dần
  intro.classList.add("hide");

  // Chờ hiệu ứng kết thúc
  window.setTimeout(function() {
    intro.remove();

    // Mở lại chức năng cuộn trang
    document.body.classList.remove("intro-open");

    // Đưa trang về vị trí đầu tiên
    window.scrollTo(0, 0);
  }, 1000);
}

// 3. GẮN SỰ KIỆN CHO NÚT
if (enterBtn) {
  enterBtn.addEventListener("click", function() {
    enterBtn.disabled = true;
    enterWebsite();
  });
}

// 4. HIỆU ỨNG KHI CUỘN TRANG
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08
    }
  );

  revealItems.forEach(function(item) {
    observer.observe(item);
  });
} else {
  revealItems.forEach(function(item) {
    item.classList.add("active");
  });
}

// 5. NÚT YÊU CẦU HỢP TÁC
const contactBtn = document.getElementById("contactBtn");
const contactMessage = document.getElementById("contactMessage");

if (contactBtn && contactMessage) {
  contactBtn.addEventListener("click", function() {
    contactMessage.textContent =
      "Khu vực liên hệ đang được hoàn thiện. " +
      "Thông tin liên hệ chính thức sẽ được cập nhật tại đây.";
  });
}


/* ===== ROYAL IMPERIAL V13 - SAO BANG ===== */

(function () {
  const loader = document.getElementById("royalLoader");
  const main = document.getElementById("v13TrailMain");
  const core = document.getElementById("v13TrailCore");
  const glow = document.getElementById("v13TrailGlow");
  const head = document.getElementById("v13MeteorHead");

  if (!loader || !main || !core || !glow || !head) {
    return;
  }

  // Vi tri va kich thuoc duong bay elip an
  const centerX = 400;
  const centerY = 459;
  const radiusX = 257;
  const radiusY = 24;

  let angle = 0.7;
  let lastTime = 0;
  let frameId = null;
  let finished = false;

  const startTime = performance.now();

  // Tinh vi tri tren duong bay
  function point(t) {
    return [
      centerX + radiusX * Math.cos(t),
      centerY + radiusY * Math.sin(t)
    ];
  }

  // Ve duoi sao bang: dau to, duoi thon
  function createTrail(currentAngle, span, maxWidth) {
    const upper = [];
    const lower = [];
    const steps = 105;

    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const t = currentAngle - span + span * progress;

      const [x, y] = point(t);

      const dx = -radiusX * Math.sin(t);
      const dy = radiusY * Math.cos(t);
      const magnitude = Math.hypot(dx, dy) || 1;

      const nx = -dy / magnitude;
      const ny = dx / magnitude;

      const width =
        maxWidth * Math.pow(progress, 1.12) + 0.08;

      upper.push([
        x + nx * width / 2,
        y + ny * width / 2
      ]);

      lower.push([
        x - nx * width / 2,
        y - ny * width / 2
      ]);
    }

    const first = upper.map(p => p.join(",")).join(" L");

    const second = lower
      .reverse()
      .map(p => p.join(","))
      .join(" L");

    return "M" + first + " L" + second + " Z";
  }

  // Cap nhat sao bang
  function drawMeteor() {
    // Quang sang mem bao quanh
    glow.setAttribute(
      "d",
      createTrail(angle, 3.2, 15)
    );

    // Than sao bang vang
    main.setAttribute(
      "d",
      createTrail(angle, 3.2, 7.8)
    );

    // Loi sang ben trong
    core.setAttribute(
      "d",
      createTrail(angle, 2.15, 2.5)
    );

    // Ngoi sao 4 canh o dau
    const [x, y] = point(angle);

    head.setAttribute(
      "transform",
      `translate(${x} ${y})`
    );
  }

  // Chay hieu ung lien tuc
  function animate(time) {
    if (finished) return;

    if (lastTime) {
      const delta = Math.min(time - lastTime, 50);
      angle += delta * 0.002;
    }

    lastTime = time;

    drawMeteor();
    frameId = requestAnimationFrame(animate);
  }

  drawMeteor();
  frameId = requestAnimationFrame(animate);

  // An loading sau khi website tai xong
  function finishLoading() {
    const elapsed = performance.now() - startTime;

    // Hien thi loading toi thieu 0.5 giay
    const remaining = Math.max(0, 500 - elapsed);

    setTimeout(function () {
      loader.classList.add("loader-hide");

      setTimeout(function () {
        finished = true;

        if (frameId !== null) {
          cancelAnimationFrame(frameId);
        }

        loader.remove();
      }, 180);

    }, remaining);
  }

  if (document.readyState === "complete") {
    finishLoading();
  } else {
    window.addEventListener(
      "load",
      finishLoading,
      { once: true }
    );
  }
})();

