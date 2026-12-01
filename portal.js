/* =========================================================
   portal.js — Thông tin liên hệ doanh nghiệp (chỉ để sinh viên xem)
   trong cửa sổ "Chi tiết & đánh giá".
   Muốn đổi liên hệ của tin nào, sửa trong SAMPLE_CONTACTS bên dưới.
   ========================================================= */

const SAFE_EMAIL = /^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/;

const companyInitials = (name) =>
  String(name || "DN")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/* Liên hệ minh họa cho các tin mẫu (dữ liệu demo, không phải liên hệ thật) */
const SAMPLE_CONTACTS = {
  j1: { contactName: "Chị Thu Hà – Phụ huynh", phone: "0900 000 101", email: "giasu.binhchanh@shiftcode.demo", address: "KDC Trung Sơn, Bình Chánh (hoặc học online)", hours: "18h–21h, T2–T6" },
  j2: { contactName: "Anh Quốc Huy – Quản lý vận hành", phone: "0900 000 102", email: "tuyendung@localbrandq5.demo", address: "Đường Trần Hưng Đạo, Quận 5", hours: "9h–17h, T2–T7" },
  j3: { contactName: "Chị Mai – Quản lý quán", phone: "0900 000 103", email: "caphe.nvl@shiftcode.demo", address: "Đường Nguyễn Văn Linh, Bình Chánh", hours: "8h–20h, mỗi ngày" },
  j4: { contactName: "Anh Đức – Trưởng nhóm nội dung", phone: "0900 000 104", email: "hello@edulab.demo", address: "Làm việc online", hours: "9h–18h, T2–T6" },
  j5: { contactName: "Chị Ngọc – Trưởng cửa hàng", phone: "0900 000 105", email: "hr@retailhubq5.demo", address: "Đường An Dương Vương, Quận 5", hours: "8h–17h, T2–T6" },
  j6: { contactName: "Anh Khoa – Product Lead", phone: "0900 000 106", email: "jobs@digitalproduct.demo", address: "Làm việc online", hours: "10h–19h, T2–T6" },
  j7: { contactName: "Chị Vy – Điều phối sự kiện", phone: "0900 000 107", email: "event@spacebinhchanh.demo", address: "Khu Nguyễn Văn Linh, Bình Chánh", hours: "9h–18h, T2–CN" },
  j8: { contactName: "Thầy Nam – Điều phối lớp học", phone: "0900 000 108", email: "lophoc@ttcongdongq5.demo", address: "Đường Nguyễn Trãi, Quận 5", hours: "14h–20h, T2–T7" }
};

// Lấy liên hệ của một tin (hoặc null nếu chưa có)
function getJobContact(job) {
  if (!job) return null;
  const c = SAMPLE_CONTACTS[job.id];
  return c ? { company: job.company, ...c } : null;
}

function companyCardHtml(info) {
  if (!info || !info.company) return "";
  const row = (icon, label, value) =>
    value ? `<li><span class="cc-ico">${icon}</span><span><small>${label}</small>${escapeHtml(value)}</span></li>` : "";
  return `
    <div class="company-card">
      <div class="company-card-head">
        <span class="company-logo">${escapeHtml(companyInitials(info.company))}</span>
        <div><strong>${escapeHtml(info.company)}</strong></div>
      </div>
      <ul class="company-contacts">
        ${row("👤", "Người liên hệ", info.contactName)}
        ${row("📞", "Điện thoại", info.phone)}
        ${row("💬", "Zalo", info.zalo)}
        ${row("✉", "Email", info.email)}
        ${row("🌐", "Website / Fanpage", info.website)}
        ${row("📍", "Địa chỉ", info.address)}
        ${row("🕘", "Giờ nhận liên hệ", info.hours)}
      </ul>
    </div>`;
}

function contactActionsHtml(info, jobTitle) {
  const digits = (v) => String(v || "").replace(/[^\d]/g, "");
  const btns = [];
  const phone = digits(info.phone);
  if (phone) btns.push(`<a class="contact-btn" href="tel:${phone}">📞 Gọi điện</a>`);
  let zalo = digits(info.zalo || info.phone);
  if (zalo.startsWith("84")) zalo = "0" + zalo.slice(2);
  if (zalo) btns.push(`<a class="contact-btn" href="https://zalo.me/${zalo}" target="_blank" rel="noopener">💬 Nhắn Zalo</a>`);
  if (info.email && SAFE_EMAIL.test(info.email)) {
    const subject = encodeURIComponent(`Hỏi về công việc: ${jobTitle || ""}`);
    btns.push(`<a class="contact-btn" href="mailto:${escapeHtml(info.email)}?subject=${subject}">✉ Gửi email</a>`);
  }
  if (info.website) {
    const url = /^https?:\/\//i.test(info.website) ? info.website : "https://" + info.website;
    btns.push(`<a class="contact-btn" href="${escapeHtml(url)}" target="_blank" rel="noopener">🌐 Fanpage / Web</a>`);
  }
  return btns.length ? `<div class="contact-actions">${btns.join("")}</div>` : "";
}

function contactSectionHtml(job) {
  const info = getJobContact(job);
  const body = info
    ? `${companyCardHtml(info)}${contactActionsHtml(info, job.title)}`
    : `<div class="contact-empty"><p class="hint">Doanh nghiệp chưa cập nhật thông tin liên hệ.</p></div>`;
  return `
    <section class="contact-section" id="contact-section">
      <div class="contact-section-head">
        <strong class="modal-section-title">📇 Liên hệ doanh nghiệp</strong>
        <span class="hint proto-inline">Liên hệ minh họa cho bản demo</span>
      </div>
      <div id="contact-view">${body}</div>
    </section>`;
}
