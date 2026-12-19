const STORAGE_KEY = "shift_code_state_v1";
const ADMIN_JOBS_KEY = "shift_code_custom_jobs_v1";
const DAY_ORDER = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const DAY_NAMES = {
  T2: "Thứ 2", T3: "Thứ 3", T4: "Thứ 4", T5: "Thứ 5", T6: "Thứ 6", T7: "Thứ 7", CN: "Chủ nhật"
};
const DAY_WINDOW_START = 7 * 60;
const DAY_WINDOW_END = 22 * 60;
const MIN_SLOT_MINUTES = 60;

const DEFAULT_SCHEDULE = [
  { id: "s1", day: "T2", start: "07:30", end: "11:00", type: "Lịch học" },
  { id: "s2", day: "T4", start: "13:30", end: "17:00", type: "Lịch học" },
  { id: "s3", day: "T6", start: "07:30", end: "10:00", type: "Lịch thi" }
];

const INITIAL_REVIEWS = {
  j1: [{ id: "r1", author: "Minh Anh · K51", trust: 5, flexibility: 5, comment: "Phụ huynh trao đổi rõ ràng, báo trước nếu học sinh bận lịch trường.", createdAt: "2 ngày trước" }],
  j2: [{ id: "r2", author: "Gia Huy · K52", trust: 4, flexibility: 4, comment: "Quản lý cho đổi ca nếu có lịch thi đột xuất, trả lương đúng hẹn.", createdAt: "4 ngày trước" }],
  j3: [{ id: "r3", author: "Quốc Bảo · K52", trust: 4, flexibility: 2, comment: "Gần khu trọ nhưng ca chiều cuối tuần khá đông, xin nghỉ gấp hơi khó.", createdAt: "1 tuần trước" }],
  j4: [{ id: "r4", author: "Phương Thảo · K50", trust: 3, flexibility: 5, comment: "Rảnh giờ nào làm giờ đó, nhưng cần chốt brief sớm để tránh sửa nhiều lần.", createdAt: "5 ngày trước" }],
  j5: [{ id: "r5", author: "Thanh Ngân · K51", trust: 5, flexibility: 4, comment: "Gần khu vực campus trung tâm, hỗ trợ lịch kiểm tra giữa kỳ tốt.", createdAt: "3 ngày trước" }],
  j6: [{ id: "r6", author: "Đức Minh · K52", trust: 4, flexibility: 5, comment: "Linh hoạt giờ làm theo tuần, phù hợp làm thêm buổi sáng cuối tuần.", createdAt: "6 ngày trước" }],
  j7: [{ id: "r7", author: "Khánh Vy · K51", trust: 4, flexibility: 3, comment: "Ca chiều cuối tuần ở Bình Chánh khá đông, cần báo sớm nếu có lịch bù.", createdAt: "1 tuần trước" }],
  j8: [{ id: "r8", author: "Tuấn Kiệt · K52", trust: 5, flexibility: 4, comment: "Lớp nhỏ, lịch học đều, dễ sắp xếp xe buýt và chuẩn bị bài trước.", createdAt: "2 ngày trước" }]
};

