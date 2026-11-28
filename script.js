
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


// ===== LUXURY CUSTOMER CARE =====

(function () {
  const chat = document.getElementById("luxCare");
  const openBtn = document.getElementById("luxCareOpen");
  const closeBtn = document.getElementById("luxCareClose");
  const form = document.getElementById("luxCareForm");
  const input = document.getElementById("luxCareInput");
  const messages = document.getElementById("luxCareMessages");

  if (!chat || !openBtn || !closeBtn ||
      !form || !input || !messages) {
    return;
  }

  // Mo khung chat
  openBtn.addEventListener("click", function () {
    chat.classList.add("open");
    openBtn.setAttribute("aria-expanded", "true");
    input.focus();
  });

  // Thu gon ve icon vuong mien
  closeBtn.addEventListener("click", function () {
    chat.classList.remove("open");
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus();
  });

  function addMessage(text, role) {
    const element = document.createElement("div");
    element.className = "lux-care-message " + role;
    element.textContent = text;

    messages.appendChild(element);
    messages.scrollTop = messages.scrollHeight;
  }

  // Tra loi mau - chua ket noi AI that
  function getReply(text) {
    const q = text.toLowerCase();

    if (q.includes("giá") || q.includes("bao nhiêu")) {
      return "Dạ, Quý khách vui lòng cho biết " +
        "hạng mục và yêu cầu cụ thể để được " +
        "tư vấn chi phí phù hợp ạ.";
    }

    if (q.includes("liên hệ") ||
        q.includes("nhân viên")) {
      return "Dạ, đây là khung chat tự động. " +
        "Quý khách vui lòng sử dụng kênh " +
        "liên hệ chính thức trên website " +
        "để trao đổi trực tiếp với studio ạ.";
    }

    if (q.includes("dịch vụ") ||
        q.includes("tư vấn")) {
      return "Dạ, Quý khách đang quan tâm " +
        "đến thiết kế logo, nhận diện thương hiệu " +
        "hay website ạ?";
    }

    return "Dạ, cảm ơn Quý khách! " +
      "Luxury Customer Care rất hân hạnh " +
      "được hỗ trợ. Quý khách có thể chia sẻ " +
      "thêm nhu cầu của mình ạ.";
  }

 
/* ===== GEMINI AI - LUXURY CUSTOMER CARE ===== */

const GEMINI_WORKER =
  "https://young-smoke-b709.q-viet159000939.workers.dev/chat";

const luxHistory = [];
let luxAiBusy = false;

async function sendMessage(value) {
  const text = String(value || "").trim();

  if (!text || luxAiBusy) return;

  addMessage(text, "user");
  input.value = "";

  luxAiBusy = true;

  // Hien thi trang thai dang tra loi
  const status = document.createElement("div");
  status.className = "lux-care-message bot";
  status.textContent = "Đang soạn câu trả lời...";
  messages.appendChild(status);
  messages.scrollTop = messages.scrollHeight;

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    20000
  );

  try {
    const response = await fetch(GEMINI_WORKER, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text,
        history: luxHistory.slice(-8)
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error("Gemini unavailable");
    }

    const data = await response.json();

    if (!data.reply) {
      throw new Error("Empty AI response");
    }

    status.remove();
    addMessage(data.reply, "bot");

    // Ghi nho noi dung trong phien chat hien tai
    luxHistory.push(
      { role: "user", text: text },
      { role: "model", text: data.reply }
    );xd

    // Chi giu cac tin nhan gan nhat
    if (luxHistory.length > 8) {
      luxHistory.splice(0, luxHistory.length - 8);
    }

  } catch (error) {
    status.remove();

    addMessage(
      "Dạ, hiện tại hệ thống tư vấn tự động " +
      "đang tạm gián đoạn. Quý khách vui lòng " +
      "liên hệ trực tiếp với studio qua thông tin " +
      "liên hệ trên website để được hỗ trợ ạ.",
      "bot"
    );

    console.error("Luxury Gemini:", error);

  } finally {
    clearTimeout(timeout);
    luxAiBusy = false;
  }
}


  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sendMessage(input.value);
  });

  document.querySelectorAll(
    "[data-lux-question]"
  ).forEach(function (button) {
    button.addEventListener("click", function () {
      sendMessage(button.dataset.luxQuestion);
    });
  });
})();
