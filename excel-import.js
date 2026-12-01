/* =========================================================
   excel-import.js — Đọc lịch học từ file Excel (.xlsx) hoặc CSV
   Không cần thư viện ngoài: dùng sẵn tính năng giải nén của trình duyệt.

   Nhận diện được các kiểu file thường gặp:
   1. Bảng có cột "Thứ" + "Giờ bắt đầu" / "Giờ kết thúc" (hoặc cột "Thời gian" dạng 13:30-16:00)
   2. Bảng có cột "Thứ" + "Tiết bắt đầu" + "Số tiết" (hoặc "Tiết" dạng 1-3)
   3. Lịch thi có cột "Ngày thi" (dd/mm/yyyy) → tự suy ra thứ trong tuần
   4. Thời khóa biểu dạng lưới: hàng tiêu đề là Thứ 2 … CN, cột đầu là tiết/giờ
   ========================================================= */

(function (global) {
  "use strict";

  /* ---------------------------------------------------------
     KHUNG GIỜ TIẾT HỌC — chỉnh lại cho đúng với trường của bạn
     (chỉ dùng khi file ghi theo tiết thay vì ghi giờ cụ thể)
     --------------------------------------------------------- */
  const PERIOD_TIMES = {
    1: ["07:00", "07:45"],
    2: ["07:50", "08:35"],
    3: ["08:40", "09:25"],
    4: ["09:35", "10:20"],
    5: ["10:25", "11:10"],
    6: ["11:15", "12:00"],
    7: ["13:00", "13:45"],
    8: ["13:50", "14:35"],
    9: ["14:40", "15:25"],
    10: ["15:35", "16:20"],
    11: ["16:25", "17:10"],
    12: ["17:15", "18:00"],
    13: ["18:00", "18:45"],
    14: ["18:50", "19:35"],
    15: ["19:40", "20:25"]
  };

  // Thời lượng mặc định (phút) khi file chỉ ghi giờ bắt đầu, VD lịch thi
  const DEFAULT_DURATION_MIN = 90;

  // Dùng khi file chỉ ghi "Sáng / Chiều / Tối"
  const SESSION_TIMES = {
    sang: ["07:00", "11:30"],
    chieu: ["13:00", "17:30"],
    toi: ["18:00", "21:00"]
  };

  /* ---------------- Tiện ích chung ---------------- */

  const DAY_CODES = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]; // theo Date.getDay()

  const stripVN = (value) =>
    String(value ?? "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  const pad2 = (n) => String(n).padStart(2, "0");
  const minToHHMM = (m) => `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  const hhmmToMin = (s) => {
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m;
  };
  const isBlank = (v) => v === null || v === undefined || String(v).trim() === "";

  /* ---------------- Nhận diện thứ trong tuần ---------------- */

  function dayFromDate(d) {
    return d instanceof Date && !isNaN(d) ? DAY_CODES[d.getUTCDay()] : null;
  }

  function dateFromExcelSerial(serial) {
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(serial) * 86400000);
  }

  function dayFromText(text, { strict = false } = {}) {
    const s = stripVN(text);
    if (!s) return null;

    // Ngày dạng dd/mm/yyyy hoặc dd-mm-yyyy
    let m = s.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/);
    if (m) return dayFromDate(new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])));
    // Ngày dạng yyyy-mm-dd
    m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
    if (m) return dayFromDate(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])));

    if (/\bchu nhat\b|^cn$|\bcn\b|\bsunday\b|^sun$/.test(s)) return "CN";

    m = s.match(/\b(?:thu|t)\s*\.?\s*([2-7])\b/);
    if (m) return "T" + m[1];

    const words = { hai: "T2", ba: "T3", tu: "T4", nam: "T5", sau: "T6", bay: "T7" };
    m = s.match(/\bthu (hai|ba|tu|nam|sau|bay)\b/);
    if (m) return words[m[1]];

    const en = { monday: "T2", tuesday: "T3", wednesday: "T4", thursday: "T5", friday: "T6", saturday: "T7" };
    for (const [k, v] of Object.entries(en)) {
      if (s.includes(k)) return v;
    }

    if (!strict && /^[2-7]$/.test(s)) return "T" + s;
    if (!strict && s === "8") return "CN";
    return null;
  }

  function dayFromCell(v) {
    if (typeof v === "number") {
      if (v >= 2 && v <= 7 && Number.isInteger(v)) return "T" + v;
      if (v === 8) return "CN";
      if (v > 20000) return dayFromDate(dateFromExcelSerial(v)); // ô định dạng ngày trong Excel
      return null;
    }
    return dayFromText(v);
  }

  /* ---------------- Nhận diện giờ ---------------- */

  const TIME_RE = /(?<!\d)(\d{1,2})(?:\s*:\s*(\d{2})|[hg](\d{2})?(?![a-z]))(?:\s*(am|pm|sa|ch)\b)?/g;

  function timesInText(text) {
    const s = stripVN(text);
    const out = [];
    let m;
    TIME_RE.lastIndex = 0;
    while ((m = TIME_RE.exec(s))) {
      let h = Number(m[1]);
      const min = Number(m[2] || m[3] || 0);
      const ap = m[4];
      if ((ap === "pm" || ap === "ch") && h < 12) h += 12;
      if ((ap === "am" || ap === "sa") && h === 12) h = 0;
      if (h <= 23 && min <= 59) out.push(h * 60 + min);
    }
    return out;
  }

  function looksLikeDate(v) {
    if (typeof v === "number") return v >= 1 && Number.isInteger(v);
    return /\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|\d{4}-\d{1,2}-\d{1,2}/.test(String(v));
  }

  // Trả về số phút trong ngày hoặc null
  function timeFromCell(v) {
    if (isBlank(v)) return null;
    if (typeof v === "number") {
      if (v >= 0 && v < 1) return Math.round(v * 1440); // ô giờ trong Excel là phần của ngày
      const frac = v - Math.floor(v);
      if (v > 20000 && frac > 0) return Math.round(frac * 1440); // ngày + giờ
      return null;
    }
    if (looksLikeDate(v) && !/\d{1,2}:\d{2}/.test(String(v))) return null;
    const t = timesInText(v);
    return t.length ? t[0] : null;
  }

  function rangeFromText(text) {
    const t = timesInText(text);
    if (t.length >= 2 && t[1] > t[0]) return [t[0], t[1]];
    return null;
  }

  /* ---------------- Nhận diện tiết học ---------------- */

  function periodRange(first, last) {
    if (!PERIOD_TIMES[first] || !PERIOD_TIMES[last] || last < first) return null;
    return [hhmmToMin(PERIOD_TIMES[first][0]), hhmmToMin(PERIOD_TIMES[last][1])];
  }

  function rangeFromPeriods(startVal, endVal, countVal) {
    if (isBlank(startVal)) return null;
    const s = stripVN(startVal).replace(/tiet/g, " ");
    const nums = (s.match(/\d+/g) || []).map(Number);
    if (!nums.length) return null;

    let first = nums[0];
    let last = null;

    if (nums.length >= 2) {
      last = nums[nums.length - 1];
    } else if (first > 15 && /^\d{2,3}$/.test(String(first))) {
      // Kiểu ghi "123" = tiết 1, 2, 3
      const digits = String(first).split("").map(Number);
      first = digits[0];
      last = digits[digits.length - 1];
    } else if (!isBlank(endVal) && !isNaN(Number(endVal))) {
      last = Number(endVal);
    } else if (!isBlank(countVal) && !isNaN(Number(countVal))) {
      last = first + Number(countVal) - 1;
    } else {
      last = first;
    }
    return periodRange(first, last);
  }

  function rangeFromPeriodText(text) {
    const s = stripVN(text);
    const m = s.match(/tiet\s*(\d{1,2})\s*(?:-|–|->|>|den|toi|,)\s*(?:tiet\s*)?(\d{1,2})/);
    if (m) return periodRange(+m[1], +m[2]);
    return null;
  }

  function rangeFromSession(text) {
    const s = stripVN(text);
    if (/\bsang\b/.test(s)) return SESSION_TIMES.sang.map(hhmmToMin);
    if (/\bchieu\b/.test(s)) return SESSION_TIMES.chieu.map(hhmmToMin);
    if (/\btoi\b/.test(s)) return SESSION_TIMES.toi.map(hhmmToMin);
    return null;
  }

  /* ---------------- Loại lịch ---------------- */

  function typeFromText(text) {
    const s = stripVN(text);
    if (!s) return null;
    if (/\bthi\b|kiem tra|\bexam/.test(s)) return "Lịch thi";
    if (/hoc bu|day bu|\bbu\b|make ?up/.test(s)) return "Học bù";
    if (/\bhoc\b|ly thuyet|thuc hanh|lecture|class/.test(s)) return "Lịch học";
    return null;
  }

  /* ---------------- Đọc file XLSX (zip + XML) ---------------- */

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Trình duyệt quá cũ, chưa hỗ trợ đọc Excel. Hãy cập nhật Chrome/Edge/Firefox hoặc lưu file dạng .csv.");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  function openZip(buffer) {
    const dv = new DataView(buffer);
    let eocd = -1;
    for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("File không phải định dạng Excel .xlsx hợp lệ.");

    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const entries = {};
    const dec = new TextDecoder("utf-8");

    for (let k = 0; k < count; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true);
      const xlen = dv.getUint16(p + 30, true);
      const clen = dv.getUint16(p + 32, true);
      const offset = dv.getUint32(p + 42, true);
      const name = dec.decode(new Uint8Array(buffer, p + 46, nlen)).replace(/\\/g, "/");
      entries[name.toLowerCase()] = { name, method, csize, offset };
      p += 46 + nlen + xlen + clen;
    }

    return {
      names: Object.values(entries).map((e) => e.name),
      async read(path) {
        const e = entries[String(path).replace(/^\/+/, "").toLowerCase()];
        if (!e) return null;
        const lnlen = dv.getUint16(e.offset + 26, true);
        const lxlen = dv.getUint16(e.offset + 28, true);
        const data = new Uint8Array(buffer, e.offset + 30 + lnlen + lxlen, e.csize);
        let bytes;
        if (e.method === 0) bytes = data;
        else if (e.method === 8) bytes = await inflateRaw(data);
        else throw new Error("File Excel dùng kiểu nén chưa hỗ trợ.");
        return dec.decode(bytes);
      }
    };
  }

  const xml = (text) => new DOMParser().parseFromString(text, "application/xml");
  const byTag = (node, tag) => Array.from(node.getElementsByTagNameNS("*", tag));
  const attrLocal = (el, local) => {
    for (const a of Array.from(el.attributes)) {
      if (a.localName === local) return a.value;
    }
    return null;
  };

  function colIndex(ref) {
    const letters = String(ref).match(/^[A-Z]+/i);
    if (!letters) return -1;
    let n = 0;
    for (const ch of letters[0].toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }
  const rowIndex = (ref) => Number(String(ref).replace(/^[A-Z]+/i, "")) - 1;

  function parseSheet(sheetXml, shared) {
    const doc = xml(sheetXml);
    const grid = [];

    byTag(doc, "row").forEach((rowEl, rIdxFallback) => {
      const r = rowEl.getAttribute("r") ? Number(rowEl.getAttribute("r")) - 1 : rIdxFallback;
      const row = (grid[r] = grid[r] || []);
      let cIdx = 0;
      byTag(rowEl, "c").forEach((c) => {
        const ref = c.getAttribute("r");
        if (ref) cIdx = colIndex(ref);
        const t = c.getAttribute("t");
        const vEl = byTag(c, "v")[0];
        const raw = vEl ? vEl.textContent : null;
        let value = null;
        if (t === "s") value = shared[Number(raw)] ?? "";
        else if (t === "inlineStr") value = byTag(c, "t").map((n) => n.textContent).join("");
        else if (t === "str" || t === "e") value = raw;
        else if (t === "b") value = raw === "1" ? "TRUE" : "FALSE";
        else if (raw !== null && raw !== "") value = Number(raw);
        if (value !== null && value !== "") row[cIdx] = value;
        cIdx += 1;
      });
    });

    // Ô gộp (merge) → điền giá trị ô đầu cho cả vùng
    byTag(doc, "mergeCell").forEach((mc) => {
      const [a, b] = String(mc.getAttribute("ref") || "").split(":");
      if (!a || !b) return;
      const r1 = rowIndex(a), c1 = colIndex(a), r2 = rowIndex(b), c2 = colIndex(b);
      const v = grid[r1]?.[c1];
      if (isBlank(v) || (r2 - r1 + 1) * (c2 - c1 + 1) > 2000) return;
      for (let r = r1; r <= r2; r++) {
        grid[r] = grid[r] || [];
        for (let c = c1; c <= c2; c++) if (isBlank(grid[r][c])) grid[r][c] = v;
      }
    });

    return Array.from(grid, (row) => Array.from(row || [], (v) => (v === undefined ? null : v)));
  }

  async function readXlsx(buffer) {
    const zip = openZip(buffer);
    const sharedXml = await zip.read("xl/sharedStrings.xml");
    const shared = sharedXml
      ? byTag(xml(sharedXml), "si").map((si) => byTag(si, "t").map((t) => t.textContent).join(""))
      : [];

    const sheets = [];
    const wbXml = await zip.read("xl/workbook.xml");
    const relsXml = await zip.read("xl/_rels/workbook.xml.rels");

    if (wbXml && relsXml) {
      const rels = {};
      byTag(xml(relsXml), "Relationship").forEach((r) => {
        rels[r.getAttribute("Id")] = r.getAttribute("Target");
      });
      for (const s of byTag(xml(wbXml), "sheet")) {
        const target = rels[attrLocal(s, "id")];
        if (!target) continue;
        const path = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
        const content = await zip.read(path);
        if (content) sheets.push({ name: s.getAttribute("name") || path, rows: parseSheet(content, shared) });
      }
    }

    if (!sheets.length) {
      for (const n of zip.names.filter((n) => /^xl\/worksheets\/[^/]+\.xml$/i.test(n))) {
        sheets.push({ name: n, rows: parseSheet(await zip.read(n), shared) });
      }
    }
    if (!sheets.length) throw new Error("Không tìm thấy trang tính nào trong file Excel.");
    return sheets;
  }

  /* ---------------- Đọc file CSV ---------------- */

  function decodeText(buffer) {
    const utf8 = new TextDecoder("utf-8").decode(buffer);
    if (!utf8.includes("�")) return utf8.replace(/^﻿/, "");
    for (const enc of ["windows-1258", "windows-1252"]) {
      try {
        return new TextDecoder(enc).decode(buffer);
      } catch (_) {
        /* thử bảng mã tiếp theo */
      }
    }
    return utf8;
  }

  function parseCsv(text) {
    const firstLine = text.split(/\r?\n/)[0] || "";
    const delim = [",", ";", "\t"].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') q = false;
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((c) => (c.trim() === "" ? null : c.trim())));
  }

  /* ---------------- Hiểu nội dung bảng ---------------- */

  function classifyHeader(raw) {
    if (typeof raw !== "string") return null;
    const h = stripVN(raw);
    if (!h || h.length > 40) return null;
    if (/^ma\b|^stt$|^so tt|^tt$|si so|tong (so )?tiet|so tin chi|giang vien|^phong/.test(h)) return null;
    if (/tiet bat dau|tiet bd|^tu tiet/.test(h)) return "pStart";
    if (/tiet ket thuc|tiet kt|^den tiet/.test(h)) return "pEnd";
    if (/so tiet/.test(h)) return "pCount";
    if (/^tiet\b|tiet hoc/.test(h)) return "pStart";
    if (/gio bat dau|gio bd|thoi gian bat dau|^bat dau$|^tu gio|^tu$|^start|gio vao/.test(h)) return "tStart";
    if (/gio ket thuc|gio kt|thoi gian ket thuc|^ket thuc$|^den gio|^den$|^end|gio ra/.test(h)) return "tEnd";
    if (/thoi gian lam bai|thoi luong|so phut|\(phut\)|duration/.test(h)) return "duration";
    if (/thoi gian|gio hoc|gio thi|^gio\b|^time|khung gio/.test(h)) return "tRange";
    if (/^thu\b|ngay trong tuan|^day$|^weekday|^thu hoc/.test(h)) return "day";
    if (/^ngay|^date/.test(h)) return "date";
    if (/^buoi|^ca hoc$|^ca$|^ca thi$/.test(h)) return "session";
    if (/loai|ghi chu|hinh thuc|^type|^note/.test(h)) return "type";
    if (/ten hoc phan|mon hoc|ten mon|^hoc phan|^subject|^course|ten lop|mon thi/.test(h)) return "subject";
    return null;
  }

  function findHeader(rows) {
    let best = null;
    const limit = Math.min(rows.length, 40);
    for (let r = 0; r < limit; r++) {
      const cols = {};
      (rows[r] || []).forEach((v, c) => {
        const k = classifyHeader(v);
        if (k && cols[k] === undefined) cols[k] = c;
      });
      const hasDay = cols.day !== undefined || cols.date !== undefined;
      const hasTime = ["tStart", "tRange", "pStart", "session"].some((k) => cols[k] !== undefined);
      if (hasDay && hasTime) {
        const score = Object.keys(cols).length;
        if (!best || score > best.score) best = { row: r, cols, score };
      }
    }
    return best;
  }

  function findGridHeader(rows) {
    const limit = Math.min(rows.length, 40);
    for (let r = 0; r < limit; r++) {
      const dayCols = {};
      (rows[r] || []).forEach((v, c) => {
        if (typeof v !== "string") return;
        const d = dayFromText(v, { strict: true });
        if (d && !looksLikeDate(v) && !Object.values(dayCols).includes(d)) dayCols[c] = d;
      });
      if (Object.keys(dayCols).length >= 3) return { row: r, dayCols };
    }
    return null;
  }

  function contextType(sheetName, rows, upto) {
    const text = [sheetName, ...rows.slice(0, upto).flat().filter((v) => typeof v === "string")].join(" ");
    return /\blich thi\b|\bthi (cuoi|giua|hoc ky)|\bexam/.test(stripVN(text)) ? "Lịch thi" : "Lịch học";
  }

  const cleanNote = (v) => (isBlank(v) ? "" : String(v).replace(/\s+/g, " ").trim().slice(0, 60));

  function extractTable(rows, header, sheetName) {
    const { cols } = header;
    const get = (row, k) => (cols[k] !== undefined ? row[cols[k]] : null);
    const defaultType = contextType(sheetName, rows, header.row + 1);
    const items = [];
    let skipped = 0;
    let usedPeriods = false;
    let usedDefaultDuration = false;

    for (let r = header.row + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      if (row.every(isBlank)) continue;

      const day = dayFromCell(get(row, "day")) || dayFromCell(get(row, "date"));
      let range = null;

      const ts = timeFromCell(get(row, "tStart"));
      const te = timeFromCell(get(row, "tEnd"));
      if (ts !== null && te !== null && te > ts) range = [ts, te];

      if (!range && !isBlank(get(row, "tRange"))) range = rangeFromText(get(row, "tRange"));

      if (!range && !isBlank(get(row, "pStart"))) {
        range = rangeFromPeriods(get(row, "pStart"), get(row, "pEnd"), get(row, "pCount"));
        if (range) usedPeriods = true;
      }

      const joined = row.filter((v) => typeof v === "string").join(" ");
      if (!range) range = rangeFromText(joined);
      if (!range) {
        range = rangeFromPeriodText(joined);
        if (range) usedPeriods = true;
      }
      // Chỉ có giờ bắt đầu (thường gặp ở lịch thi) → cộng thời lượng
      if (!range) {
        const startOnly = ts !== null ? ts : timeFromCell(get(row, "tRange"));
        if (startOnly !== null) {
          const dur = Number(String(get(row, "duration") ?? "").replace(/[^\d.]/g, ""));
          range = [startOnly, startOnly + (dur > 0 && dur <= 300 ? Math.round(dur) : DEFAULT_DURATION_MIN)];
          if (!(dur > 0)) usedDefaultDuration = true;
        }
      }

      if (!range && !isBlank(get(row, "session"))) range = rangeFromSession(get(row, "session"));

      if (!day || !range) {
        skipped += 1;
        continue;
      }

      const type =
        typeFromText(get(row, "type")) || typeFromText(get(row, "session")) || defaultType;

      items.push({ day, start: range[0], end: range[1], type, note: cleanNote(get(row, "subject")) });
    }
    return { items, skipped, usedPeriods, usedDefaultDuration };
  }

  function rowTimeForGrid(row, firstDayCol) {
    const left = row.slice(0, firstDayCol);
    const text = left.filter((v) => !isBlank(v)).join(" ");
    const r = rangeFromText(text);
    if (r) return { range: r, period: false };
    for (const v of left) {
      const n = typeof v === "number" ? v : Number(stripVN(v).replace(/tiet/g, "").trim());
      if (Number.isInteger(n) && PERIOD_TIMES[n]) return { range: periodRange(n, n), period: true };
    }
    const s = rangeFromSession(text);
    return s ? { range: s, period: false } : null;
  }

  function extractGrid(rows, header, sheetName) {
    const dayColIdx = Object.keys(header.dayCols).map(Number);
    const firstDayCol = Math.min(...dayColIdx);
    const defaultType = contextType(sheetName, rows, header.row + 1);
    const items = [];
    let usedPeriods = false;

    dayColIdx.forEach((c) => {
      const day = header.dayCols[c];
      let open = null;
      const flush = () => {
        if (open) {
          items.push({
            day,
            start: open.start,
            end: open.end,
            type: typeFromText(open.text) || defaultType,
            note: cleanNote(open.text)
          });
        }
        open = null;
      };

      for (let r = header.row + 1; r < rows.length; r++) {
        const row = rows[r] || [];
        const t = rowTimeForGrid(row, firstDayCol);
        const v = row[c];
        if (!t) {
          flush();
          continue;
        }
        if (t.period) usedPeriods = true;
        if (isBlank(v)) {
          flush();
          continue;
        }
        const text = String(v);
        if (open && open.text === text && t.range[0] >= open.start) {
          open.end = Math.max(open.end, t.range[1]);
        } else {
          flush();
          open = { start: t.range[0], end: t.range[1], text };
        }
      }
      flush();
    });

    return { items, skipped: 0, usedPeriods };
  }

  function extractLoose(rows, sheetName) {
    const defaultType = contextType(sheetName, rows, rows.length);
    const items = [];
    let usedPeriods = false;
    rows.forEach((row) => {
      if (!row || row.every(isBlank)) return;
      const text = row.filter((v) => !isBlank(v)).join(" ");
      const day = row.map(dayFromCell).find(Boolean) || dayFromText(text, { strict: true });
      let range = rangeFromText(text);
      if (!range) {
        range = rangeFromPeriodText(text);
        if (range) usedPeriods = true;
      }
      if (day && range) {
        items.push({ day, start: range[0], end: range[1], type: typeFromText(text) || defaultType, note: "" });
      }
    });
    return { items, skipped: 0, usedPeriods };
  }

  function extractFromSheet(sheet) {
    const rows = sheet.rows.filter(Array.isArray);
    const grid = findGridHeader(rows);
    if (grid) {
      const res = extractGrid(rows, grid, sheet.name);
      if (res.items.length) return { ...res, mode: "grid" };
    }
    const header = findHeader(rows);
    if (header) {
      const res = extractTable(rows, header, sheet.name);
      if (res.items.length) return { ...res, mode: "table" };
    }
    return { ...extractLoose(rows, sheet.name), mode: "loose" };
  }

  /* ---------------- Hàm chính ---------------- */

  async function parseScheduleFile(file) {
    const name = (file.name || "").toLowerCase();
    const buffer = await file.arrayBuffer();
    let sheets;

    if (/\.(xlsx|xlsm)$/.test(name)) {
      sheets = await readXlsx(buffer);
    } else if (/\.(csv|txt)$/.test(name)) {
      sheets = [{ name: file.name, rows: parseCsv(decodeText(buffer)) }];
    } else if (/\.xls$/.test(name)) {
      throw new Error(
        "File .xls (Excel đời cũ) chưa đọc được. Hãy mở file trong Excel → File → Save As → chọn \"Excel Workbook (.xlsx)\" rồi nhập lại."
      );
    } else {
      throw new Error("Định dạng file chưa hỗ trợ. Hãy dùng .xlsx, .csv hoặc .json.");
    }

    let all = [];
    let skipped = 0;
    let usedPeriods = false;
    let usedDefaultDuration = false;
    const sheetsUsed = [];
    sheets.forEach((s) => {
      const res = extractFromSheet(s);
      if (res.items.length) {
        all = all.concat(res.items);
        skipped += res.skipped;
        usedPeriods = usedPeriods || res.usedPeriods;
        usedDefaultDuration = usedDefaultDuration || !!res.usedDefaultDuration;
        sheetsUsed.push(s.name);
      }
    });

    // Bỏ trùng lặp (một môn thường lặp lại nhiều tuần trong file)
    const seen = new Map();
    all.forEach((it) => {
      if (it.end <= it.start || it.start < 0 || it.end > 24 * 60) return;
      const key = `${it.day}|${it.start}|${it.end}|${it.type}`;
      if (!seen.has(key)) seen.set(key, it);
      else if (!seen.get(key).note && it.note) seen.get(key).note = it.note;
    });

    const order = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const items = Array.from(seen.values())
      .sort((a, b) => order.indexOf(a.day) - order.indexOf(b.day) || a.start - b.start)
      .map((it) => ({ day: it.day, start: minToHHMM(it.start), end: minToHHMM(it.end), type: it.type, note: it.note }));

    return { items, skipped, usedPeriods, usedDefaultDuration, sheetsUsed, duplicates: all.length - seen.size };
  }

  function buildTemplateCsv() {
    const lines = [
      "Thứ,Giờ bắt đầu,Giờ kết thúc,Loại,Môn học",
      "Thứ 2,07:30,11:00,Lịch học,Kinh tế vi mô",
      "Thứ 4,13:30,17:00,Lịch học,Nguyên lý kế toán",
      "Thứ 6,07:30,10:00,Lịch thi,Toán cao cấp",
      "Thứ 3,13:30,16:00,Học bù,Marketing căn bản"
    ];
    return "﻿" + lines.join("\r\n");
  }

  global.ScheduleFileImport = { parseScheduleFile, buildTemplateCsv, PERIOD_TIMES };
})(window);