const JOBS = [
  { id: "j1", title: "Gia sư Toán / Anh cấp 2 (Kèm 1-1)", company: "Học tập Bình Chánh / Online", area: "binh-chanh", areaLabel: "Bình Chánh · Tuyến xe buýt gần", majorTrack: "tutoring", majorLabel: "Gia sư / Giáo dục", day: "T3", start: "18:00", end: "20:00", hoursPerWeek: 4, wage: 140000, commuteMin: 15, busFriendly: true, majorMatch: 75, baseTrust: 4.6, baseFlexibility: 4.5, flexibility: 90, verified: true, verificationNote: "Đã xác thực thông tin phụ huynh & học phí cố định", studentReview: "“Lịch cố định 2 buổi/tuần, không bị trễ giờ và đỡ áp lực hơn làm ca quán.”", backupPool: [{ name: "Minh Anh (K51 - Kinh tế)", freeNote: "Rảnh T3 tối, có kinh nghiệm gia sư" }, { name: "Hoàng Nam (K50 - Sư phạm/Toán)", freeNote: "Rảnh T3, T5 sau 17h30" }] },
  { id: "j2", title: "Hỗ trợ vận hành & xử lý đơn hàng Part-time", company: "Local Brand Quận 5", area: "quan-5", areaLabel: "Quận 5 · Tiện xe buýt / xe máy", majorTrack: "business", majorLabel: "Kinh doanh / Quản trị / TMĐT", day: "T5", start: "14:00", end: "18:00", hoursPerWeek: 8, wage: 32000, commuteMin: 25, busFriendly: true, majorMatch: 88, baseTrust: 4.3, baseFlexibility: 4.1, flexibility: 80, verified: true, verificationNote: "Đã kiểm duyệt địa chỉ, lương/giờ và quy trình bàn giao ca", studentReview: "“Cho xin giảm ca khi vào mùa thi, có danh sách người bắt ca dự phòng.”", backupPool: [{ name: "Gia Huy (K52 - QTKD)", freeNote: "Rảnh chiều T5, đã từng làm part-time" }, { name: "Ngọc Lan (K51 - TMĐT)", freeNote: "Rảnh T5 sau 13h00" }] },
  { id: "j3", title: "Nhân viên Pha chế & Thu ngân ca chiều", company: "Tiệm cà phê Nguyễn Văn Linh", area: "binh-chanh", areaLabel: "Bình Chánh · Gần Nguyễn Văn Linh", majorTrack: "service", majorLabel: "Vận hành / F&B", day: "T4", start: "15:00", end: "20:00", hoursPerWeek: 10, wage: 28000, commuteMin: 10, busFriendly: true, majorMatch: 45, baseTrust: 4.0, baseFlexibility: 2.8, flexibility: 55, verified: true, verificationNote: "Công khai bảng lương ca & phụ cấp gửi xe", studentReview: "“Gần khu trọ/ký túc xá, nhưng nếu trường xếp học bù chiều T4 sẽ bị cấn.”", backupPool: [{ name: "Quốc Bảo (K52 - Logistics)", freeNote: "Rảnh chiều T4, đã thạo pha chế" }] },
  { id: "j4", title: "Cộng tác viên Thiết kế slide & nội dung học liệu", company: "EduLab Studio", area: "online", areaLabel: "Online / Làm việc từ xa", majorTrack: "design", majorLabel: "Thiết kế / Sáng tạo / Nội dung", day: "T7", start: "09:00", end: "12:00", hoursPerWeek: 6, wage: 55000, commuteMin: 0, busFriendly: true, majorMatch: 92, baseTrust: 3.4, baseFlexibility: 4.7, flexibility: 95, verified: false, verificationNote: "Đang chờ xác minh hợp đồng thanh toán theo milestone", studentReview: "“Làm từ xa, đúng chuyên ngành sáng tạo/số hóa, nhưng cần thỏa thuận rõ deadline.”", backupPool: [{ name: "Phương Thảo (K50 - Arttech)", freeNote: "Rảnh sáng T7, làm quen Figma/Canva" }] },
  { id: "j5", title: "Trợ lý phân tích dữ liệu bán hàng & báo cáo ca", company: "Retail Hub Quận 5", area: "quan-5", areaLabel: "Quận 5 · Tiện xe buýt / xe máy", majorTrack: "business", majorLabel: "Kinh doanh / Quản trị / TMĐT", day: "T3", start: "08:00", end: "12:00", hoursPerWeek: 8, wage: 45000, commuteMin: 20, busFriendly: true, majorMatch: 90, baseTrust: 4.5, baseFlexibility: 4.2, flexibility: 84, verified: true, verificationNote: "Đã xác thực thông tin doanh nghiệp & hợp đồng part-time rõ ràng", studentReview: "“Ca sáng thứ 3 trống lịch, rèn kỹ năng làm báo cáo và số liệu thực tế.”", backupPool: [{ name: "Thanh Ngân (K51 - Phân tích kinh doanh)", freeNote: "Rảnh sáng T3, thành thạo Excel/SQL" }] },
  { id: "j6", title: "Cộng tác viên Dựng banner & UI/UX prototype mini", company: "Digital Product Team (Remote)", area: "online", areaLabel: "Online / Làm việc từ xa", majorTrack: "design", majorLabel: "Thiết kế / Sáng tạo / Nội dung", day: "CN", start: "14:00", end: "18:00", hoursPerWeek: 6, wage: 65000, commuteMin: 0, busFriendly: true, majorMatch: 95, baseTrust: 4.2, baseFlexibility: 4.8, flexibility: 92, verified: true, verificationNote: "Đã xác thực cổng thanh toán & quy trình nghiệm thu theo sprint", studentReview: "“Làm từ xa chủ nhật, không tốn thời gian đi lại và sát tư duy thiết kế giao diện.”", backupPool: [{ name: "Đức Minh (K52 - Thiết kế số)", freeNote: "Rảnh chiều CN, quen làm Figma" }] },
  { id: "j7", title: "Nhân viên Điều phối quầy & phục vụ sự kiện cuối tuần", company: "Space & Event Bình Chánh", area: "binh-chanh", areaLabel: "Bình Chánh · Gần Nguyễn Văn Linh", majorTrack: "service", majorLabel: "Vận hành / F&B", day: "T7", start: "13:30", end: "18:30", hoursPerWeek: 10, wage: 35000, commuteMin: 12, busFriendly: true, majorMatch: 55, baseTrust: 4.1, baseFlexibility: 3.3, flexibility: 65, verified: false, verificationNote: "Đang rà soát lịch sự kiện theo từng tuần", studentReview: "“Gần khu vực Bình Chánh, thu nhập ổn nhưng lịch sự kiện cuối tuần dễ thay đổi.”", backupPool: [{ name: "Khánh Vy (K51 - Quản trị dịch vụ)", freeNote: "Rảnh chiều T7, có kinh nghiệm điều phối" }] },
  { id: "j8", title: "Gia sư Tiếng Anh giao tiếp & luyện thi căn bản", company: "Trung tâm cộng đồng Quận 5", area: "quan-5", areaLabel: "Quận 5 · Tiện xe buýt / xe máy", majorTrack: "tutoring", majorLabel: "Gia sư / Giáo dục", day: "T5", start: "18:30", end: "20:30", hoursPerWeek: 4, wage: 120000, commuteMin: 22, busFriendly: true, majorMatch: 82, baseTrust: 4.7, baseFlexibility: 4.3, flexibility: 86, verified: true, verificationNote: "Đã xác thực giáo trình & lịch học cố định hàng tuần", studentReview: "“Ca tối rõ khung giờ, mức thù lao tốt và ít áp lực hơn đứng ca bán lẻ.”", backupPool: [{ name: "Tuấn Kiệt (K52 - Ngôn ngữ/Kinh tế)", freeNote: "Rảnh tối T5, hỗ trợ dạy thay khi bận" }] }
];

