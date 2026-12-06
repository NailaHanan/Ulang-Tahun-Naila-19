const TARGET_DATE = new Date("2026-12-07T00:00:00+07:00").getTime();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const unlockBtn = document.getElementById("unlock-btn");
const gateScreen = document.querySelector(".gate-screen");
const loveSky = document.getElementById("love-sky");
const confettiLayer = document.getElementById("confetti-layer");

const letterStage = document.getElementById("letter-stage");
const envelopeCard = document.getElementById("envelope-card");
const letterPaper = document.getElementById("letter-paper");

const toAlbumBtn = document.getElementById("to-album-btn");
const albumStage = document.getElementById("album-stage");
const albumPhoto = document.getElementById("album-photo");
const albumCaption = document.getElementById("album-caption");
const albumCounter = document.getElementById("album-counter");
const prevPhotoBtn = document.getElementById("prev-photo-btn");
const nextPhotoBtn = document.getElementById("next-photo-btn");

const quizStage = document.getElementById("quiz-stage");
const quizProgress = document.getElementById("quiz-progress");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");

const finaleStage = document.getElementById("finale-stage");
const dateChoices = document.getElementById("date-choices");
const yesDateBtn = document.getElementById("yes-date-btn");
const noDateBtn = document.getElementById("no-date-btn");
const dateResponse = document.getElementById("date-response");
const formalDateLetter = document.getElementById("formal-date-letter");
const exitToHomeBtn = document.getElementById("exit-to-home-btn");

const loveColors = ["#e07a8d", "#f2a58b", "#c95b74", "#f5c2a5", "#b84a68"];

const birthdayThemes = [
  { bg: "linear-gradient(145deg, #f3a683, #cf6a87)", knot: "#cf6a87" },
  { bg: "linear-gradient(145deg, #f7c59f, #d97d64)", knot: "#d97d64" },
  { bg: "linear-gradient(145deg, #e58e9d, #9b4b6e)", knot: "#9b4b6e" },
  { bg: "linear-gradient(145deg, #f5b971, #c46d5e)", knot: "#c46d5e" }
];

const confettiColors = ["#f7c5a8", "#e87a90", "#f9d68a", "#f29cb3", "#ffd8be", "#d86c8a"];

// 5 halaman foto kenangan
const memories = [
  {
    src: "kenangan-1.jpg",
    caption: "Ini pas kita kelas 10 :("
  },
  {
    src: "kenangan-2.jpg",
    caption: "Coba hayooo ini yang pertama atau yang kedua kalinya ?"
  },
  {
    src: "kenangan-3.jpg",
    caption: "KITAAA DULU JADI COUPLE PALING LUCU SEBANJAR !!"
  },
  {
    src: "kenangan-4.jpg",
    caption: "Pas udah mau lulus Kelas 10 :("
  },
  {
    src: "kenangan-5.jpg",
    caption: "Ndut bener bener kangen sama kamu cayang :( even foto sesimpel ini aja bikin gendut nyesel kenapa dulu ga foto mungkin 10, 20, atau 10000 kali !"
  }
];

// 5 soal pilihan ganda (answerIndex: 0 = A, 1 = B, 2 = C, 3 = D)
const quizQuestions = [
  {
    question: "Siapa nama pacar kamu ?",
    options: ["Charis Yusuf Abelard", "Charis Yusuf Abelird", "Charis Yusuf Abelurd", "Charis Yusuf Abelerd"],
    answerIndex: 0
  },
  {
    question: "Apa hadiah ulang tahun yang pacar kamu berikan pertama kali ?",
    options: ["Buket Uang", "Buket Kangkung", "Iphone 15 pro max", "Kulkas 2 lantai"],
    answerIndex: 1
  },
  {
    question: "Masakan apa yang aku pertama kali masakin buat kamu ?",
    options: ["sayur", "Sapi", "ayam", "Udang"],
    answerIndex: 2
  },
  {
    question: "Masakan pertama aku bertepatan dengan momen ?",
    options: ["Jadian", "Proklamasi", "Firtsdate", "Vc pertama"],
    answerIndex: 0
  },
  {
    question: "baju pertama yang kamu beliin buat aku baju apa ?",
    options: ["Baju ML", "Baju Valorant", "Baju PUBG", "Baju FF"],
    answerIndex: 3
  }
];

