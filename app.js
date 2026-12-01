const STORAGE_KEY = "shift_code_state_v1";
const DAY_ORDER = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const DAY_NAMES = {
  T2: "Thứ 2",
  T3: "Thứ 3",
  T4: "Thứ 4",
  T5: "Thứ 5",
  T6: "Thứ 6",
  T7: "Thứ 7",
  CN: "Chủ nhật"
};
const DAY_WINDOW_START = 7 * 60; // 07:00
const DAY_WINDOW_END = 22 * 60; // 22:00
const MIN_SLOT_MINUTES = 60;

const DEFAULT_SCHEDULE = [
  { id: "s1", day: "T2", start: "07:30", end: "11:00", type: "Lịch học" },
  { id: "s2", day: "T4", start: "13:30", end: "17:00", type: "Lịch học" },
  { id: "s3", day: "T6", start: "07:30", end: "10:00", type: "Lịch thi" }
];

const INITIAL_REVIEWS = {
  j1: [
    { id: "r1", author: "Minh Anh · K51", rating: 5, trust: 5, flexibility: 5, tags: ["Trả lương đúng hạn", "Dễ đổi ca mùa thi"], comment: "Phụ huynh trao đổi rõ ràng, báo trước nếu học sinh bận lịch trường. Học phí chuyển khoản đúng ngày.", photos: [SAMPLE_PHOTOS.desk], createdAt: "2026-11-28T20:15:00", helpful: 12 },
    { id: "r1b", author: "Hoàng Long · K50", rating: 5, trust: 5, flexibility: 4, tags: ["Công việc nhẹ nhàng", "Gần trạm xe buýt"], comment: "Bé ngoan, chịu học. Từ trạm xe buýt đi bộ 5 phút là tới.", createdAt: "2026-11-20T21:02:00", helpful: 5 },
    { id: "r1c", author: "Bảo Trâm · K52", anonymous: true, rating: 4, trust: 4, flexibility: 5, tags: ["Dễ đổi ca mùa thi"], comment: "Tuần thi mình xin dời buổi qua cuối tuần, phụ huynh đồng ý luôn.", createdAt: "2026-11-05T19:40:00", helpful: 3 }
  ],
  j2: [
    { id: "r2", author: "Gia Huy · K52", rating: 4, trust: 4, flexibility: 4, tags: ["Trả lương đúng hạn", "Dễ đổi ca mùa thi"], comment: "Quản lý cho đổi ca nếu có lịch thi đột xuất, trả lương đúng hẹn.", photos: [SAMPLE_PHOTOS.box], createdAt: "2026-11-26T17:30:00", helpful: 8 },
    { id: "r2b", author: "Ngọc Hân · K51", rating: 3, trust: 4, flexibility: 3, tags: ["Áp lực giờ cao điểm"], comment: "Những ngày sale 11/11, 12/12 đơn rất nhiều, phải làm nhanh tay. Bù lại có thưởng thêm.", createdAt: "2026-11-12T22:10:00", helpful: 6 },
    { id: "r2c", author: "Tấn Phát · K50", rating: 5, trust: 5, flexibility: 4, tags: ["Môi trường vui vẻ", "Được đào tạo kỹ"], comment: "Anh chị hướng dẫn tận tình buổi đầu, team trẻ dễ nói chuyện.", createdAt: "2026-10-30T18:05:00", helpful: 2 }
  ],
  j3: [
    { id: "r3", author: "Quốc Bảo · K52", rating: 3, trust: 4, flexibility: 2, tags: ["Gần trạm xe buýt", "Khó xin nghỉ"], comment: "Gần khu trọ nhưng ca chiều cuối tuần khá đông, xin nghỉ gấp hơi khó.", createdAt: "2026-11-24T16:45:00", helpful: 9 },
    { id: "r3b", author: "Thu Uyên · K51", rating: 4, trust: 4, flexibility: 3, tags: ["Quản lý thân thiện", "Được đào tạo kỹ"], comment: "Được dạy pha chế từ đầu, chị quản lý dễ thương. Lương trả cuối tháng đều.", photos: [SAMPLE_PHOTOS.cafe, SAMPLE_PHOTOS.cafe2], createdAt: "2026-11-18T15:20:00", helpful: 11 },
    { id: "r3c", author: "Minh Khang · K52", anonymous: true, rating: 2, trust: 3, flexibility: 2, tags: ["Hay bị tăng ca", "Áp lực giờ cao điểm"], comment: "Hay bị nhờ ở lại thêm 30 phút lúc đông khách, có tính lương nhưng hơi mệt nếu tối còn học bài.", createdAt: "2026-11-02T21:30:00", helpful: 4 }
  ],
  j4: [
    { id: "r4", author: "Phương Thảo · K50", rating: 4, trust: 3, flexibility: 5, tags: ["Dễ đổi ca mùa thi", "Công việc nhẹ nhàng"], comment: "Rảnh giờ nào làm giờ đó, nhưng cần chốt brief sớm để tránh sửa nhiều lần.", photos: [SAMPLE_PHOTOS.laptop], createdAt: "2026-11-25T10:00:00", helpful: 7 },
    { id: "r4b", author: "Duy Anh · K51", rating: 5, trust: 4, flexibility: 5, tags: ["Môi trường vui vẻ"], comment: "Làm slide cho học liệu, được góp ý kỹ nên lên tay thiết kế nhanh.", createdAt: "2026-11-09T09:30:00", helpful: 3 }
  ],
  j5: [
    { id: "r5", author: "Thanh Ngân · K51", rating: 5, trust: 5, flexibility: 4, tags: ["Trả lương đúng hạn", "Gần trạm xe buýt"], comment: "Gần khu vực campus trung tâm, hỗ trợ lịch kiểm tra giữa kỳ tốt.", createdAt: "2026-11-27T11:45:00", helpful: 10 },
    { id: "r5b", author: "Hữu Nghĩa · K50", rating: 4, trust: 5, flexibility: 3, tags: ["Được đào tạo kỹ"], comment: "Học được cách làm báo cáo Excel, Power BI thực tế. Ca sáng hơi sớm.", createdAt: "2026-11-15T08:50:00", helpful: 4 }
  ],
  j6: [
    { id: "r6", author: "Đức Minh · K52", rating: 5, trust: 4, flexibility: 5, tags: ["Dễ đổi ca mùa thi", "Công việc nhẹ nhàng"], comment: "Linh hoạt giờ làm theo tuần, phù hợp làm thêm buổi sáng cuối tuần.", photos: [SAMPLE_PHOTOS.laptop], createdAt: "2026-11-23T14:10:00", helpful: 6 }
  ],
  j7: [
    { id: "r7", author: "Khánh Vy · K51", rating: 4, trust: 4, flexibility: 3, tags: ["Môi trường vui vẻ", "Áp lực giờ cao điểm"], comment: "Ca chiều cuối tuần ở Bình Chánh khá đông, cần báo sớm nếu có lịch bù.", photos: [SAMPLE_PHOTOS.event], createdAt: "2026-11-22T19:00:00", helpful: 5 },
    { id: "r7b", author: "Trọng Nhân · K52", rating: 3, trust: 3, flexibility: 3, tags: ["Hay bị tăng ca"], comment: "Sự kiện lớn thường kéo dài hơn dự kiến, nên chuẩn bị tinh thần về trễ.", createdAt: "2026-11-08T22:40:00", helpful: 2 }
  ],
  j8: [
    { id: "r8", author: "Tuấn Kiệt · K52", rating: 5, trust: 5, flexibility: 4, tags: ["Trả lương đúng hạn", "Gần trạm xe buýt", "Quản lý thân thiện"], comment: "Lớp nhỏ, lịch học đều, dễ sắp xếp xe buýt và chuẩn bị bài trước.", createdAt: "2026-11-29T20:30:00", helpful: 14 },
    { id: "r8b", author: "Mai Chi · K50", rating: 5, trust: 5, flexibility: 5, tags: ["Môi trường vui vẻ", "Dễ đổi ca mùa thi"], comment: "Các bạn nhỏ rất dễ thương, trung tâm cho đổi lớp khi mình có lịch thi.", createdAt: "2026-11-16T19:15:00", helpful: 6 }
  ]
};

