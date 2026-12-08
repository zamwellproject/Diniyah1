(function () {
  const SUBJECTS = [
    window.SUBJECT_AQIDAH,
    window.SUBJECT_ARABIC,
    window.SUBJECT_NAHWU,
    window.SUBJECT_SHOROF
  ];

  const ARABIC_LETTERS = ["أ", "ب", "ج", "د"];

  const state = {
    subjectIdx: 0,
    chapterIdx: 0, // -1 berarti mode gabungan semua bab
    mode: "summary", // "summary" | "quiz" | "result"
    slideIdx: 0,
    questions: [],
    answers: {},
    reviewFilter: "all"
  };

  // DOM References
  const el = {
    subjectTabs: document.getElementById("subjectTabs"),
    currentSubjectTitle: document.getElementById("currentSubjectTitle"),
    currentSubjectMeta: document.getElementById("currentSubjectMeta"),
    chapterList: document.getElementById("chapterList"),
    btnAllChapters: document.getElementById("btnAllChapters"),
    tabSummary: document.getElementById("tabSummary"),
    tabQuiz: document.getElementById("tabQuiz"),
    stageMeta: document.getElementById("stageMeta"),
    summaryView: document.getElementById("summaryView"),
    quizView: document.getElementById("quizView"),
    resultView: document.getElementById("resultView"),
    summaryBadge: document.getElementById("summaryBadge"),
    summaryTitleAr: document.getElementById("summaryTitleAr"),
    summaryTitleId: document.getElementById("summaryTitleId"),
    summaryContent: document.getElementById("summaryContent"),
    btnStartChapterQuiz: document.getElementById("btnStartChapterQuiz"),
    progressLabel: document.getElementById("progressLabel"),
    answeredLabel: document.getElementById("answeredLabel"),
    progressFill: document.getElementById("progressFill"),
    sliderViewport: document.getElementById("sliderViewport"),
    sliderTrack: document.getElementById("sliderTrack"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    dotStrip: document.getElementById("dotStrip"),
    scorePercent: document.getElementById("scorePercent"),
    scoreFraction: document.getElementById("scoreFraction"),
    resultHeading: document.getElementById("resultHeading"),
    resultDescription: document.getElementById("resultDescription"),
    btnRetryQuiz: document.getElementById("btnRetryQuiz"),
    btnBackToSummary: document.getElementById("btnBackToSummary"),
    reviewList: document.getElementById("reviewList")
  };

  function getSubject() {
    return SUBJECTS[state.subjectIdx];
  }

  function renderSubjectTabs() {
    if (!el.subjectTabs) return;
    el.subjectTabs.innerHTML = SUBJECTS.map((sub, idx) => `
      <button type="button" class="subject-tab ${idx === state.subjectIdx ? "active" : ""}" data-sub="${idx}">
        ${sub.name}
      </button>
    `).join("");
  }

  function renderSidebar() {
    const sub = getSubject();
    if (!sub) return;
    const totalQ = sub.chapters.reduce((acc, ch) => acc + ch.questions.length, 0);
    el.currentSubjectTitle.textContent = `${sub.name}`;
    el.currentSubjectMeta.textContent = `${sub.chapters.length} Materi · ${totalQ} Soal`;

    el.chapterList.innerHTML = sub.chapters.map((ch, idx) => `
      <li>
        <button type="button" class="chapter-item ${state.chapterIdx === idx ? "active" : ""}" data-ch="${idx}">
          <span class="ch-num">${ch.num} · ${ch.questions.length} Soal</span>
          <span class="ch-ar" lang="ar">${ch.titleAr}</span>
          <span class="ch-title">${ch.titleId}</span>
        </button>
      </li>
    `).join("");

    el.btnAllChapters.classList.toggle("btn-primary", state.chapterIdx === -1);
    el.btnAllChapters.classList.toggle("btn-secondary", state.chapterIdx !== -1);
  }

  function switchView(mode) {
    state.mode = mode;
    el.tabSummary.classList.toggle("active", mode === "summary");
    el.tabQuiz.classList.toggle("active", mode === "quiz" || mode === "result");

    el.summaryView.classList.toggle("active", mode === "summary");
    el.quizView.classList.toggle("active", mode === "quiz");
    el.resultView.classList.toggle("active", mode === "result");
  }

  function renderSummary() {
    const sub = getSubject();
    const chIdx = state.chapterIdx === -1 ? 0 : state.chapterIdx;
    state.chapterIdx = chIdx;
    const ch = sub.chapters[chIdx];

    el.stageMeta.textContent = `${sub.name} — ${ch.num}`;
    el.summaryBadge.textContent = `${sub.name} · ${ch.num}`;
    el.summaryTitleAr.textContent = ch.titleAr;
    el.summaryTitleId.textContent = ch.titleId;

    el.summaryContent.innerHTML = ch.summary.map(sec => `
      <div class="summary-section">
        <h5>${sec.heading}</h5>
        ${sec.text ? `<p>${sec.text}</p>` : ""}
        ${sec.quoteAr ? `<div class="summary-ar-quote" lang="ar">${sec.quoteAr}</div>` : ""}
        ${sec.items ? `<ul class="summary-list">${sec.items.map(i => `<li>${i}</li>`).join("")}</ul>` : ""}
      </div>
    `).join("");

    renderSidebar();
    switchView("summary");
  }

  function prepareQuizQuestions() {
    const sub = getSubject();
    if (state.chapterIdx === -1) {
      state.questions = sub.chapters.flatMap(ch =>
        ch.questions.map(q => ({ ...q, chapterLabel: `${ch.num}: ${ch.titleId}` }))
      );
      el.stageMeta.textContent = `${sub.name} — Latihan Gabungan (${state.questions.length} Soal)`;
    } else {
      const ch = sub.chapters[state.chapterIdx];
      state.questions = ch.questions.map(q => ({ ...q, chapterLabel: ch.num }));
      el.stageMeta.textContent = `${sub.name} — ${ch.num} (${state.questions.length} Soal)`;
    }
    state.slideIdx = 0;
    state.answers = {};
  }

  function renderQuizDeck() {
    el.sliderTrack.innerHTML = state.questions.map((item, qIdx) => `
      <div class="quiz-slide">
        <div class="slide-top">
          <span class="badge">Soal ${qIdx + 1} / ${state.questions.length}</span>
          <span class="slide-chapter-tag">${item.chapterLabel}</span>
        </div>
        <div class="question-box" lang="ar">${item.q}</div>
        <div class="options-grid">
          ${item.opts.map((optText, optIdx) => `
            <button type="button" class="option-btn" data-q="${qIdx}" data-opt="${optIdx}">
              <span class="option-letter">${ARABIC_LETTERS[optIdx]}</span>
              <span class="option-text" lang="ar">${optText}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `).join("");

    el.dotStrip.innerHTML = state.questions.map((_, idx) => `
      <button type="button" class="slide-dot" data-dot="${idx}" aria-label="Ke soal ${idx + 1}"></button>
    `).join("");

    updateSlidePosition();
    switchView("quiz");
  }

  function updateSlidePosition() {
    const total = state.questions.length;
    const current = state.slideIdx;
    const answeredCount = Object.keys(state.answers).length;

    el.sliderTrack.style.transform = `translateX(-${current * 100}%)`;
    el.progressLabel.textContent = `Soal ${current + 1} dari ${total}`;
    el.answeredLabel.textContent = `Terjawab: ${answeredCount} dari ${total}`;
    el.progressFill.style.width = `${((current + 1) / total) * 100}%`;

    el.btnPrev.disabled = current === 0;
    el.btnNext.textContent = current === total - 1 ? "Selesai & Lihat Hasil" : "Selanjutnya";

    el.sliderTrack.querySelectorAll(".option-btn").forEach(btn => {
      const q = Number(btn.dataset.q);
      const opt = Number(btn.dataset.opt);
      btn.classList.toggle("selected", state.answers[q] === opt);
    });

    el.dotStrip.querySelectorAll(".slide-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === current);
      dot.classList.toggle("answered", state.answers[idx] !== undefined);
    });
  }

  function renderResults() {
    const total = state.questions.length;
    let correctCount = 0;

    state.questions.forEach((item, idx) => {
      if (state.answers[idx] === item.ans) correctCount++;
    });

    const pct = Math.round((correctCount / total) * 100);
    el.scorePercent.textContent = `${pct}%`;
    el.scoreFraction.textContent = `${correctCount} / ${total} Benar`;

    if (pct >= 85) {
      el.resultHeading.textContent = "Penguasaan Materi Sangat Baik";
      el.resultDescription.textContent = "Mayoritas kaidah dan dalil telah dikuasai dengan tepat. Pertahankan ketelitian pada setiap harakat dan istilah.";
    } else if (pct >= 65) {
      el.resultHeading.textContent = "Pemahaman Cukup Baik";
      el.resultDescription.textContent = "Sebagian besar konsep sudah dipahami. Tinjau kembali butir soal yang masih keliru pada daftar evaluasi di bawah.";
    } else {
      el.resultHeading.textContent = "Perlu Pendalaman Materi";
      el.resultDescription.textContent = "Disarankan membaca kembali ringkasan bab sebelum mengulang latihan soal agar kaidah lebih melekat.";
    }

    state.reviewFilter = "all";
    document.querySelectorAll(".filter-chip").forEach(c => {
      c.classList.toggle("active", c.dataset.filter === "all");
    });

    renderReviewList();
    switchView("result");
  }

  function renderReviewList() {
    el.reviewList.innerHTML = state.questions.map((item, idx) => {
      const userAns = state.answers[idx];
      const isCorrect = userAns === item.ans;

      if (state.reviewFilter === "wrong" && isCorrect) return "";
      if (state.reviewFilter === "correct" && !isCorrect) return "";

      const userText = userAns !== undefined
        ? `${ARABIC_LETTERS[userAns]}. ${item.opts[userAns]}`
        : "Tidak dijawab";
      const keyText = `${ARABIC_LETTERS[item.ans]}. ${item.opts[item.ans]}`;

      return `
        <article class="review-card ${isCorrect ? "is-correct" : "is-wrong"}">
          <div class="review-card-head">
            <span class="slide-chapter-tag">Soal ${idx + 1} · ${item.chapterLabel}</span>
            <span class="status-pill ${isCorrect ? "correct" : "wrong"}">
              ${isCorrect ? "Jawaban Tepat" : "Perlu Perbaikan"}
            </span>
          </div>
          <div class="review-question" lang="ar">${item.q}</div>
          <div class="review-answers">
            <div class="ans-box ${isCorrect ? "" : "user-wrong"}">
              <label>Jawaban Anda</label>
              <div class="ar-val" lang="ar">${userText}</div>
            </div>
            <div class="ans-box key-right">
              <label>Kunci Jawaban</label>
              <div class="ar-val" lang="ar">${keyText}</div>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  // Event Listeners dengan dukungan sentuh iPad (click & touchend)
  if (el.subjectTabs) {
    el.subjectTabs.addEventListener("click", e => {
      const tab = e.target.closest(".subject-tab");
      if (!tab) return;
      state.subjectIdx = Number(tab.dataset.sub);
      state.chapterIdx = 0;
      renderSubjectTabs();
      renderSummary();
    });
  }

  if (el.chapterList) {
    el.chapterList.addEventListener("click", e => {
      const btn = e.target.closest(".chapter-item");
      if (!btn) return;
      state.chapterIdx = Number(btn.dataset.ch);
      renderSummary();
    });
  }

  if (el.btnAllChapters) {
    el.btnAllChapters.addEventListener("click", () => {
      state.chapterIdx = -1;
      renderSidebar();
      prepareQuizQuestions();
      renderQuizDeck();
    });
  }

  if (el.tabSummary) {
    el.tabSummary.addEventListener("click", () => {
      renderSummary();
    });
  }

  if (el.tabQuiz) {
    el.tabQuiz.addEventListener("click", () => {
      prepareQuizQuestions();
      renderQuizDeck();
    });
  }

  if (el.btnStartChapterQuiz) {
    el.btnStartChapterQuiz.addEventListener("click", () => {
      prepareQuizQuestions();
      renderQuizDeck();
    });
  }

  if (el.sliderTrack) {
    el.sliderTrack.addEventListener("click", e => {
      const optBtn = e.target.closest(".option-btn");
      if (!optBtn) return;
      const qIdx = Number(optBtn.dataset.q);
      const optIdx = Number(optBtn.dataset.opt);
      state.answers[qIdx] = optIdx;
      updateSlidePosition();
    });
  }

  if (el.btnPrev) {
    el.btnPrev.addEventListener("click", () => {
      if (state.slideIdx > 0) {
        state.slideIdx--;
        updateSlidePosition();
      }
    });
  }

  if (el.btnNext) {
    el.btnNext.addEventListener("click", () => {
      if (state.slideIdx < state.questions.length - 1) {
        state.slideIdx++;
        updateSlidePosition();
      } else {
        renderResults();
      }
    });
  }

  if (el.dotStrip) {
    el.dotStrip.addEventListener("click", e => {
      const dot = e.target.closest(".slide-dot");
      if (!dot) return;
      state.slideIdx = Number(dot.dataset.dot);
      updateSlidePosition();
    });
  }

  // Touch Swipe Gesture Support untuk iPad
  let touchStartX = 0;
  if (el.sliderViewport) {
    el.sliderViewport.addEventListener("touchstart", e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    el.sliderViewport.addEventListener("touchend", e => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 48) {
        if (diff > 0 && state.slideIdx < state.questions.length - 1) {
          state.slideIdx++;
          updateSlidePosition();
        } else if (diff < 0 && state.slideIdx > 0) {
          state.slideIdx--;
          updateSlidePosition();
        }
      }
    }, { passive: true });
  }

  if (el.btnRetryQuiz) {
    el.btnRetryQuiz.addEventListener("click", () => {
      prepareQuizQuestions();
      renderQuizDeck();
    });
  }

  if (el.btnBackToSummary) {
    el.btnBackToSummary.addEventListener("click", () => {
      renderSummary();
    });
  }

  document.querySelectorAll(".filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      state.reviewFilter = chip.dataset.filter;
      document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      renderReviewList();
    });
  });

  // Inisialisasi Pertama
  renderSubjectTabs();
  renderSummary();
})();