// Urutan teks penolakan sebelum akhirnya hilang dan menyisakan "Iya" saja
const noPrompts = [
  "yakin engga ?",
  "serius nih ?",
  "kenapa engga ?",
  "harus mauu",
  "kenapa engga ?",
  "harus mauu",
  "kenapa engga ?",
  "harus mauu"
];

let isUnlockedTriggered = false;
let timerId = null;
let currentPhotoIndex = 0;
let currentQuizIndex = 0;
let isQuizLocked = false;
let noClickCount = 0;

// Tombol masuk ke minigame di halaman terakhir album
let startQuizBtn = null;
if (albumStage) {
  const albumBook = albumStage.querySelector(".album-book");
  if (albumBook && !document.getElementById("start-quiz-btn")) {
    const wrap = document.createElement("div");
    wrap.className = "album-finish-wrap";
    startQuizBtn = document.createElement("button");
    startQuizBtn.id = "start-quiz-btn";
    startQuizBtn.type = "button";
    startQuizBtn.className = "next-stage-btn";
    startQuizBtn.textContent = "Mulai Minigame Quiz →";
    startQuizBtn.hidden = true;
    wrap.appendChild(startQuizBtn);
    albumBook.appendChild(wrap);
  }
}

// Tombol lanjut ke surat ajakan date setelah 5 soal quiz benar semua
let toFinaleBtn = null;
if (quizStage) {
  const quizCard = quizStage.querySelector(".quiz-card");
  if (quizCard && !document.getElementById("to-finale-btn")) {
    const wrap = document.createElement("div");
    wrap.className = "quiz-finish-wrap";
    toFinaleBtn = document.createElement("button");
    toFinaleBtn.id = "to-finale-btn";
    toFinaleBtn.type = "button";
    toFinaleBtn.className = "next-stage-btn";
    toFinaleBtn.textContent = "Lanjut ke Surat Terakhir →";
    toFinaleBtn.hidden = true;
    wrap.appendChild(toFinaleBtn);
    quizCard.appendChild(wrap);
  }
}

function formatTwoDigits(num) {
  return String(Math.max(0, num)).padStart(2, "0");
}

function updateCountdown() {
  const now = Date.now();
  const diff = TARGET_DATE - now;

  if (diff <= 0) {
    if (daysEl) daysEl.textContent = "00";
    if (hoursEl) hoursEl.textContent = "00";
    if (minutesEl) minutesEl.textContent = "00";
    if (secondsEl) secondsEl.textContent = "00";

    if (unlockBtn) {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Buka Sekarang";
    }

    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (daysEl) daysEl.textContent = formatTwoDigits(days);
  if (hoursEl) hoursEl.textContent = formatTwoDigits(hours);
  if (minutesEl) minutesEl.textContent = formatTwoDigits(minutes);
  if (secondsEl) secondsEl.textContent = formatTwoDigits(seconds);

  if (unlockBtn) {
    unlockBtn.disabled = true;
    unlockBtn.textContent = "Menunggu 00:00";
  }
}

function spawnLoveBalloon() {
  if (!loveSky) return;

  const balloon = document.createElement("span");
  balloon.className = "love-balloon";

  const size = Math.floor(Math.random() * 14) + 14;
  const left = Math.random() * 92 + 4;
  const duration = (Math.random() * 4 + 5.5).toFixed(1) + "s";
  const drift = (Math.random() * 40 - 20).toFixed(0) + "px";
  const maxOpacity = (Math.random() * 0.25 + 0.3).toFixed(2);
  const color = loveColors[Math.floor(Math.random() * loveColors.length)];

  balloon.style.left = `${left}%`;
  balloon.style.setProperty("--size", `${size}px`);
  balloon.style.setProperty("--duration", duration);
  balloon.style.setProperty("--drift", drift);
  balloon.style.setProperty("--max-opacity", maxOpacity);
  balloon.style.setProperty("--color", color);

  loveSky.appendChild(balloon);

  balloon.addEventListener("animationend", () => {
    balloon.remove();
  });
}

function spawnBirthdayBalloon(customLeft = null) {
  const balloon = document.createElement("div");
  balloon.className = "bday-balloon";
  balloon.textContent = "Happy Birthday";

  const theme = birthdayThemes[Math.floor(Math.random() * birthdayThemes.length)];
  const left = customLeft !== null ? customLeft : Math.random() * 76 + 12;
  const duration = (Math.random() * 1.1 + 3.2).toFixed(1) + "s";
  const drift = (Math.random() * 44 - 22).toFixed(0) + "px";

  balloon.style.left = `${left}%`;
  balloon.style.setProperty("--bday-bg", theme.bg);
  balloon.style.setProperty("--knot-color", theme.knot);
  balloon.style.setProperty("--bday-duration", duration);
  balloon.style.setProperty("--bday-drift", drift);

  document.body.appendChild(balloon);

  balloon.addEventListener("animationend", () => {
    balloon.remove();
  });
}

function spawnConfetti() {
  if (!confettiLayer) return;

  const piece = document.createElement("span");
  piece.className = "confetti-piece";

  const isCircle = Math.random() < 0.25;
  const width = isCircle ? Math.floor(Math.random() * 5) + 7 : Math.floor(Math.random() * 6) + 7;
  const height = isCircle ? width : Math.floor(Math.random() * 8) + 10;
  const radius = isCircle ? "50%" : "3px";
  const left = Math.random() * 100;
  const duration = (Math.random() * 1.1 + 2.0).toFixed(1) + "s";
  const sway = (Math.random() * 60 - 30).toFixed(0) + "px";
  const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];

  piece.style.left = `${left}%`;
  piece.style.setProperty("--confetti-w", `${width}px`);
  piece.style.setProperty("--confetti-h", `${height}px`);
  piece.style.setProperty("--confetti-radius", radius);
  piece.style.setProperty("--confetti-duration", duration);
  piece.style.setProperty("--confetti-sway", sway);
  piece.style.setProperty("--confetti-color", color);

  confettiLayer.appendChild(piece);

  piece.addEventListener("animationend", () => {
    piece.remove();
  });
}