(function loadAdminJobs() {
  try {
    const raw = localStorage.getItem(ADMIN_JOBS_KEY);
    if (!raw) return;
    const customJobs = JSON.parse(raw);
    if (!Array.isArray(customJobs)) return;
    customJobs.forEach((cj) => {
      if (cj?.id && !JOBS.some((j) => j.id === cj.id)) JOBS.push(cj);
    });
  } catch {}
})();

function cloneInitialReviews() {
  return Object.fromEntries(Object.entries(INITIAL_REVIEWS).map(([k, v]) => [k, v.map((i) => ({ ...i }))]));
}

function createInitialState() {
  const fallback = {
    schedule: [...DEFAULT_SCHEDULE],
    weights: { income: 70, exam: 85, commute: 80, major: 60 },
    bufferMin: 30, maxHours: 12, filter: "all", areaFilter: "all", majorFilter: "all",
    minTrust: 0, minFlexibility: 0, viewMode: "jobs", selectedSlotKey: null, reviews: cloneInitialReviews()
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback, ...parsed,
      schedule: Array.isArray(parsed.schedule) && parsed.schedule.length ? parsed.schedule : fallback.schedule,
      weights: { ...fallback.weights, ...(parsed.weights || {}) },
      reviews: { ...fallback.reviews, ...(parsed.reviews || {}) }
    };
  } catch { return fallback; }
}

const state = createInitialState();
let activeModalJobId = null;
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const toHHMM = (mins) => `${String(Math.floor(Math.max(0, Math.min(1440, Math.round(mins))) / 60)).padStart(2, "0")}:${String(Math.max(0, Math.min(1440, Math.round(mins))) % 60).padStart(2, "0")}`;
const formatDuration = (mins) => { const h = mins / 60; return Number.isInteger(h) ? `${h}h` : `${h.toFixed(1)}h`; };
const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const formatVND = (n) => new Intl.NumberFormat("vi-VN").format(n) + "đ/h";

const normalizeTime = (raw) => {
  if (typeof raw !== "string") return null;
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]), m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const normalizeDay = (raw) => {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const map = {
    T2: "T2", THU2: "T2", THỨ2: "T2", MON: "T2", M2: "T2", "2": "T2",
    T3: "T3", THU3: "T3", THỨ3: "T3", TUE: "T3", "3": "T3",
    T4: "T4", THU4: "T4", THỨ4: "T4", WED: "T4", "4": "T4",
    T5: "T5", THU5: "T5", THỨ5: "T5", THU: "T5", "5": "T5",
    T6: "T6", THU6: "T6", THỨ6: "T6", FRI: "T6", "6": "T6",
    T7: "T7", THU7: "T7", THỨ7: "T7", SAT: "T7", "7": "T7",
    CN: "CN", CHUNHAT: "CN", CHỦNHẬT: "CN", SUN: "CN", "8": "CN"
  };
  return map[cleaned] || null;
};

const normalizeType = (raw) => {
  const lower = String(raw || "").trim().toLowerCase();
  if (lower.includes("thi")) return "Lịch thi";
  if (lower.includes("bù") || lower.includes("bu")) return "Học bù";
  return "Lịch học";
};

function getJobRatingSummary(job) {
  const userReviews = state.reviews[job.id] || [];
  const count = userReviews.length;
  const avgTrust = count ? (job.baseTrust * 0.4 + (userReviews.reduce((a, r) => a + r.trust, 0) / count) * 0.6) : job.baseTrust;
  const avgFlex = count ? (job.baseFlexibility * 0.4 + (userReviews.reduce((a, r) => a + r.flexibility, 0) / count) * 0.6) : job.baseFlexibility;
  return { trust: Number(avgTrust.toFixed(1)), flexibility: Number(avgFlex.toFixed(1)), reviewCount: count, reviews: userReviews };
}

