/* =========================================================
   reviews.js — Nhận xét & đánh giá ca làm kiểu Shopee
   - Tổng quan: điểm trung bình, sao, thanh tỉ lệ 5→1 sao, thẻ nổi bật
   - Bộ lọc: Tất cả / theo sao / Có bình luận / Có hình ảnh
   - Form: chọn sao, đánh giá phụ, thẻ nhanh, ảnh, ẩn danh
   - Mỗi nhận xét: avatar, sao, ca làm, thẻ, ảnh, nút Hữu ích
   Nạp TRƯỚC app.js.
   ========================================================= */

const STAR_LABELS = ["", "Tệ", "Không hài lòng", "Bình thường", "Hài lòng", "Tuyệt vời"];

const QUICK_TAGS = {
  good: [
    "Trả lương đúng hạn",
    "Dễ đổi ca mùa thi",
    "Quản lý thân thiện",
    "Môi trường vui vẻ",
    "Gần trạm xe buýt",
    "Được đào tạo kỹ",
    "Công việc nhẹ nhàng"
  ],
  bad: ["Hay bị tăng ca", "Trả lương trễ", "Khó xin nghỉ", "Áp lực giờ cao điểm"]
};

const MAX_PHOTOS = 3;
const MAX_COMMENT = 500;

/* ---------- Ảnh minh họa cho nhận xét mẫu (SVG, không cần file ngoài) ---------- */
function samplePhoto(emoji, label, c1, c2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#g)"/>
    <text x="200" y="215" font-size="150" text-anchor="middle">${emoji}</text>
    <rect x="0" y="320" width="400" height="80" fill="rgba(0,0,0,.35)"/>
    <text x="200" y="370" font-size="30" font-family="Arial, sans-serif" fill="#fff" text-anchor="middle">${label}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const SAMPLE_PHOTOS = {
  cafe: samplePhoto("☕", "Quầy pha chế", "#fcd9b8", "#c97b4a"),
  cafe2: samplePhoto("🧋", "Menu mùa mới", "#fde68a", "#f59e0b"),
  desk: samplePhoto("📚", "Góc dạy kèm", "#bfdbfe", "#3b82f6"),
  box: samplePhoto("📦", "Khu đóng gói", "#e9d5ff", "#8b5cf6"),
  event: samplePhoto("🎪", "Sự kiện cuối tuần", "#fecaca", "#ef4444"),
  laptop: samplePhoto("💻", "Làm từ xa", "#bbf7d0", "#10b981")
};

/* ---------- Tiện ích ---------- */

// Nhận xét cũ (chỉ có uy tín/linh hoạt) → tự tính số sao tổng
function reviewRating(r) {
  if (r.rating >= 1 && r.rating <= 5) return r.rating;
  return Math.max(1, Math.min(5, Math.round(((r.trust || 3) + (r.flexibility || 3)) / 2)));
}

function maskName(name) {
  const n = String(name || "").trim();
  if (n.length <= 2) return (n[0] || "S") + "***";
  return n[0] + "*****" + n[n.length - 1];
}

function reviewDisplayName(r) {
  if (r.anonymous) return maskName(r.author);
  return r.author || "Sinh viên ẩn danh";
}

function avatarColor(seed) {
  const colors = ["#f97316", "#0ea5e9", "#8b5cf6", "#10b981", "#ef4444", "#eab308", "#ec4899", "#14b8a6"];
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return colors[h % colors.length];
}

function formatReviewDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return value; // nhận xét cũ dạng "2 ngày trước"
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function reviewTime(r) {
  const t = new Date(r.createdAt).getTime();
  return isNaN(t) ? 0 : t;
}

function starsHtml(value, size = "md") {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return `<span class="stars stars-${size}" role="img" aria-label="${value} trên 5 sao"><span class="stars-fill" style="width:${pct}%"></span></span>`;
}

function helpfulCount(r) {
  return (r.helpful || 0) + (state.helpfulVotes?.[r.id] ? 1 : 0);
}

/* Nâng cấp nhận xét mẫu đã lưu từ bản cũ sang bản mới (có sao, thẻ, ảnh) */
function upgradeStoredReviews(st) {
  const initialIds = new Set(Object.values(INITIAL_REVIEWS).flat().map((r) => r.id));
  Object.keys(INITIAL_REVIEWS).forEach((jobId) => {
    const stored = Array.isArray(st.reviews[jobId]) ? st.reviews[jobId] : [];
    const hasOldSample = stored.some((r) => initialIds.has(r.id) && !r.rating);
    if (hasOldSample) {
      const userAdded = stored.filter((r) => !initialIds.has(r.id));
      st.reviews[jobId] = [...INITIAL_REVIEWS[jobId].map((r) => ({ ...r })), ...userAdded];
    }
  });
  st.helpfulVotes = st.helpfulVotes || {};
}

/* ---------- Bộ lọc của từng cửa sổ chi tiết ---------- */
let reviewFilter = "all";
let reviewFormOpen = false;
let reviewDraft = null; // giữ nội dung đang viết khi cửa sổ vẽ lại

function resetReviewUi() {
  reviewFilter = "all";
  reviewFormOpen = false;
  reviewDraft = null;
}

/* ---------- Giao diện ---------- */

function reviewsSectionHtml(job) {
  const list = state.reviews[job.id] || [];
  const count = list.length;
  const ratings = list.map(reviewRating);
  const avg = count ? ratings.reduce((a, b) => a + b, 0) / count : 0;
  const byStar = [5, 4, 3, 2, 1].map((s) => ({ s, n: ratings.filter((r) => r === s).length }));
  const withComment = list.filter((r) => (r.comment || "").trim().length > 0).length;
  const withPhotos = list.filter((r) => r.photos?.length).length;

  // Thẻ được nhắc nhiều nhất
  const tagCount = {};
  list.forEach((r) => (r.tags || []).forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)));
  const topTags = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const chip = (key, label) =>
    `<button type="button" class="rv-filter ${reviewFilter === key ? "active" : ""}" data-rv-filter="${key}">${label}</button>`;

  const filters = [
    chip("all", "Tất cả"),
    ...byStar.map(({ s, n }) => chip(String(s), `${s} Sao (${n})`)),
    chip("comment", `Có bình luận (${withComment})`),
    chip("photo", `Có hình ảnh (${withPhotos})`)
  ].join("");

  let shown = list.slice();
  if (/^[1-5]$/.test(reviewFilter)) shown = shown.filter((r) => reviewRating(r) === Number(reviewFilter));
  if (reviewFilter === "comment") shown = shown.filter((r) => (r.comment || "").trim());
  if (reviewFilter === "photo") shown = shown.filter((r) => r.photos?.length);
  // Nhận xét mới nhất lên đầu; nhận xét cũ không có ngày giữ thứ tự ban đầu
  shown = shown
    .map((r, i) => ({ r, i }))
    .sort((a, b) => reviewTime(b.r) - reviewTime(a.r) || b.i - a.i)
    .map((x) => x.r);

  const summary = count
    ? `
      <div class="rv-score">
        <div class="rv-score-num"><span>${avg.toFixed(1)}</span> trên 5</div>
        ${starsHtml(avg, "lg")}
        <div class="rv-score-count">${count} đánh giá</div>
      </div>
      <div class="rv-bars">
        ${byStar
          .map(
            ({ s, n }) => `
          <button type="button" class="rv-bar-row" data-rv-filter="${s}" aria-label="Lọc ${s} sao">
            <span class="rv-bar-label">${s} ★</span>
            <span class="rv-bar"><span style="width:${count ? (n / count) * 100 : 0}%"></span></span>
            <span class="rv-bar-n">${n}</span>
          </button>`
          )
          .join("")}
      </div>`
    : `
      <div class="rv-score rv-score-empty">
        <div class="rv-score-num"><span>0</span> trên 5</div>
        ${starsHtml(0, "lg")}
        <div class="rv-score-count">Chưa có đánh giá</div>
      </div>
      <p class="hint rv-empty-note">Hãy là sinh viên đầu tiên chia sẻ trải nghiệm ở ca làm này!</p>`;

  const itemsHtml = shown.length
    ? shown.map((r) => reviewItemHtml(r, job)).join("")
    : `<li class="rv-none">
         <div class="rv-none-ico">📝</div>
         <p>${count ? "Không có đánh giá nào ở mục này." : "Chưa có đánh giá nào."}</p>
       </li>`;

  return `
    <section class="rv-section" id="rv-section">
      <div class="rv-head">
        <h4>ĐÁNH GIÁ CA LÀM</h4>
        <button type="button" class="rv-write-btn" id="rv-toggle-form">${reviewFormOpen ? "Đóng" : "✍ Viết đánh giá"}</button>
      </div>

      <div class="rv-overview">
        <div class="rv-overview-top">${summary}</div>
        ${
          topTags.length
            ? `<div class="rv-top-tags"><span class="hint">Sinh viên hay nhắc:</span>${topTags
                .map(([t, n]) => `<span class="rv-tag ${QUICK_TAGS.bad.includes(t) ? "bad" : ""}">${escapeHtml(t)} (${n})</span>`)
                .join("")}</div>`
            : ""
        }
        <div class="rv-filters">${filters}</div>
      </div>

      ${reviewFormOpen ? reviewFormHtml(job) : ""}

      <ul class="rv-list">${itemsHtml}</ul>
    </section>
    <div class="rv-lightbox" id="rv-lightbox" hidden>
      <button type="button" class="rv-lightbox-close" aria-label="Đóng ảnh">✕</button>
      <img alt="Ảnh nhận xét" />
    </div>`;
}