function triggerConfettiBurst() {
  for (let i = 0; i < 36; i++) {
    setTimeout(spawnConfetti, i * 22);
  }

  let waves = 0;
  const confettiWaveId = setInterval(() => {
    for (let j = 0; j < 12; j++) {
      setTimeout(spawnConfetti, j * 25);
    }
    waves += 1;
    if (waves >= 2) {
      clearInterval(confettiWaveId);
    }
  }, 450);
}

function triggerBirthdayCelebration() {
  const positions = [15, 34, 52, 70, 85, 25, 62];
  positions.forEach((pos, index) => {
    setTimeout(() => {
      spawnBirthdayBalloon(pos);
    }, index * 130);
  });

  let extraCount = 0;
  const waveId = setInterval(() => {
    spawnBirthdayBalloon();
    extraCount += 1;
    if (extraCount >= 5) {
      clearInterval(waveId);
    }
  }, 320);

  triggerConfettiBurst();
}

function renderAlbumPage() {
  if (!memories.length) return;
  const item = memories[currentPhotoIndex];

  if (albumPhoto) {
    albumPhoto.src = item.src;
    albumPhoto.alt = item.caption;
  }
  if (albumCaption) {
    albumCaption.textContent = item.caption;
  }
  if (albumCounter) {
    albumCounter.textContent = `${currentPhotoIndex + 1} / ${memories.length}`;
  }
  if (prevPhotoBtn) {
    prevPhotoBtn.disabled = currentPhotoIndex === 0;
  }
  if (nextPhotoBtn) {
    nextPhotoBtn.disabled = currentPhotoIndex === memories.length - 1;
  }
  if (startQuizBtn) {
    startQuizBtn.hidden = currentPhotoIndex !== memories.length - 1;
  }
}

function renderQuizQuestion(resetMessage = "") {
  if (!quizQuestions.length || !quizQuestion || !quizOptions) return;

  isQuizLocked = false;
  const item = quizQuestions[currentQuizIndex];

  if (quizProgress) {
    quizProgress.textContent = `Soal ${currentQuizIndex + 1} / ${quizQuestions.length}`;
  }
  quizQuestion.textContent = item.question;
  if (quizFeedback) {
    quizFeedback.textContent = resetMessage;
  }
  if (toFinaleBtn) {
    toFinaleBtn.hidden = true;
  }

  quizOptions.innerHTML = "";
  const labels = ["A", "B", "C", "D"];

  item.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option-btn";
    btn.textContent = `${labels[idx] || idx + 1}. ${optText}`;
    btn.addEventListener("click", () => handleQuizAnswer(idx));
    quizOptions.appendChild(btn);
  });
}