const JOBS = [
  {
    id: "j1",
    title: "Gia sư Toán / Anh cấp 2 (Kèm 1-1)",
    company: "Học tập Bình Chánh / Online",
    area: "binh-chanh",
    areaLabel: "Bình Chánh · Tuyến xe buýt gần",
    majorTrack: "tutoring",
    majorLabel: "Gia sư / Giáo dục",
    day: "T3",
    start: "18:00",
    end: "20:00",
    hoursPerWeek: 4,
    wage: 140000,
    commuteMin: 15,
    busFriendly: true,
    majorMatch: 75,
    baseTrust: 4.6,
    baseFlexibility: 4.5,
    flexibility: 90,
    verified: true,
    verificationNote: "Đã xác thực thông tin phụ huynh & học phí cố định",
    studentReview: "“Lịch cố định 2 buổi/tuần, không bị trễ giờ và đỡ áp lực hơn làm ca quán.”",
    backupPool: [
      { name: "Minh Anh (K51 - Kinh tế)", freeNote: "Rảnh T3 tối, có kinh nghiệm gia sư" },
      { name: "Hoàng Nam (K50 - Sư phạm/Toán)", freeNote: "Rảnh T3, T5 sau 17h30" }
    ]
  },
  {
    id: "j2",
    title: "Hỗ trợ vận hành & xử lý đơn hàng Part-time",
    company: "Local Brand Quận 5",
    area: "quan-5",
    areaLabel: "Quận 5 · Tiện xe buýt / xe máy",
    majorTrack: "business",
    majorLabel: "Kinh doanh / Quản trị / TMĐT",
    day: "T5",
    start: "14:00",
    end: "18:00",
    hoursPerWeek: 8,
    wage: 32000,
    commuteMin: 25,
    busFriendly: true,
    majorMatch: 88,
    baseTrust: 4.3,
    baseFlexibility: 4.1,
    flexibility: 80,
    verified: true,
    verificationNote: "Đã kiểm duyệt địa chỉ, lương/giờ và quy trình bàn giao ca",
    studentReview: "“Cho xin giảm ca khi vào mùa thi, có danh sách người bắt ca dự phòng.”",
    backupPool: [
      { name: "Gia Huy (K52 - QTKD)", freeNote: "Rảnh chiều T5, đã từng làm part-time" },
      { name: "Ngọc Lan (K51 - TMĐT)", freeNote: "Rảnh T5 sau 13h00" }
    ]
  },
  {
    id: "j3",
    title: "Nhân viên Pha chế & Thu ngân ca chiều",
    company: "Tiệm cà phê Nguyễn Văn Linh",
    area: "binh-chanh",
    areaLabel: "Bình Chánh · Gần Nguyễn Văn Linh",
    majorTrack: "service",
    majorLabel: "Vận hành / F&B",
    day: "T4",
    start: "15:00",
    end: "20:00",
    hoursPerWeek: 10,
    wage: 28000,
    commuteMin: 10,
    busFriendly: true,
    majorMatch: 45,
    baseTrust: 4.0,
    baseFlexibility: 2.8,
    flexibility: 55,
    verified: true,
    verificationNote: "Công khai bảng lương ca & phụ cấp gửi xe",
    studentReview: "“Gần khu trọ/ký túc xá, nhưng nếu trường xếp học bù chiều T4 sẽ bị cấn.”",
    backupPool: [
      { name: "Quốc Bảo (K52 - Logistics)", freeNote: "Rảnh chiều T4, đã thạo pha chế" }
    ]
  },
  {
    id: "j4",
    title: "Cộng tác viên Thiết kế slide & nội dung học liệu",
    company: "EduLab Studio",
    area: "online",
    areaLabel: "Online / Làm việc từ xa",
    majorTrack: "design",
    majorLabel: "Thiết kế / Sáng tạo / Nội dung",
    day: "T7",
    start: "09:00",
    end: "12:00",
    hoursPerWeek: 6,
    wage: 55000,
    commuteMin: 0,
    busFriendly: true,
    majorMatch: 92,
    baseTrust: 3.4,
    baseFlexibility: 4.7,
    flexibility: 95,
    verified: false,
    verificationNote: "Đang chờ xác minh hợp đồng thanh toán theo milestone",
    studentReview: "“Làm từ xa, đúng chuyên ngành sáng tạo/số hóa, nhưng cần thỏa thuận rõ deadline.”",
    backupPool: [
      { name: "Phương Thảo (K50 - Arttech)", freeNote: "Rảnh sáng T7, làm quen Figma/Canva" }
    ]
  },
  {
    id: "j5",
    title: "Trợ lý phân tích dữ liệu bán hàng & báo cáo ca",
    company: "Retail Hub Quận 5",
    area: "quan-5",
    areaLabel: "Quận 5 · Tiện xe buýt / xe máy",
    majorTrack: "business",
    majorLabel: "Kinh doanh / Quản trị / TMĐT",
    day: "T3",
    start: "08:00",
    end: "12:00",
    hoursPerWeek: 8,
    wage: 45000,
    commuteMin: 20,
    busFriendly: true,
    majorMatch: 90,
    baseTrust: 4.5,
    baseFlexibility: 4.2,
    flexibility: 84,
    verified: true,
    verificationNote: "Đã xác thực thông tin doanh nghiệp & hợp đồng part-time rõ ràng",
    studentReview: "“Ca sáng thứ 3 trống lịch, rèn kỹ năng làm báo cáo và số liệu thực tế.”",
    backupPool: [
      { name: "Thanh Ngân (K51 - Phân tích kinh doanh)", freeNote: "Rảnh sáng T3, thành thạo Excel/SQL" }
    ]
  },
  {
    id: "j6",
    title: "Cộng tác viên Dựng banner & UI/UX prototype mini",
    company: "Digital Product Team (Remote)",
    area: "online",
    areaLabel: "Online / Làm việc từ xa",
    majorTrack: "design",
    majorLabel: "Thiết kế / Sáng tạo / Nội dung",
    day: "CN",
    start: "14:00",
    end: "18:00",
    hoursPerWeek: 6,
    wage: 65000,
    commuteMin: 0,
    busFriendly: true,
    majorMatch: 95,
    baseTrust: 4.2,
    baseFlexibility: 4.8,
    flexibility: 92,
    verified: true,
    verificationNote: "Đã xác thực cổng thanh toán & quy trình nghiệm thu theo sprint",
    studentReview: "“Làm từ xa chủ nhật, không tốn thời gian đi lại và sát tư duy thiết kế giao diện.”",
    backupPool: [
      { name: "Đức Minh (K52 - Thiết kế số)", freeNote: "Rảnh chiều CN, quen làm Figma" }
    ]
  },
  {
    id: "j7",
    title: "Nhân viên Điều phối quầy & phục vụ sự kiện cuối tuần",
    company: "Space & Event Bình Chánh",
    area: "binh-chanh",
    areaLabel: "Bình Chánh · Gần Nguyễn Văn Linh",
    majorTrack: "service",
    majorLabel: "Vận hành / F&B",
    day: "T7",
    start: "13:30",
    end: "18:30",
    hoursPerWeek: 10,
    wage: 35000,
    commuteMin: 12,
    busFriendly: true,
    majorMatch: 55,
    baseTrust: 4.1,
    baseFlexibility: 3.3,
    flexibility: 65,
    verified: false,
    verificationNote: "Đang rà soát lịch sự kiện theo từng tuần",
    studentReview: "“Gần khu vực Bình Chánh, thu nhập ổn nhưng lịch sự kiện cuối tuần dễ thay đổi.”",
    backupPool: [
      { name: "Khánh Vy (K51 - Quản trị dịch vụ)", freeNote: "Rảnh chiều T7, có kinh nghiệm điều phối" }
    ]
  },
  {
    id: "j8",
    title: "Gia sư Tiếng Anh giao tiếp & luyện thi căn bản",
    company: "Trung tâm cộng đồng Quận 5",
    area: "quan-5",
    areaLabel: "Quận 5 · Tiện xe buýt / xe máy",
    majorTrack: "tutoring",
    majorLabel: "Gia sư / Giáo dục",
    day: "T5",
    start: "18:30",
    end: "20:30",
    hoursPerWeek: 4,
    wage: 120000,
    commuteMin: 22,
    busFriendly: true,
    majorMatch: 82,
    baseTrust: 4.7,
    baseFlexibility: 4.3,
    flexibility: 86,
    verified: true,
    verificationNote: "Đã xác thực giáo trình & lịch học cố định hàng tuần",
    studentReview: "“Ca tối rõ khung giờ, mức thù lao tốt và ít áp lực hơn đứng ca bán lẻ.”",
    backupPool: [
      { name: "Tuấn Kiệt (K52 - Ngôn ngữ/Kinh tế)", freeNote: "Rảnh tối T5, hỗ trợ dạy thay khi bận" }
    ]
  }
];