function evaluateJob(job) {
  const jobStart = toMin(job.start), jobEnd = toMin(job.end), buf = state.bufferMin;
  const rating = getJobRatingSummary(job);
  let conflictType = null, conflictDetail = "";
  for (const item of state.schedule) {
    if (item.day !== job.day) continue;
    if (jobStart < toMin(item.end) + buf && jobEnd > toMin(item.start) - buf) {
      if (jobStart < toMin(item.end) && jobEnd > toMin(item.start)) {
        conflictType = "direct"; conflictDetail = `Trùng ${item.type} (${item.start}–${item.end})`; break;
      }
      conflictType = "buffer"; conflictDetail = `Sát ${item.type} ${item.start}–${item.end} (thiếu đệm ${buf}p)`;
    }
  }
  const overHours = job.hoursPerWeek > state.maxHours;
  const incomeScore = Math.min(100, Math.round((job.wage / 150000) * 100));
  const examScore = Math.round(Math.min(100, Math.round((rating.flexibility / 5) * 100)) * (state.schedule.some((s) => s.type === "Lịch thi") ? 1.05 : 0.95));
  const commuteScore = Math.max(15, Math.min(100, 100 - job.commuteMin * 2 + (job.busFriendly ? 12 : 0)));
  const wSum = state.weights.income + state.weights.exam + state.weights.commute + state.weights.major || 1;
  let weightedScore = (incomeScore * state.weights.income + Math.min(100, examScore) * state.weights.exam + commuteScore * state.weights.commute + job.majorMatch * state.weights.major) / wSum;
  if (rating.trust < 3.5) weightedScore -= 8;
  if (conflictType === "direct") weightedScore -= 45; else if (conflictType === "buffer") weightedScore -= 18;
  if (overHours) weightedScore -= 12;
  return { ...job, ...rating, conflictType, conflictDetail, overHours, fitScore: Math.max(5, Math.min(99, Math.round(weightedScore))) };
}

function getFilteredJobs() {
  let list = JOBS.map(evaluateJob).sort((a, b) => b.fitScore - a.fitScore);
  if (state.filter === "fit") list = list.filter((j) => !j.conflictType);
  else if (state.filter === "verified") list = list.filter((j) => j.verified);
  if (state.areaFilter !== "all") list = list.filter((j) => j.area === state.areaFilter);
  if (state.majorFilter !== "all") list = list.filter((j) => j.majorTrack === state.majorFilter);
  if (state.minTrust > 0) list = list.filter((j) => j.trust >= state.minTrust);
  if (state.minFlexibility > 0) list = list.filter((j) => j.flexibility >= state.minFlexibility);
  return list;
}

function computeWeeklyFreeSlots() {
  const buf = state.bufferMin, filteredJobs = getFilteredJobs();
  return DAY_ORDER.map((day) => {
    const busy = state.schedule.filter((s) => s.day === day).map((s) => ({ start: Math.max(DAY_WINDOW_START, toMin(s.start) - buf), end: Math.min(DAY_WINDOW_END, toMin(s.end) + buf) })).filter((b) => b.end > b.start).sort((a, b) => a.start - b.start);
    const merged = [];
    for (const b of busy) {
      const last = merged[merged.length - 1];
      if (last && b.start <= last.end) last.end = Math.max(last.end, b.end); else merged.push({ ...b });
    }
    const freeRanges = []; let cursor = DAY_WINDOW_START;
    for (const b of merged) { if (b.start - cursor >= MIN_SLOT_MINUTES) freeRanges.push({ start: cursor, end: b.start }); cursor = Math.max(cursor, b.end); }
    if (DAY_WINDOW_END - cursor >= MIN_SLOT_MINUTES) freeRanges.push({ start: cursor, end: DAY_WINDOW_END });
    return {
      day, dayName: DAY_NAMES[day],
      slots: freeRanges.map((r, idx) => ({
        key: `${day}_${r.start}_${r.end}_${idx}`, day, start: toHHMM(r.start), end: toHHMM(r.end), durationMin: r.end - r.start,
        suggestedJobs: filteredJobs.filter((j) => j.day === day && toMin(j.start) >= r.start && toMin(j.end) <= r.end).sort((a, b) => b.fitScore - a.fitScore)
      }))
    };
  });
}

function buildNotifications() {
  const evaluated = JOBS.map(evaluateJob).sort((a, b) => b.fitScore - a.fitScore);
  const items = [];
  evaluated.filter((j) => !j.conflictType && j.fitScore >= 75).slice(0, 3).forEach((j) => {
    items.push({ level: "ok", text: `✨ Gợi ý hợp lịch (${j.fitScore}%): "${j.title}" vào ${j.day} (${j.start}–${j.end}).` });
  });
  evaluated.filter((j) => j.conflictType === "buffer").forEach((j) => {
    items.push({ level: "warn", text: `⚠ Sát giờ học: "${j.title}" (${j.day} ${j.start}–${j.end}) — ${j.conflictDetail}.` });
  });
  const direct = evaluated.filter((j) => j.conflictType === "direct");
  if (direct.length) items.push({ level: "bad", text: `✕ Có ${direct.length} ca đang trùng trực tiếp với lịch học/thi của bạn.` });
  return items;
}

