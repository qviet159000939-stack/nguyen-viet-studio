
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