function reviewItemHtml(r, job) {
  const name = reviewDisplayName(r);
  const rating = reviewRating(r);
  const voted = !!state.helpfulVotes?.[r.id];
  const hc = helpfulCount(r);
  const photos = (r.photos || [])
    .filter((src) => typeof src === "string" && /^data:image\//.test(src))
    .map(
      (src, i) =>
        `<button type="button" class="rv-photo" data-rv-photo="${escapeHtml(src)}" aria-label="Xem ảnh ${i + 1}"><img src="${escapeHtml(src)}" alt="" loading="lazy" /></button>`
    )
    .join("");
  const tags = (r.tags || [])
    .map((t) => `<span class="rv-tag small ${QUICK_TAGS.bad.includes(t) ? "bad" : ""}">${escapeHtml(t)}</span>`)
    .join("");

  return `
    <li class="rv-item">
      <span class="rv-avatar" style="background:${avatarColor(name)}">${escapeHtml(name.trim()[0] || "S").toUpperCase()}</span>
      <div class="rv-body">
        <div class="rv-name">${escapeHtml(name)}</div>
        ${starsHtml(rating, "sm")}
        <div class="rv-meta">${escapeHtml(formatReviewDate(r.createdAt))} | Ca làm: ${escapeHtml(r.shift || formatShifts(job))}</div>
        <div class="rv-subscores">
          <span>Uy tín: <strong>${r.trust}/5</strong></span>
          <span>Linh hoạt: <strong>${r.flexibility}/5</strong></span>
        </div>
        ${tags ? `<div class="rv-tags">${tags}</div>` : ""}
        ${r.comment ? `<p class="rv-comment">${escapeHtml(r.comment)}</p>` : ""}
        ${photos ? `<div class="rv-photos">${photos}</div>` : ""}
        <div class="rv-actions">
          <button type="button" class="rv-helpful ${voted ? "voted" : ""}" data-rv-helpful="${escapeHtml(r.id)}" aria-pressed="${voted}">
            👍 ${hc > 0 ? hc : "Hữu ích?"}
          </button>
        </div>
      </div>
    </li>`;
}

function starPickerHtml(id, value, size) {
  return `
    <div class="star-picker star-picker-${size}" data-star-picker="${id}" data-value="${value}" role="radiogroup">
      ${[1, 2, 3, 4, 5]
        .map(
          (n) =>
            `<button type="button" class="sp-star ${n <= value ? "on" : ""}" data-star="${n}" role="radio" aria-checked="${n === value}" aria-label="${n} sao">★</button>`
        )
        .join("")}
    </div>`;
}

function reviewFormHtml(job) {
  const d = reviewDraft || { rating: 5, trust: 5, flexibility: 5, tags: [], comment: "", photos: [], author: "", anonymous: false };
  reviewDraft = d;
  const tagBtn = (t, bad) =>
    `<button type="button" class="rv-qtag ${bad ? "bad" : ""} ${d.tags.includes(t) ? "on" : ""}" data-qtag="${escapeHtml(t)}">${escapeHtml(t)}</button>`;

  return `
    <form class="rv-form" id="rv-form" novalidate>
      <div class="rv-form-job">
        <span class="rv-form-ico">🧑‍💼</span>
        <div>
          <strong>${escapeHtml(job.title)}</strong>
          <span class="hint">${escapeHtml(job.company)} · ${escapeHtml(formatShifts(job))}</span>
        </div>
      </div>

      <div class="rv-form-row rv-main-star">
        <span class="rv-form-label">Đánh giá chung</span>
        ${starPickerHtml("rating", d.rating, "lg")}
        <span class="rv-star-text" id="rv-star-text">${STAR_LABELS[d.rating]}</span>
      </div>

      <div class="rv-sub-pickers">
        <div class="rv-form-row">
          <span class="rv-form-label">🛡 Uy tín <small>(lương, minh bạch)</small></span>
          ${starPickerHtml("trust", d.trust, "sm")}
        </div>
        <div class="rv-form-row">
          <span class="rv-form-label">⏱ Linh hoạt <small>(học bù, mùa thi)</small></span>
          ${starPickerHtml("flexibility", d.flexibility, "sm")}
        </div>
      </div>

      <div class="rv-qtags">
        <span class="rv-form-label">Chọn nhanh điều bạn thấy:</span>
        <div>${QUICK_TAGS.good.map((t) => tagBtn(t, false)).join("")}</div>
        <div>${QUICK_TAGS.bad.map((t) => tagBtn(t, true)).join("")}</div>
      </div>

      <div class="rv-textarea-wrap">
        <textarea id="rv-comment" maxlength="${MAX_COMMENT}" rows="4"
          placeholder="Hãy chia sẻ trải nghiệm của bạn: cách xếp ca, lương thưởng, hỗ trợ khi kẹt lịch thi, đường đi…">${escapeHtml(d.comment)}</textarea>
        <span class="rv-counter" id="rv-counter">${d.comment.length}/${MAX_COMMENT}</span>
      </div>

      <div class="rv-upload">
        <div class="rv-upload-list" id="rv-upload-list">
          ${d.photos
            .map(
              (src, i) =>
                `<div class="rv-upload-thumb"><img src="${escapeHtml(src)}" alt="" /><button type="button" data-remove-photo="${i}" aria-label="Xóa ảnh">✕</button></div>`
            )
            .join("")}
          ${
            d.photos.length < MAX_PHOTOS
              ? `<label class="rv-upload-add">
                  <input type="file" id="rv-photo-input" accept="image/*" multiple hidden />
                  <span>📷</span><small>Thêm ảnh<br />${d.photos.length}/${MAX_PHOTOS}</small>
                </label>`
              : ""
          }
        </div>
      </div>

      <div class="rv-form-bottom">
        <input type="text" id="rv-author" maxlength="40" placeholder="Tên / Khóa (VD: Minh Anh · K51)" value="${escapeHtml(d.author)}" />
        <label class="check-row"><input type="checkbox" id="rv-anon" ${d.anonymous ? "checked" : ""} /> Đánh giá ẩn danh</label>
      </div>
      <p class="hint rv-anon-hint">Khi ẩn danh, tên sẽ hiện dạng <strong>${escapeHtml(maskName(d.author || "Sinh viên"))}</strong>.</p>

      <p class="status-msg is-error" id="rv-error" aria-live="polite"></p>
      <div class="rv-form-actions">
        <button type="button" class="btn-ghost" id="rv-cancel">Trở lại</button>
        <button type="submit" class="rv-submit">Gửi đánh giá</button>
      </div>
    </form>`;
}

/* ---------- Xử lý ảnh: thu nhỏ để lưu gọn trong trình duyệt ---------- */
function shrinkImage(file, maxSide = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!/^image\//.test(file.type)) return reject(new Error("not-image"));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-fail"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode-fail"));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Sự kiện ---------- */

function rerenderReviews(job) {
  const sec = document.getElementById("rv-section");
  if (!sec) return;
  const lb = document.getElementById("rv-lightbox");
  const wrap = document.createElement("div");
  wrap.innerHTML = reviewsSectionHtml(job);
  sec.replaceWith(wrap.firstElementChild);
  lb?.remove();
  document.getElementById("rv-section").after(wrap.lastElementChild);
  bindReviewsSection(job);
}

function saveDraftFromForm() {
  const f = document.getElementById("rv-form");
  if (!f || !reviewDraft) return;
  reviewDraft.comment = f.querySelector("#rv-comment").value;
  reviewDraft.author = f.querySelector("#rv-author").value;
  reviewDraft.anonymous = f.querySelector("#rv-anon").checked;
}

function bindReviewsSection(job) {
  const sec = document.getElementById("rv-section");
  if (!sec) return;

  sec.querySelectorAll("[data-rv-filter]").forEach((b) =>
    b.addEventListener("click", () => {
      saveDraftFromForm();
      reviewFilter = reviewFilter === b.dataset.rvFilter && b.classList.contains("rv-bar-row") ? "all" : b.dataset.rvFilter;
      rerenderReviews(job);
    })
  );

  sec.querySelector("#rv-toggle-form").addEventListener("click", () => {
    saveDraftFromForm();
    reviewFormOpen = !reviewFormOpen;
    rerenderReviews(job);
    if (reviewFormOpen) document.getElementById("rv-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  sec.querySelectorAll("[data-rv-helpful]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.dataset.rvHelpful;
      state.helpfulVotes = state.helpfulVotes || {};
      if (state.helpfulVotes[id]) delete state.helpfulVotes[id];
      else state.helpfulVotes[id] = true;
      saveState();
      saveDraftFromForm();
      rerenderReviews(job);
    })
  );

  // Xem ảnh lớn
  const lb = document.getElementById("rv-lightbox");
  sec.querySelectorAll("[data-rv-photo]").forEach((b) =>
    b.addEventListener("click", () => {
      lb.querySelector("img").src = b.dataset.rvPhoto;
      lb.hidden = false;
    })
  );
  lb?.addEventListener("click", (e) => {
    if (e.target.tagName !== "IMG") lb.hidden = true;
  });

  const form = sec.querySelector("#rv-form");
  if (!form) return;

  // Chọn sao (có hiệu ứng rê chuột)
  form.querySelectorAll("[data-star-picker]").forEach((picker) => {
    const key = picker.dataset.starPicker;
    const stars = picker.querySelectorAll(".sp-star");
    const paint = (v) => stars.forEach((s) => s.classList.toggle("on", Number(s.dataset.star) <= v));
    stars.forEach((s) => {
      s.addEventListener("mouseenter", () => {
        paint(Number(s.dataset.star));
        if (key === "rating") form.querySelector("#rv-star-text").textContent = STAR_LABELS[Number(s.dataset.star)];
      });
      s.addEventListener("click", () => {
        const v = Number(s.dataset.star);
        reviewDraft[key] = v;
        picker.dataset.value = v;
        stars.forEach((x) => x.setAttribute("aria-checked", String(Number(x.dataset.star) === v)));
        paint(v);
        if (key === "rating") {
          form.querySelector("#rv-star-text").textContent = STAR_LABELS[v];
          s.classList.add("pop");
          setTimeout(() => s.classList.remove("pop"), 250);
        }
      });
    });
    picker.addEventListener("mouseleave", () => {
      paint(reviewDraft[key]);
      if (key === "rating") form.querySelector("#rv-star-text").textContent = STAR_LABELS[reviewDraft.rating];
    });
  });

  form.querySelectorAll("[data-qtag]").forEach((b) =>
    b.addEventListener("click", () => {
      const t = b.dataset.qtag;
      const i = reviewDraft.tags.indexOf(t);
      if (i >= 0) reviewDraft.tags.splice(i, 1);
      else reviewDraft.tags.push(t);
      b.classList.toggle("on", i < 0);
    })
  );

  const ta = form.querySelector("#rv-comment");
  ta.addEventListener("input", () => {
    form.querySelector("#rv-counter").textContent = `${ta.value.length}/${MAX_COMMENT}`;
    form.querySelector("#rv-error").textContent = "";
  });

  const authorInput = form.querySelector("#rv-author");
  const anon = form.querySelector("#rv-anon");
  const updateAnonHint = () => {
    form.querySelector(".rv-anon-hint strong").textContent = maskName(authorInput.value || "Sinh viên");
  };
  authorInput.addEventListener("input", updateAnonHint);
  anon.addEventListener("change", updateAnonHint);

  form.querySelector("#rv-photo-input")?.addEventListener("change", async (e) => {
    saveDraftFromForm();
    const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS - reviewDraft.photos.length);
    for (const file of files) {
      try {
        reviewDraft.photos.push(await shrinkImage(file));
      } catch {
        /* bỏ qua file không phải ảnh */
      }
    }
    rerenderReviews(job);
  });

  form.querySelectorAll("[data-remove-photo]").forEach((b) =>
    b.addEventListener("click", () => {
      saveDraftFromForm();
      reviewDraft.photos.splice(Number(b.dataset.removePhoto), 1);
      rerenderReviews(job);
    })
  );

  form.querySelector("#rv-cancel").addEventListener("click", () => {
    saveDraftFromForm();
    reviewFormOpen = false;
    rerenderReviews(job);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    saveDraftFromForm();
    const d = reviewDraft;
    const err = form.querySelector("#rv-error");
    const comment = d.comment.trim();
    if (comment && comment.length < 10) {
      err.textContent = "Nhận xét cần ít nhất 10 ký tự (hoặc để trống và chỉ chọn thẻ).";
      return;
    }
    if (!comment && !d.tags.length) {
      err.textContent = "Hãy viết vài dòng nhận xét hoặc chọn ít nhất 1 thẻ nhanh.";
      return;
    }

    if (!Array.isArray(state.reviews[job.id])) state.reviews[job.id] = [];
    const review = {
      id: "r_" + Date.now(),
      author: d.author.trim() || "Sinh viên UEH",
      anonymous: d.anonymous,
      rating: d.rating,
      trust: d.trust,
      flexibility: d.flexibility,
      tags: d.tags.slice(),
      comment,
      photos: d.photos.slice(),
      shift: formatShifts(job),
      helpful: 0,
      createdAt: new Date().toISOString()
    };
    state.reviews[job.id].push(review);

    // Kiểm tra bộ nhớ trình duyệt (ảnh có thể khá nặng)
    let photosDropped = false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      if (review.photos.length) {
        review.photos = [];
        photosDropped = true;
        saveState();
      }
    }

    resetReviewUi();
    renderAll();
    renderModalBody(job.id);
    if (photosDropped) alertInline("Bộ nhớ trình duyệt đã đầy nên ảnh không được lưu, nhận xét vẫn được đăng.");
    const first = document.querySelector("#rv-section .rv-item");
    first?.classList.add("rv-new");
    document.querySelector("#rv-section .rv-list")?.insertAdjacentHTML(
      "beforebegin",
      `<p class="rv-thanks">🎉 Cảm ơn bạn! Đánh giá đã được đăng và giúp các bạn sinh viên khác chọn ca phù hợp hơn.</p>`
    );
    first?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function alertInline(msg) {
  document
    .querySelector("#rv-section .rv-list")
    ?.insertAdjacentHTML("beforebegin", `<p class="status-msg is-error">${escapeHtml(msg)}</p>`);
}