function updateNotifBadge() {
  const badge = document.getElementById("notif-badge");
  if (!badge) return;
  const count = buildNotifications().length;
  badge.textContent = String(count);
  badge.hidden = count === 0;
}

function openNotifModal() {
  const modal = document.getElementById("notif-modal"), box = document.getElementById("notif-modal-content");
  if (!modal || !box) return;
  const notifs = buildNotifications();
  const topJobs = JOBS.map(evaluateJob).filter((j) => !j.conflictType).sort((a, b) => b.fitScore - a.fitScore).slice(0, 5);
  box.innerHTML = `
    <button type="button" class="modal-close-x" id="close-notif-x" aria-label="Đóng">✕</button>
    <h3>🔔 Thông báo & Nhắc lịch qua Email</h3>
    <p class="hint" style="margin-top:4px;">Tổng hợp cảnh báo trùng lịch và gợi ý ca làm khớp với lịch học trên máy bạn.</p>
    <ul class="notif-list">
      ${notifs.length ? notifs.map((n) => `<li class="notif-item ${n.level}">${escapeHtml(n.text)}</li>`).join("") : `<li class="notif-item">Hiện chưa có cảnh báo mới.</li>`}
    </ul>
    <div class="email-box">
      <strong>📧 Gửi tóm tắt ca làm phù hợp qua Email</strong>
      <p class="hint">Hệ thống mở ứng dụng email với nội dung tóm tắt sẵn (không lưu email của bạn lên máy chủ).</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <input type="email" id="notif-email-input" placeholder="tenban@st.ueh.edu.vn" style="flex:1 1 200px; min-height:42px; border:1px solid #cbd5e1; border-radius:10px; padding:8px 12px;" />
        <button type="button" class="btn-warm" id="btn-send-email">Gửi email</button>
      </div>
      <span class="status-msg" id="email-feedback"></span>
    </div>
  `;
  document.getElementById("close-notif-x").addEventListener("click", () => modal.close());
  document.getElementById("btn-send-email").addEventListener("click", () => {
    const email = document.getElementById("notif-email-input").value.trim(), fb = document.getElementById("email-feedback");
    if (!email || !email.includes("@")) { fb.classList.add("is-error"); fb.textContent = "Vui lòng nhập địa chỉ email hợp lệ."; return; }
    const lines = topJobs.map((j, i) => `${i + 1}. ${j.title} (${j.company}) - ${j.day} ${j.start}-${j.end} | Fit: ${j.fitScore}% | ${formatVND(j.wage)}`);
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("[The Shift Code] Tóm tắt ca làm phù hợp lịch học của bạn")}&body=${encodeURIComponent("Xin chào,\n\nDưới đây là các ca làm phù hợp:\n\n" + lines.join("\n"))}`;
    fb.classList.remove("is-error"); fb.textContent = "Đã mở ứng dụng gửi email với nội dung tóm tắt!";
  });
  if (!modal.open) modal.showModal();
}

function openImportPreview(fileName, result) {
  const modal = document.getElementById("import-modal");
  const box = document.getElementById("import-modal-content");
  const { items, skipped, usedPeriods, usedDefaultDuration, duplicates } = result;
  const rowsHtml = items.map((it, i) => `
    <label class="import-row">
      <input type="checkbox" data-idx="${i}" checked />
      <span class="import-day">${DAY_NAMES[it.day] || it.day}</span>
      <span class="import-time">${it.start}–${it.end}</span>
      <span class="import-type type-${it.type === "Lịch thi" ? "exam" : it.type === "Học bù" ? "makeup" : "class"}">${escapeHtml(it.type)}</span>
      <span class="import-note">${escapeHtml(it.note || "")}</span>
    </label>`).join("");
  const notes = [];
  if (skipped) notes.push(`Bỏ qua ${skipped} dòng không đọc được thứ hoặc giờ.`);
  if (duplicates) notes.push(`Đã gộp ${duplicates} dòng trùng lặp.`);
  if (usedDefaultDuration) notes.push("Một số buổi chỉ có giờ bắt đầu nên tạm tính kéo dài <strong>90 phút</strong>.");
  if (usedPeriods) notes.push("Một số buổi được quy đổi từ <strong>tiết học</strong> sang giờ.");
  box.innerHTML = `
    <button type="button" class="modal-close-x" data-close-import aria-label="Đóng">✕</button>
    <h3>Xem trước lịch từ file</h3>
    <p class="hint" style="margin-top:4px;">📄 ${escapeHtml(fileName)} — tìm thấy <strong>${items.length}</strong> buổi.</p>
    ${notes.length ? `<ul class="import-notes">${notes.map((n) => `<li>${n}</li>`).join("")}</ul>` : ""}
    <div class="import-toolbar">
      <label class="import-check-all"><input type="checkbox" id="import-check-all" checked /> Chọn tất cả</label>
      <span class="hint" id="import-count">${items.length}/${items.length} đã chọn</span>
    </div>
    <div class="import-list">${rowsHtml}</div>
    <div class="import-actions">
      <button type="button" class="btn-ghost" data-close-import>Hủy</button>
      <button type="button" class="btn-outline" id="import-append">Thêm vào lịch hiện có</button>
      <button type="button" class="btn-primary" id="import-replace">Thay toàn bộ lịch</button>
    </div>
  `;
  const boxes = () => Array.from(box.querySelectorAll(".import-row input"));
  const updateCount = () => {
    const checked = boxes().filter((b) => b.checked).length;
    box.querySelector("#import-count").textContent = `${checked}/${items.length} đã chọn`;
    box.querySelector("#import-check-all").checked = checked === items.length;
    box.querySelector("#import-append").disabled = !checked;
    box.querySelector("#import-replace").disabled = !checked;
  };
  boxes().forEach((b) => b.addEventListener("change", updateCount));
  box.querySelector("#import-check-all").addEventListener("change", (e) => { boxes().forEach((b) => (b.checked = e.target.checked)); updateCount(); });
  box.querySelectorAll("[data-close-import]").forEach((b) => b.addEventListener("click", () => modal.close()));
  const apply = (replace) => {
    const stamp = Date.now();
    const chosen = boxes().filter((b) => b.checked).map((b) => {
      const it = items[Number(b.dataset.idx)];
      return { id: `s_file_${stamp}_${b.dataset.idx}`, day: it.day, start: it.start, end: it.end, type: it.type, ...(it.note ? { note: it.note } : {}) };
    });
    if (replace) state.schedule = chosen;
    else {
      const existing = new Set(state.schedule.map((s) => `${s.day}|${s.start}|${s.end}`));
      state.schedule.push(...chosen.filter((c) => !existing.has(`${c.day}|${c.start}|${c.end}`)));
    }
    saveState(); renderAll(); modal.close();
    const fb = document.getElementById("file-feedback");
    fb.classList.remove("is-error");
    fb.textContent = replace ? `✓ Đã cập nhật lịch với ${chosen.length} buổi từ file.` : `✓ Đã thêm ${chosen.length} buổi từ file vào lịch.`;
  };
  box.querySelector("#import-append").addEventListener("click", () => apply(false));
  box.querySelector("#import-replace").addEventListener("click", () => apply(true));
  if (!modal.open) modal.showModal();
}

function syncControlsFromState() {
  ["income", "exam", "commute", "major"].forEach((k) => {
    document.getElementById(`w-${k}`).value = state.weights[k];
    document.getElementById(`val-${k}`).textContent = state.weights[k];
  });
  document.getElementById("buffer-min").value = state.bufferMin;
  document.getElementById("max-hours").value = state.maxHours;
  document.getElementById("area-filter").value = state.areaFilter;
  document.getElementById("major-filter").value = state.majorFilter;
  document.getElementById("min-trust-filter").value = String(state.minTrust);
  document.getElementById("min-flex-filter").value = String(state.minFlexibility);
  document.querySelectorAll("#status-filters .pill").forEach((p) => p.classList.toggle("active", p.dataset.filter === state.filter));
  document.querySelectorAll("#view-switcher .pill").forEach((p) => p.classList.toggle("active", p.dataset.view === state.viewMode));
  document.getElementById("jobs-container").hidden = state.viewMode === "slots";
  document.getElementById("free-slots-container").hidden = state.viewMode !== "slots";
}

function renderStats() {
  const evaluated = JOBS.map(evaluateJob);
  const fitCount = evaluated.filter((j) => !j.conflictType).length;
  const totalSlots = computeWeeklyFreeSlots().reduce((s, d) => s + d.slots.length, 0);
  const totalReviews = Object.values(state.reviews).reduce((s, a) => s + a.length, 0);
  document.getElementById("summary-stats").innerHTML = `
    <span class="stat-chip">${fitCount}/${JOBS.length} ca không xung đột</span>
    <span class="stat-chip">${totalSlots} khung giờ trống</span>
    <span class="stat-chip">Đệm di chuyển: ${state.bufferMin} phút</span>
    <span class="stat-chip">${totalReviews} nhận xét sinh viên</span>
  `;
}

function renderSchedule() {
  const list = document.getElementById("schedule-list");
  list.innerHTML = state.schedule.map((item) => `
    <li class="schedule-item">
      <span class="sched-main"><strong>${item.day}</strong> · ${item.start}–${item.end} ${item.type !== "Lịch học" ? `<span class="tag-urgent">${escapeHtml(item.type)}</span>` : ""}</span>
      <button type="button" class="remove-btn" data-id="${item.id}" title="Xóa lịch">✕</button>
    </li>`).join("");
  list.querySelectorAll(".remove-btn").forEach((btn) => btn.addEventListener("click", () => {
    state.schedule = state.schedule.filter((s) => s.id !== btn.dataset.id); saveState(); renderAll();
  }));
}

function renderJobs() {
  const container = document.getElementById("jobs-container"), list = getFilteredJobs();
  if (!list.length) { container.innerHTML = `<div class="empty-state"><p><strong>Chưa có công việc nào khớp bộ lọc</strong></p></div>`; return; }
  container.innerHTML = list.map((job) => `
    <article class="job-card ${job.conflictType === "direct" ? "conflict" : job.conflictType ? "is-warn" : ""}">
      <div class="job-top">
        <div>
          <h3>${job.title}</h3>
          <p class="hint">${job.company} · <strong>${job.day}</strong> ${job.start}–${job.end}</p>
          <div class="rating-summary-bar">
            <span class="rating-chip">🛡 Uy tín: ${job.trust}/5</span>
            <span class="rating-chip">⏱ Linh hoạt: ${job.flexibility}/5</span>
            <span class="rating-chip">💬 ${job.reviewCount} nhận xét</span>
          </div>
        </div>
        <div class="score-box ${job.fitScore >= 75 ? "" : job.fitScore >= 50 ? "mid" : "low"}">
          <div class="score-num">${job.fitScore}%</div>
          <div class="score-label">Độ phù hợp</div>
        </div>
      </div>
      <div class="badges">
        ${!job.conflictType ? `<span class="badge ok">✓ Khớp lịch (đệm ${state.bufferMin}p)</span>` : `<span class="badge ${job.conflictType === "direct" ? "bad" : "warn"}">${job.conflictDetail}</span>`}
        <span class="badge ${job.verified ? "info" : "warn"}">${job.verified ? "✓ Đã xác thực" : "Chưa xác thực"}</span>
        <span class="badge info">${job.areaLabel}</span>
      </div>
      <div class="job-meta"><span>💰 ${formatVND(job.wage)}</span><span>🚌 ~${job.commuteMin} phút</span><span>🎯 Hợp ngành: ${job.majorMatch}%</span></div>
      <div class="job-actions"><span class="review-quote">${job.studentReview}</span><button type="button" class="btn-outline" data-job-id="${job.id}">Xem chi tiết & đánh giá →</button></div>
    </article>`).join("");
  container.querySelectorAll("[data-job-id]").forEach((btn) => btn.addEventListener("click", () => openJobModal(btn.dataset.jobId)));
}

function renderFreeSlotsView() {
  const container = document.getElementById("free-slots-container");
  container.innerHTML = computeWeeklyFreeSlots().map((d) => `
    <section class="day-slot-card">
      <div class="day-slot-head"><h3>${d.dayName} (${d.day})</h3><span class="badge info">${d.slots.length} khoảng trống</span></div>
      <div class="slot-list">${d.slots.length ? d.slots.map((s) => `
        <div class="slot-box"><div class="slot-time-row"><strong>${s.start} – ${s.end}</strong><span class="badge ok">Trống ${formatDuration(s.durationMin)}</span></div>
        ${s.suggestedJobs.map((j) => `<div class="slot-match-item"><div><strong>${j.title}</strong> (${j.fitScore}%)</div><button type="button" class="btn-xs" data-job-id="${j.id}">Chi tiết</button></div>`).join("") || `<p class="hint">Chưa có ca khớp trọn vẹn khung giờ này.</p>`}
        </div>`).join("") : `<p class="hint">Không có khoảng trống từ 60 phút trở lên.</p>`}
      </div>
    </section>`).join("");
  container.querySelectorAll("[data-job-id]").forEach((btn) => btn.addEventListener("click", () => openJobModal(btn.dataset.jobId)));
}

function openJobModal(jobId) {
  const job = JOBS.find((j) => j.id === jobId); if (!job) return;
  const summary = getJobRatingSummary(job), modal = document.getElementById("shift-modal");
  document.getElementById("modal-content").innerHTML = `
    <button type="button" class="modal-close-x" id="close-modal-x">✕</button>
    <h3>${job.title}</h3>
    <p class="hint">${job.company} · <strong>${job.day}</strong> ${job.start}–${job.end}</p>
    <ul class="review-list">${summary.reviews.map((r) => `<li class="review-item"><strong>${r.author}</strong> — Uy tín ${r.trust}/5 · Linh hoạt ${r.flexibility}/5<p>${r.comment}</p></li>`).join("") || `<li class="hint">Chưa có nhận xét nào.</li>`}</ul>
  `;
  document.getElementById("close-modal-x").addEventListener("click", () => modal.close());
  if (!modal.open) modal.showModal();
}

function bindEvents() {
  document.getElementById("btn-open-notif")?.addEventListener("click", openNotifModal);
  document.getElementById("notif-modal")?.addEventListener("click", (e) => { if (e.target.id === "notif-modal") e.target.close(); });
  document.getElementById("shift-modal")?.addEventListener("click", (e) => { if (e.target.id === "shift-modal") e.target.close(); });
  document.getElementById("import-modal")?.addEventListener("click", (e) => { if (e.target.id === "import-modal") e.target.close(); });

  const fileInput = document.getElementById("json-file-input");
  document.getElementById("btn-import-json-trigger")?.addEventListener("click", () => { fileInput.value = ""; fileInput.click(); });
  async function handleScheduleFile(file) {
    const fb = document.getElementById("file-feedback");
    fb.classList.remove("is-error");
    if (/\.json$/i.test(file.name)) {
      try {
        const parsed = JSON.parse(await file.text());
        const items = Array.isArray(parsed) ? parsed : parsed.schedule;
        if (!Array.isArray(items) || !items.length) throw new Error("File JSON không hợp lệ.");
        state.schedule = items;
        saveState(); renderAll();
        fb.textContent = `✓ Đã nạp ${items.length} lịch từ JSON.`;
      } catch (err) { fb.classList.add("is-error"); fb.textContent = err.message; }
      return;
    }
    fb.textContent = `Đang đọc "${file.name}"…`;
    try {
      const result = await ScheduleFileImport.parseScheduleFile(file);
      if (!result.items.length) throw new Error("Không tìm thấy buổi học nào trong file.");
      fb.textContent = "";
      openImportPreview(file.name, result);
    } catch (err) { fb.classList.add("is-error"); fb.textContent = err?.message || "Không đọc được file."; }
  }
  fileInput?.addEventListener("change", (e) => { const f = e.target.files?.[0]; if (f) handleScheduleFile(f); });
  const dropZone = document.getElementById("file-drop-zone");
  if (dropZone) {
    ["dragenter", "dragover"].forEach((ev) => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add("dragging"); }));
    ["dragleave", "drop"].forEach((ev) => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove("dragging"); }));
    dropZone.addEventListener("drop", (e) => { const f = e.dataTransfer?.files?.[0]; if (f) handleScheduleFile(f); });
  }
  document.getElementById("btn-download-template")?.addEventListener("click", () => {
    const blob = new Blob([ScheduleFileImport.buildTemplateCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "mau-lich-hoc.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById("schedule-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const start = document.getElementById("start-time").value, end = document.getElementById("end-time").value;
    if (toMin(end) <= toMin(start)) { alert("Giờ kết thúc phải sau giờ bắt đầu."); return; }
    state.schedule.push({ id: "s_" + Date.now(), day: document.getElementById("day-select").value, start, end, type: document.getElementById("type-select").value });
    saveState(); renderAll();
  });
  ["income", "exam", "commute", "major"].forEach((k) => {
    document.getElementById(`w-${k}`).addEventListener("input", (e) => {
      state.weights[k] = Number(e.target.value); document.getElementById(`val-${k}`).textContent = e.target.value; saveState(); renderJobs(); renderFreeSlotsView();
    });
  });
  document.getElementById("buffer-min").addEventListener("change", (e) => { state.bufferMin = Math.max(0, Number(e.target.value) || 0); saveState(); renderAll(); });
  document.getElementById("max-hours").addEventListener("change", (e) => { state.maxHours = Math.max(1, Number(e.target.value) || 12); saveState(); renderJobs(); });
  document.querySelectorAll("#status-filters .pill").forEach((p) => p.addEventListener("click", () => { state.filter = p.dataset.filter; saveState(); renderAll(); }));
  document.querySelectorAll("#view-switcher .pill").forEach((p) => p.addEventListener("click", () => { state.viewMode = p.dataset.view; saveState(); renderAll(); }));
  ["area-filter", "major-filter", "min-trust-filter", "min-flex-filter"].forEach((id) => {
    document.getElementById(id).addEventListener("change", (e) => {
      const map = { "area-filter": "areaFilter", "major-filter": "majorFilter", "min-trust-filter": "minTrust", "min-flex-filter": "minFlexibility" };
      state[map[id]] = id.includes("min-") ? Number(e.target.value) || 0 : e.target.value;
      saveState(); renderJobs(); renderFreeSlotsView();
    });
  });
  document.getElementById("btn-reset-schedule").addEventListener("click", () => { state.schedule = [...DEFAULT_SCHEDULE]; saveState(); renderAll(); });
  document.getElementById("btn-reset-reviews").addEventListener("click", () => { state.reviews = cloneInitialReviews(); saveState(); renderAll(); });
}

function renderAll() {
  syncControlsFromState();
  renderStats();
  renderSchedule();
  renderJobs();
  renderFreeSlotsView();
  updateNotifBadge();
}

bindEvents();
renderAll();