function cloneInitialReviews() {
  return Object.fromEntries(
    Object.entries(INITIAL_REVIEWS).map(([jobId, list]) => [jobId, list.map((item) => ({ ...item }))])
  );
}

function createInitialState() {
  const fallback = {
    schedule: [...DEFAULT_SCHEDULE],
    weights: { income: 70, exam: 85, commute: 80, major: 60 },
    bufferMin: 30,
    maxHours: 12,
    filter: "all",
    areaFilter: "all",
    majorFilter: "all",
    minTrust: 0,
    minFlexibility: 0,
    viewMode: "jobs",
    selectedSlotKey: null,
    reviews: cloneInitialReviews(),
    helpfulVotes: {}
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      schedule: Array.isArray(parsed.schedule) && parsed.schedule.length
        ? parsed.schedule
        : fallback.schedule,
      weights: { ...fallback.weights, ...(parsed.weights || {}) },
      reviews: { ...fallback.reviews, ...(parsed.reviews || {}) }
    };
  } catch {
    return fallback;
  }
}

const state = createInitialState();
upgradeStoredReviews(state);
let activeModalJobId = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const toHHMM = (mins) => {
  const clamped = Math.max(0, Math.min(24 * 60, Math.round(mins)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const formatDuration = (mins) => {
  const hours = mins / 60;
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);

const normalizeTime = (raw) => {
  if (typeof raw !== "string") return null;
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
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

function parseQuickScheduleText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const added = [];
  const invalidLines = [];

  lines.forEach((line, idx) => {
    const timeRangeMatch = line.match(/(\d{1,2}:\d{2})\s*[-–~to]+\s*(\d{1,2}:\d{2})/);
    if (!timeRangeMatch) {
      invalidLines.push(idx + 1);
      return;
    }

    const start = normalizeTime(timeRangeMatch[1]);
    const end = normalizeTime(timeRangeMatch[2]);
    if (!start || !end || toMin(end) <= toMin(start)) {
      invalidLines.push(idx + 1);
      return;
    }

    const beforeTime = line.slice(0, timeRangeMatch.index).replace(/[,|-]+$/g, "");
    const afterTime = line.slice(timeRangeMatch.index + timeRangeMatch[0].length).replace(/^[,|-]+/g, "");
    const day = normalizeDay(beforeTime || line.split(/\s+/)[0]);

    if (!day) {
      invalidLines.push(idx + 1);
      return;
    }

    added.push({
      id: `s_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      day,
      start,
      end,
      type: normalizeType(afterTime)
    });
  });

  return { added, invalidLines };
}

function parseScheduleJsonPayload(rawJson) {
  const parsed = JSON.parse(rawJson);
  const rawItems = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.schedule)
    ? parsed.schedule
    : null;

  if (!rawItems) {
    throw new Error("File JSON phải là mảng các ca học hoặc object chứa khóa 'schedule'.");
  }

  const validItems = [];
  let skipped = 0;

  rawItems.forEach((item, idx) => {
    const day = normalizeDay(item?.day);
    const start = normalizeTime(item?.start);
    const end = normalizeTime(item?.end);
    if (!day || !start || !end || toMin(end) <= toMin(start)) {
      skipped += 1;
      return;
    }
    validItems.push({
      id: typeof item?.id === "string" && item.id.trim()
        ? item.id.trim()
        : `s_json_${Date.now()}_${idx}`,
      day,
      start,
      end,
      type: normalizeType(item?.type),
      ...(typeof item?.note === "string" && item.note.trim() ? { note: item.note.trim().slice(0, 60) } : {})
    });
  });

  if (!validItems.length) {
    throw new Error("Không tìm thấy ca học hợp lệ nào trong file JSON.");
  }

  return {
    items: validItems,
    skipped,
    bufferMin: typeof parsed?.bufferMin === "number" && parsed.bufferMin >= 0
      ? Math.round(parsed.bufferMin)
      : null
  };
}

function exportScheduleToJson() {
  const payload = {
    app: "The Shift Code",
    exportedAt: new Date().toISOString(),
    bufferMin: state.bufferMin,
    schedule: state.schedule
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shift-code-schedule.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getJobRatingSummary(job) {
  const userReviews = state.reviews[job.id] || [];
  const count = userReviews.length;

  const avgTrust = count
    ? (job.baseTrust * 0.4 +
        (userReviews.reduce((acc, r) => acc + r.trust, 0) / count) * 0.6)
    : job.baseTrust;

  const avgFlexibility = count
    ? (job.baseFlexibility * 0.4 +
        (userReviews.reduce((acc, r) => acc + r.flexibility, 0) / count) * 0.6)
    : job.baseFlexibility;

  return {
    trust: Number(avgTrust.toFixed(1)),
    flexibility: Number(avgFlexibility.toFixed(1)),
    reviewCount: count,
    reviews: userReviews
  };
}

const formatVND = (n) => new Intl.NumberFormat("vi-VN").format(n) + "đ/h";

function getAllJobs() {
  return JOBS;
}

// Một tin có thể có nhiều ca trong tuần
const getShifts = (job) =>
  Array.isArray(job.shifts) && job.shifts.length
    ? job.shifts
    : [{ day: job.day, start: job.start, end: job.end }];

function formatShifts(job) {
  const sh = getShifts(job);
  const same = sh.every((s) => s.start === sh[0].start && s.end === sh[0].end);
  return same
    ? `${sh.map((s) => s.day).join(", ")} ${sh[0].start}–${sh[0].end}`
    : sh.map((s) => `${s.day} ${s.start}–${s.end}`).join(" · ");
}

function evaluateJob(job) {
  const buf = state.bufferMin;
  const rating = getJobRatingSummary(job);

  let conflictType = null;
  let conflictDetail = "";
  const multi = getShifts(job).length > 1;

  checkShifts: for (const shift of getShifts(job)) {
    const jobStart = toMin(shift.start);
    const jobEnd = toMin(shift.end);
    for (const item of state.schedule) {
      if (item.day !== shift.day) continue;
      const busyStart = toMin(item.start) - buf;
      const busyEnd = toMin(item.end) + buf;
      const overlaps = jobStart < busyEnd && jobEnd > busyStart;

      if (overlaps) {
        const exactOverlap = jobStart < toMin(item.end) && jobEnd > toMin(item.start);
        const where = multi ? `${shift.day}: ` : "";
        if (exactOverlap) {
          conflictType = "direct";
          conflictDetail = `${where}Trùng ${item.type} (${item.start}–${item.end})`;
          break checkShifts;
        }
        conflictType = "buffer";
        conflictDetail = `${where}Sát ${item.type} ${item.start}–${item.end} (thiếu đệm ${buf}p)`;
      }
    }
  }

  const overHours = job.hoursPerWeek > state.maxHours;

  const incomeScore = Math.min(100, Math.round((job.wage / 150000) * 100));
  const combinedFlex = Math.min(100, Math.round((rating.flexibility / 5) * 100));
  const examScore = Math.round(
    combinedFlex * (state.schedule.some((s) => s.type === "Lịch thi") ? 1.05 : 0.95)
  );
  const commuteScore = Math.max(
    15,
    Math.min(100, 100 - job.commuteMin * 2 + (job.busFriendly ? 12 : 0))
  );
  const majorScore = job.majorMatch;

  const wSum =
    state.weights.income +
      state.weights.exam +
      state.weights.commute +
      state.weights.major || 1;

  let weightedScore =
    (incomeScore * state.weights.income +
      Math.min(100, examScore) * state.weights.exam +
      commuteScore * state.weights.commute +
      majorScore * state.weights.major) /
    wSum;

  if (rating.trust < 3.5) weightedScore -= 8;
  if (conflictType === "direct") weightedScore -= 45;
  else if (conflictType === "buffer") weightedScore -= 18;
  if (overHours) weightedScore -= 12;

  const fitScore = Math.max(5, Math.min(99, Math.round(weightedScore)));

  return {
    ...job,
    ...rating,
    conflictType,
    conflictDetail,
    overHours,
    fitScore
  };
}

function getFilteredJobs() {
  let list = getAllJobs().map(evaluateJob).sort((a, b) => b.fitScore - a.fitScore);

  if (state.filter === "fit") {
    list = list.filter((j) => !j.conflictType);
  } else if (state.filter === "verified") {
    list = list.filter((j) => j.verified);
  }

  if (state.areaFilter !== "all") {
    list = list.filter((j) => j.area === state.areaFilter);
  }

  if (state.majorFilter !== "all") {
    list = list.filter((j) => j.majorTrack === state.majorFilter);
  }

  if (state.minTrust > 0) {
    list = list.filter((j) => j.trust >= state.minTrust);
  }

  if (state.minFlexibility > 0) {
    list = list.filter((j) => j.flexibility >= state.minFlexibility);
  }

  return list;
}

function computeWeeklyFreeSlots() {
  const buf = state.bufferMin;
  const filteredJobs = getFilteredJobs();

  return DAY_ORDER.map((day) => {
    const busyBlocks = state.schedule
      .filter((s) => s.day === day)
      .map((s) => ({
        start: Math.max(DAY_WINDOW_START, toMin(s.start) - buf),
        end: Math.min(DAY_WINDOW_END, toMin(s.end) + buf)
      }))
      .filter((b) => b.end > b.start)
      .sort((a, b) => a.start - b.start);

    const merged = [];
    for (const block of busyBlocks) {
      const last = merged[merged.length - 1];
      if (last && block.start <= last.end) {
        last.end = Math.max(last.end, block.end);
      } else {
        merged.push({ ...block });
      }
    }

    const freeRanges = [];
    let cursor = DAY_WINDOW_START;

    for (const block of merged) {
      if (block.start - cursor >= MIN_SLOT_MINUTES) {
        freeRanges.push({ start: cursor, end: block.start });
      }
      cursor = Math.max(cursor, block.end);
    }

    if (DAY_WINDOW_END - cursor >= MIN_SLOT_MINUTES) {
      freeRanges.push({ start: cursor, end: DAY_WINDOW_END });
    }

    const slots = freeRanges.map((r, idx) => {
      const key = `${day}_${r.start}_${r.end}_${idx}`;
      const startStr = toHHMM(r.start);
      const endStr = toHHMM(r.end);
      const durationMin = r.end - r.start;

      const suggestedJobs = filteredJobs
        .map((job) => {
          const shift = getShifts(job).find(
            (s) => s.day === day && toMin(s.start) >= r.start && toMin(s.end) <= r.end
          );
          return shift ? { ...job, start: shift.start, end: shift.end } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.fitScore - a.fitScore);

      return {
        key,
        day,
        start: startStr,
        end: endStr,
        durationMin,
        suggestedJobs
      };
    });

    return {
      day,
      dayName: DAY_NAMES[day],
      slots
    };
  });
}

function syncControlsFromState() {
  document.getElementById("w-income").value = state.weights.income;
  document.getElementById("val-income").textContent = state.weights.income;

  document.getElementById("w-exam").value = state.weights.exam;
  document.getElementById("val-exam").textContent = state.weights.exam;

  document.getElementById("w-commute").value = state.weights.commute;
  document.getElementById("val-commute").textContent = state.weights.commute;

  document.getElementById("w-major").value = state.weights.major;
  document.getElementById("val-major").textContent = state.weights.major;

  document.getElementById("buffer-min").value = state.bufferMin;
  document.getElementById("max-hours").value = state.maxHours;
  document.getElementById("area-filter").value = state.areaFilter;
  document.getElementById("major-filter").value = state.majorFilter;
  document.getElementById("min-trust-filter").value = String(state.minTrust);
  document.getElementById("min-flex-filter").value = String(state.minFlexibility);

  document.querySelectorAll("#status-filters .pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.filter === state.filter);
  });

  document.querySelectorAll("#view-switcher .pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.view === state.viewMode);
  });

  const jobsEl = document.getElementById("jobs-container");
  const slotsEl = document.getElementById("free-slots-container");
  const captionEl = document.getElementById("filter-caption");

  if (state.viewMode === "slots") {
    jobsEl.hidden = true;
    slotsEl.hidden = false;
    captionEl.textContent = `Khoảng trống 07:00–22:00 (đã trừ đệm ${state.bufferMin}p, tối thiểu ${MIN_SLOT_MINUTES}p) và ca làm khớp khung giờ.`;
  } else {
    jobsEl.hidden = false;
    slotsEl.hidden = true;
    captionEl.textContent = "Sắp xếp theo Fit Score tổng hợp từ lịch trình và trọng số ưu tiên.";
  }
}

function renderStats() {
  const allJobs = getAllJobs();
  const evaluated = allJobs.map(evaluateJob);
  const fitCount = evaluated.filter((j) => !j.conflictType).length;
  const examBlocks = state.schedule.filter((s) => s.type === "Lịch thi" || s.type === "Học bù").length;
  const totalReviews = Object.values(state.reviews).reduce((sum, arr) => sum + arr.length, 0);
  const totalSlots = computeWeeklyFreeSlots().reduce((sum, d) => sum + d.slots.length, 0);

  document.getElementById("summary-stats").innerHTML = `
    <span class="stat-chip">${fitCount}/${allJobs.length} ca không xung đột</span>
    <span class="stat-chip">${totalSlots} khung giờ trống</span>
    <span class="stat-chip">Đệm di chuyển: ${state.bufferMin} phút</span>
    <span class="stat-chip">${totalReviews} nhận xét sinh viên</span>
    <span class="stat-chip">${examBlocks} biến động lịch học/thi</span>
  `;
}

function renderSchedule() {
  const list = document.getElementById("schedule-list");
  list.innerHTML = state.schedule
    .map((item) => {
      const urgent = item.type !== "Lịch học" ? `<span class="tag-urgent">${escapeHtml(item.type)}</span>` : "";
      const note = item.note ? `<span class="sched-note">${escapeHtml(item.note)}</span>` : "";
      return `
        <li class="schedule-item">
          <span class="sched-main"><span><strong>${item.day}</strong> · ${item.start}–${item.end} ${urgent}</span>${note}</span>
          <button type="button" class="remove-btn" data-id="${item.id}" title="Xóa lịch">✕</button>
        </li>
      `;
    })
    .join("");

  list.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.schedule = state.schedule.filter((s) => s.id !== btn.dataset.id);
      saveState();
      renderAll();
    });
  });
}

function renderJobs() {
  const container = document.getElementById("jobs-container");
  const list = getFilteredJobs();

  if (!list.length) {
    container.innerHTML = `<div class="empty-state"><p style="font-size:28px">🔍</p><p><strong>Chưa có công việc nào khớp bộ lọc</strong></p><p class="hint">Thử hạ mức uy tín/linh hoạt, đổi khu vực/ngành học hoặc bớt lịch bận.</p></div>`;
    return;
  }

  container.innerHTML = list
    .map((job) => {
      const scheduleBadge = !job.conflictType
        ? `<span class="badge ok">✓ Khớp lịch (có đệm ${state.bufferMin}p)</span>`
        : job.conflictType === "buffer"
        ? `<span class="badge warn">⚠ ${job.conflictDetail}</span>`
        : `<span class="badge bad">✕ ${job.conflictDetail}</span>`;

      const verifyBadge = job.verified
        ? `<span class="badge info">✓ Đã xác thực thông tin</span>`
        : `<span class="badge warn">Chưa xác thực đầy đủ</span>`;

      const hourBadge = job.overHours
        ? `<span class="badge warn">${job.hoursPerWeek}h/tuần (vượt ngưỡng ${state.maxHours}h)</span>`
        : `<span class="badge info">${job.hoursPerWeek}h/tuần</span>`;


      return `
        <article class="job-card ${job.conflictType === "direct" ? "conflict" : job.conflictType ? "is-warn" : ""}">
          <div class="job-top">
            <div>
              <h3>${escapeHtml(job.title)}</h3>
              <p class="hint">${escapeHtml(job.company)} · <strong>${escapeHtml(formatShifts(job))}</strong></p>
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
            ${scheduleBadge}
            ${verifyBadge}
            ${hourBadge}
            <span class="badge info">${escapeHtml(job.areaLabel)}</span>
            <span class="badge info">${escapeHtml(job.majorLabel)}</span>
          </div>

          <div class="job-meta">
            <span>💰 ${formatVND(job.wage)}</span>
            <span>🚌 ~${job.commuteMin} phút${job.busFriendly ? " (tiện xe buýt)" : ""}</span>
            <span>🎯 Hợp chuyên ngành: ${job.majorMatch}%</span>
          </div>

          <div class="job-actions">
            <span class="review-quote">${escapeHtml(job.studentReview)}</span>
            <div class="job-buttons">
              <button type="button" class="btn-outline" data-job-id="${job.id}">Chi tiết & đánh giá</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-job-id]").forEach((btn) => {
    btn.addEventListener("click", () => openJobModal(btn.dataset.jobId));
  });
}

function renderFreeSlotsView() {
  const container = document.getElementById("free-slots-container");
  const daysData = computeWeeklyFreeSlots();

  container.innerHTML = daysData
    .map((dayObj) => {
      const totalDayMatches = dayObj.slots.reduce((acc, s) => acc + s.suggestedJobs.length, 0);

      const slotsHtml = dayObj.slots.length
        ? dayObj.slots
            .map((slot) => {
              const isSelected = state.selectedSlotKey === slot.key;
              const matchesHtml = slot.suggestedJobs.length
                ? slot.suggestedJobs
                    .map(
                      (job) => `
                      <div class="slot-match-item">
                        <div>
                          <div class="slot-match-title">${escapeHtml(job.title)} (${job.fitScore}%)</div>
                          <div class="slot-match-meta">${job.start}–${job.end} · 🛡 ${job.trust}/5 · ⏱ ${job.flexibility}/5 · ${formatVND(job.wage)}</div>
                        </div>
                        <button type="button" class="btn-xs" data-job-id="${job.id}">Chi tiết</button>
                      </div>
                    `
                    )
                    .join("")
                : `<p class="hint">Chưa có ca làm khớp trọn vẹn khung giờ này theo bộ lọc hiện tại.</p>`;

              return `
                <div class="slot-box ${isSelected ? "active-slot" : ""}">
                  <div class="slot-time-row">
                    <strong>${slot.start} – ${slot.end}</strong>
                    <span class="badge ok">Trống ${formatDuration(slot.durationMin)}</span>
                  </div>
                  ${matchesHtml}
                </div>
              `;
            })
            .join("")
        : `<p class="hint">Không có khoảng trống từ ${MIN_SLOT_MINUTES} phút trở lên (sau khi trừ đệm di chuyển).</p>`;

      return `
        <section class="day-slot-card">
          <div class="day-slot-head">
            <h3>${dayObj.dayName} (${dayObj.day})</h3>
            <span class="badge info">${dayObj.slots.length} khoảng trống · ${totalDayMatches} ca khớp</span>
          </div>
          <div class="slot-list">${slotsHtml}</div>
        </section>
      `;
    })
    .join("");

  container.querySelectorAll("[data-job-id]").forEach((btn) => {
    btn.addEventListener("click", () => openJobModal(btn.dataset.jobId));
  });
}

function renderModalBody(jobId) {
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) return;
  activeModalJobId = jobId;

  const summary = getJobRatingSummary(job);
  const content = document.getElementById("modal-content");

  const backups = (job.backupPool || [])
    .map((b) => `<li><strong>${escapeHtml(b.name)}</strong> — ${escapeHtml(b.freeNote)}</li>`)
    .join("");



  content.innerHTML = `
    <button type="button" class="modal-close-x" id="close-modal-x" aria-label="Đóng">✕</button>
    <h3>${escapeHtml(job.title)}</h3>
    <p class="hint" style="margin-top:4px;">${escapeHtml(job.company)} · <strong>${escapeHtml(formatShifts(job))}</strong> · ${escapeHtml(job.verificationNote)}</p>
    <div class="rating-summary-bar">
      <span class="rating-chip">🛡 Độ uy tín: ${summary.trust}/5</span>
      <span class="rating-chip">⏱ Độ linh hoạt: ${summary.flexibility}/5</span>
      <span class="rating-chip">💬 ${summary.reviewCount} đánh giá</span>
    </div>
    ${contactSectionHtml(job)}

    ${reviewsSectionHtml(job)}

    ${backups
      ? `<hr class="divider" />
    <strong>Danh sách người làm dự phòng khi đổi ca đột xuất:</strong>
    <ul class="backup-list">${backups}</ul>`
      : ""}
    <div style="text-align:right; margin-top:14px;">
      <button type="button" class="btn-outline" id="close-modal">Đóng</button>
    </div>
  `;

  ["close-modal", "close-modal-x"].forEach((id) => {
    document.getElementById(id).addEventListener("click", () => {
      activeModalJobId = null;
      document.getElementById("shift-modal").close();
    });
  });

  bindReviewsSection(job);
}

function openJobModal(jobId) {
  const modal = document.getElementById("shift-modal");
  resetReviewUi();
  renderModalBody(jobId);
  if (!modal.open) {
    modal.showModal();
  }
}

function openImportPreview(fileName, result) {
  const modal = document.getElementById("import-modal");
  const box = document.getElementById("import-modal-content");
  const { items, skipped, usedPeriods, usedDefaultDuration, duplicates } = result;

  const rowsHtml = items
    .map(
      (it, i) => `
      <label class="import-row">
        <input type="checkbox" data-idx="${i}" checked />
        <span class="import-day">${DAY_NAMES[it.day] || it.day}</span>
        <span class="import-time">${it.start}–${it.end}</span>
        <span class="import-type type-${it.type === "Lịch thi" ? "exam" : it.type === "Học bù" ? "makeup" : "class"}">${escapeHtml(it.type)}</span>
        <span class="import-note">${escapeHtml(it.note || "")}</span>
      </label>`
    )
    .join("");

  const notes = [];
  if (skipped) notes.push(`Bỏ qua ${skipped} dòng không đọc được thứ hoặc giờ.`);
  if (duplicates) notes.push(`Đã gộp ${duplicates} dòng trùng lặp (cùng thứ, cùng giờ).`);
  if (usedDefaultDuration) {
    notes.push("Một số buổi trong file chỉ có giờ bắt đầu nên được tạm tính kéo dài <strong>90 phút</strong>.");
  }
  if (usedPeriods) {
    notes.push("Một số buổi được quy đổi từ <strong>tiết học</strong> sang giờ — hãy kiểm tra lại giờ có đúng với trường bạn không.");
  }

  box.innerHTML = `
    <button type="button" class="modal-close-x" data-close-import aria-label="Đóng">✕</button>
    <h3>Xem trước lịch từ file</h3>
    <p class="hint" style="margin-top:4px;">📄 ${escapeHtml(fileName)} — tìm thấy <strong>${items.length}</strong> buổi. Bỏ chọn dòng nào sai trước khi cập nhật.</p>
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
  box.querySelector("#import-check-all").addEventListener("change", (e) => {
    boxes().forEach((b) => (b.checked = e.target.checked));
    updateCount();
  });
  box.querySelectorAll("[data-close-import]").forEach((b) => b.addEventListener("click", () => modal.close()));

  const apply = (replace) => {
    const stamp = Date.now();
    const chosen = boxes()
      .filter((b) => b.checked)
      .map((b) => {
        const it = items[Number(b.dataset.idx)];
        return {
          id: `s_file_${stamp}_${b.dataset.idx}`,
          day: it.day,
          start: it.start,
          end: it.end,
          type: it.type,
          ...(it.note ? { note: it.note } : {})
        };
      });
    if (replace) {
      state.schedule = chosen;
    } else {
      const existing = new Set(state.schedule.map((s) => `${s.day}|${s.start}|${s.end}`));
      state.schedule.push(...chosen.filter((c) => !existing.has(`${c.day}|${c.start}|${c.end}`)));
    }
    saveState();
    renderAll();
    modal.close();
    const fb = document.getElementById("file-feedback");
    fb.classList.remove("is-error");
    fb.textContent = replace
      ? `✓ Đã cập nhật lịch với ${chosen.length} buổi từ file.`
      : `✓ Đã thêm ${chosen.length} buổi từ file vào lịch.`;
  };
  box.querySelector("#import-append").addEventListener("click", () => apply(false));
  box.querySelector("#import-replace").addEventListener("click", () => apply(true));

  if (!modal.open) modal.showModal();
}

function bindEvents() {
  const shiftModal = document.getElementById("shift-modal");
  shiftModal.addEventListener("close", () => {
    activeModalJobId = null;
  });
  // Bấm vào vùng tối bên ngoài để đóng hộp thoại
  shiftModal.addEventListener("click", (e) => {
    if (e.target === shiftModal) shiftModal.close();
  });
  const importModal = document.getElementById("import-modal");
  importModal.addEventListener("click", (e) => {
    if (e.target === importModal) importModal.close();
  });

  document.getElementById("schedule-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const day = document.getElementById("day-select").value;
    const start = document.getElementById("start-time").value;
    const end = document.getElementById("end-time").value;
    const type = document.getElementById("type-select").value;

    if (toMin(end) <= toMin(start)) {
      alert("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }

    state.schedule.push({
      id: "s_" + Date.now(),
      day,
      start,
      end,
      type
    });
    saveState();
    renderAll();
  });

  document.getElementById("btn-import-schedule").addEventListener("click", () => {
    const textarea = document.getElementById("quick-schedule-input");
    const feedback = document.getElementById("import-feedback");
    const { added, invalidLines } = parseQuickScheduleText(textarea.value);

    if (!added.length) {
      feedback.textContent = "Chưa nhận diện được dòng lịch hợp lệ.";
      return;
    }

    state.schedule.push(...added);
    saveState();
    renderAll();
    textarea.value = "";

    feedback.textContent = invalidLines.length
      ? `Đã thêm ${added.length} lịch (bỏ qua dòng ${invalidLines.join(", ")}).`
      : `Đã thêm ${added.length} lịch thành công.`;
  });

  document.getElementById("btn-export-json").addEventListener("click", () => {
    exportScheduleToJson();
    document.getElementById("file-feedback").textContent = "Đã xuất file shift-code-schedule.json.";
  });

  const fileInput = document.getElementById("json-file-input");
  document.getElementById("btn-import-json-trigger").addEventListener("click", () => {
    fileInput.value = "";
    fileInput.click();
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleScheduleFile(file);
  });

  // Kéo thả file vào ô nhập
  const dropZone = document.getElementById("file-drop-zone");
  ["dragenter", "dragover"].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.add("dragging");
    })
  );
  ["dragleave", "drop"].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragging");
    })
  );
  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleScheduleFile(file);
  });

  document.getElementById("btn-download-template").addEventListener("click", () => {
    const blob = new Blob([ScheduleFileImport.buildTemplateCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mau-lich-hoc.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  async function handleJsonFile(file) {
    const feedback = document.getElementById("file-feedback");
    try {
      const text = await file.text();
      const { items, skipped, bufferMin } = parseScheduleJsonPayload(text);
      state.schedule = items;
      if (bufferMin !== null) {
        state.bufferMin = bufferMin;
      }
      saveState();
      renderAll();
      feedback.textContent = skipped
        ? `Đã nạp ${items.length} lịch từ JSON (bỏ qua ${skipped} mục lỗi).`
        : `Đã nạp ${items.length} lịch từ JSON thành công.`;
    } catch (err) {
      feedback.textContent = err?.message || "File JSON không hợp lệ.";
      feedback.classList.add("is-error");
    }
  }

  async function handleScheduleFile(file) {
    const feedback = document.getElementById("file-feedback");
    feedback.classList.remove("is-error");
    if (/\.json$/i.test(file.name)) {
      handleJsonFile(file);
      return;
    }
    feedback.textContent = `Đang đọc "${file.name}"…`;
    try {
      const result = await ScheduleFileImport.parseScheduleFile(file);
      if (!result.items.length) {
        throw new Error(
          "Không tìm thấy buổi học nào trong file. File cần có cột Thứ (hoặc Ngày) và Giờ/Tiết học — bạn có thể bấm \"Tải file mẫu\" để xem cách trình bày."
        );
      }
      feedback.textContent = "";
      openImportPreview(file.name, result);
    } catch (err) {
      feedback.textContent = err?.message || "Không đọc được file.";
      feedback.classList.add("is-error");
    }
  }

  document.getElementById("btn-reset-schedule").addEventListener("click", () => {
    state.schedule = [...DEFAULT_SCHEDULE];
    document.getElementById("file-feedback").textContent = "";
    saveState();
    renderAll();
  });

  document.getElementById("btn-reset-reviews").addEventListener("click", () => {
    state.reviews = cloneInitialReviews();
    state.helpfulVotes = {};
    saveState();
    renderAll();
    document.getElementById("review-reset-feedback").textContent = "Đã khôi phục nhận xét mặc định.";
    if (activeModalJobId && document.getElementById("shift-modal").open) {
      renderModalBody(activeModalJobId);
    }
  });

  const sliderMap = [
    ["w-income", "val-income", "income"],
    ["w-exam", "val-exam", "exam"],
    ["w-commute", "val-commute", "commute"],
    ["w-major", "val-major", "major"]
  ];

  sliderMap.forEach(([inputId, labelId, key]) => {
    const el = document.getElementById(inputId);
    el.addEventListener("input", () => {
      state.weights[key] = Number(el.value);
      document.getElementById(labelId).textContent = el.value;
      saveState();
      renderJobs();
      renderFreeSlotsView();
    });
  });

  document.getElementById("buffer-min").addEventListener("change", (e) => {
    state.bufferMin = Math.max(0, Number(e.target.value) || 0);
    saveState();
    renderAll();
  });

  document.getElementById("max-hours").addEventListener("change", (e) => {
    state.maxHours = Math.max(1, Number(e.target.value) || 12);
    saveState();
    renderJobs();
    renderFreeSlotsView();
  });

  document.querySelectorAll("#status-filters .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#status-filters .pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.filter = pill.dataset.filter;
      saveState();
      renderJobs();
      renderFreeSlotsView();
    });
  });

  document.querySelectorAll("#view-switcher .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.viewMode = pill.dataset.view;
      saveState();
      syncControlsFromState();
      renderFreeSlotsView();
    });
  });

  document.getElementById("area-filter").addEventListener("change", (e) => {
    state.areaFilter = e.target.value;
    saveState();
    renderJobs();
    renderFreeSlotsView();
  });

  document.getElementById("major-filter").addEventListener("change", (e) => {
    state.majorFilter = e.target.value;
    saveState();
    renderJobs();
    renderFreeSlotsView();
  });

  document.getElementById("min-trust-filter").addEventListener("change", (e) => {
    state.minTrust = Number(e.target.value) || 0;
    saveState();
    renderJobs();
    renderFreeSlotsView();
  });

  document.getElementById("min-flex-filter").addEventListener("change", (e) => {
    state.minFlexibility = Number(e.target.value) || 0;
    saveState();
    renderJobs();
    renderFreeSlotsView();
  });
}

function renderAll() {
  syncControlsFromState();
  renderStats();
  renderSchedule();
  renderJobs();
  renderFreeSlotsView();
}

bindEvents();
renderAll();