function handleQuizAnswer(selectedIdx) {
  if (isQuizLocked) return;
  isQuizLocked = true;

  const optionButtons = quizOptions ? quizOptions.querySelectorAll("button") : [];
  optionButtons.forEach((b) => {
    b.disabled = true;
  });

  const currentItem = quizQuestions[currentQuizIndex];

  if (selectedIdx === currentItem.answerIndex) {
    if (currentQuizIndex < quizQuestions.length - 1) {
      if (quizFeedback) {
        quizFeedback.textContent = "Benar! Lanjut ke soal berikutnya...";
      }
      currentQuizIndex += 1;
      setTimeout(() => renderQuizQuestion(""), 550);
    } else {
      if (quizProgress) {
        quizProgress.textContent = `Selesai (${quizQuestions.length} / ${quizQuestions.length})`;
      }
      quizQuestion.textContent = "YEYY BENER SEMUA CAYAANGG";
      if (quizOptions) {
        quizOptions.innerHTML = "";
      }
      if (quizFeedback) {
        quizFeedback.textContent = "YEYYYY BEBE HEBAAT CAYAANG";
      }
      if (toFinaleBtn) {
        toFinaleBtn.hidden = false;
      }
      triggerConfettiBurst();
    }
  } else {
    currentQuizIndex = 0;
    if (quizFeedback) {
      quizFeedback.textContent = "yahh.. salah dong cayaang, bukan itu jawabannyaa";
    }
    setTimeout(() => {
      renderQuizQuestion("ini kita ulang yaa beeyy, ayoo semangaatt !!");
    }, 1100);
  }
}

function moveNoButtonRandomly() {
  if (!noDateBtn || !dateChoices || noDateBtn.hidden) return;

  noDateBtn.classList.add("is-dodging");

  const containerRect = dateChoices.getBoundingClientRect();
  const btnRect = noDateBtn.getBoundingClientRect();

  const maxX = Math.max(10, containerRect.width - btnRect.width - 8);
  const maxY = Math.max(10, containerRect.height - btnRect.height - 8);

  const randomX = Math.floor(Math.random() * maxX);
  const randomY = Math.floor(Math.random() * maxY);

  noDateBtn.style.left = `${randomX}px`;
  noDateBtn.style.top = `${randomY}px`;
}

function handleNoButtonInteraction() {
  if (!noDateBtn || noDateBtn.hidden) return;

  if (noClickCount < noPrompts.length) {
    const nextLabel = noPrompts[noClickCount];
    noDateBtn.textContent = nextLabel;
    noClickCount += 1;

    if (nextLabel === "kenapa engga ?" || nextLabel === "harus mauu") {
      moveNoButtonRandomly();
    }
  } else {
    noDateBtn.hidden = true;
    if (dateResponse) {
      dateResponse.textContent = "Pilihan lainnya udah ilang, tinggal 'Iya' aja nih buat 21 Desember sama Charis!";
    }
  }
}

function resetToMainMenu() {
  isUnlockedTriggered = false;
  currentPhotoIndex = 0;
  currentQuizIndex = 0;
  isQuizLocked = false;
  noClickCount = 0;

  if (finaleStage) finaleStage.hidden = true;
  if (quizStage) quizStage.hidden = true;
  if (albumStage) albumStage.hidden = true;

  if (letterStage) {
    letterStage.classList.remove("is-visible");
  }
  if (envelopeCard) {
    envelopeCard.classList.remove("is-opened");
    envelopeCard.setAttribute("aria-expanded", "false");
  }
  if (letterPaper) {
    letterPaper.hidden = true;
  }

  if (formalDateLetter) {
    formalDateLetter.hidden = true;
  }
  if (dateChoices) {
    dateChoices.hidden = false;
  }
  if (noDateBtn) {
    noDateBtn.hidden = false;
    noDateBtn.textContent = "Tidak";
    noDateBtn.classList.remove("is-dodging");
    noDateBtn.style.left = "";
    noDateBtn.style.top = "";
  }
  if (dateResponse) {
    dateResponse.textContent = "";
  }

  if (gateScreen) {
    gateScreen.style.display = "flex";
    gateScreen.classList.remove("is-exiting");
  }

  if (timerId === null) {
    timerId = setInterval(updateCountdown, 1000);
  }
  updateCountdown();
}

if (noDateBtn) {
  noDateBtn.addEventListener("click", (e) => {
    e.preventDefault();
    handleNoButtonInteraction();
  });

  noDateBtn.addEventListener("mouseenter", () => {
    if (noDateBtn.textContent === "kenapa engga ?" || noDateBtn.textContent === "harus mauu") {
      moveNoButtonRandomly();
    }
  });
}

if (yesDateBtn) {
  yesDateBtn.addEventListener("click", () => {
    if (dateChoices) {
      dateChoices.hidden = true;
    }
    if (dateResponse) {
      dateResponse.textContent = "Sah! Kita resmi yaa buaatt datee di tanggal 21 nantii.. doain yaa kebagian tiketnyaa";
    }
    if (formalDateLetter) {
      formalDateLetter.hidden = false;
    }
    triggerConfettiBurst();
  });
}

if (exitToHomeBtn) {
  exitToHomeBtn.addEventListener("click", () => {
    resetToMainMenu();
  });
}

if (unlockBtn) {
  unlockBtn.addEventListener("click", () => {
    if (unlockBtn.disabled || isUnlockedTriggered) return;
    isUnlockedTriggered = true;

    triggerBirthdayCelebration();

    setTimeout(() => {
      if (gateScreen) {
        gateScreen.classList.add("is-exiting");
        setTimeout(() => {
          gateScreen.style.display = "none";
        }, 400);
      }
    }, 1100);

    if (letterStage) {
      setTimeout(() => {
        letterStage.classList.add("is-visible");
      }, 1550);
    }
  });
}

if (envelopeCard && letterPaper) {
  envelopeCard.addEventListener("click", () => {
    envelopeCard.classList.add("is-opened");
    envelopeCard.setAttribute("aria-expanded", "true");
    letterPaper.hidden = false;
  });
}

if (toAlbumBtn && letterStage && albumStage) {
  toAlbumBtn.addEventListener("click", () => {
    letterStage.style.display = "none";
    albumStage.hidden = false;
    currentPhotoIndex = 0;
    renderAlbumPage();
  });
}

if (prevPhotoBtn) {
  prevPhotoBtn.addEventListener("click", () => {
    if (currentPhotoIndex > 0) {
      currentPhotoIndex -= 1;
      renderAlbumPage();
    }
  });
}

if (nextPhotoBtn) {
  nextPhotoBtn.addEventListener("click", () => {
    if (currentPhotoIndex < memories.length - 1) {
      currentPhotoIndex += 1;
      renderAlbumPage();
    }
  });
}

if (startQuizBtn && albumStage && quizStage) {
  startQuizBtn.addEventListener("click", () => {
    albumStage.hidden = true;
    quizStage.hidden = false;
    currentQuizIndex = 0;
    renderQuizQuestion();
  });
}

if (toFinaleBtn && quizStage && finaleStage) {
  toFinaleBtn.addEventListener("click", () => {
    quizStage.hidden = true;
    finaleStage.hidden = false;
    noClickCount = 0;
    if (dateChoices) {
      dateChoices.hidden = false;
    }
    if (formalDateLetter) {
      formalDateLetter.hidden = true;
    }
    if (noDateBtn) {
      noDateBtn.hidden = false;
      noDateBtn.textContent = "Tidak";
      noDateBtn.classList.remove("is-dodging");
      noDateBtn.style.left = "";
      noDateBtn.style.top = "";
    }
    if (dateResponse) {
      dateResponse.textContent = "";
    }
  });
}

updateCountdown();
timerId = setInterval(updateCountdown, 1000);

for (let i = 0; i < 4; i++) {
  setTimeout(spawnLoveBalloon, i * 250);
}
setInterval(spawnLoveBalloon, 850);