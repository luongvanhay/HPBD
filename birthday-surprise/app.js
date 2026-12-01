import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const firebaseConfigReady = ["apiKey", "projectId", "appId"].every((key) => {
  const value = firebaseConfig[key];
  return (
    typeof value === "string" &&
    value.trim() !== "" &&
    !/your_|replace_me|placeholder|example/i.test(value)
  );
});

const questions = [
  // Edit the proposal text and answer choices here.
  {
    id: "proposal",
    kicker: "LỜI NGỎ",
    title: "Asii pàaaaa ngại quá!",
    help: [
      {
        text: "Hôm nay là một ngày thật đặc biệt, và Hay cũng có một điều muốn chân thành nói với Huyền. Nhân dịp tuổi mới, Hay mong Huyền có thể cho Hay thêm một cơ hội nhé. Thật lòng mà nói, Hay vẫn còn thương Huyền rất nhiều và tình cảm ấy chưa từng dễ dàng thay đổi. Hay muốn được một lần nữa quan tâm, yêu thương, chăm sóc và đồng hành cùng Huyền bằng tất cả sự chân thành và nghiêm túc của mình.",
      },
      {
        text: "Hay biết rằng chúng ta đang sống ở hai thành phố khác nhau, khoảng cách địa lý có thể khiến mọi thứ trở nên khó khăn, nhưng nếu Huyền không ngại khoảng cách ấy, Hay vẫn muốn cố gắng để cả hai có thể gần nhau hơn. Hay không mong mọi thứ phải hoàn hảo, chỉ mong chúng ta có thể cho nhau một cơ hội để bắt đầu lại, cùng nhau vun đắp một tình cảm đẹp hơn.",
      },
      {
        text: "Và nếu Huyền vẫn chưa có người thương, trong tim vẫn còn chỗ dành cho Hay, thì hãy cho Hay cơ hội được yêu Huyền thêm một lần nữa nhé.",
      },
      { text: "HUYỀN ĐỒNG Ý LÀM NGƯỜI YÊU CỦA HAY NHÉ! ❤️", emphasis: true },
    ],
    options: [
      ["❤️", "Em đồng ý"],
      ["🥹", "Không"],
    ],
  },
];
const startBtn = document.querySelector("#startBtn"),
  pageShell = document.querySelector(".page-shell"),
  hero = document.querySelector(".hero"),
  codeCard = document.querySelector("#codeCard"),
  codeForm = document.querySelector("#codeForm"),
  giftCode = document.querySelector("#giftCode"),
  codeError = document.querySelector("#codeError"),
  celebration = document.querySelector("#celebration"),
  quizCard = document.querySelector("#quizCard");
const countdownNumber = document.querySelector("#countdownNumber"),
  birthdayIntro = document.querySelector("#birthdayIntro"),
  birthdayMessage = document.querySelector("#birthdayMessage"),
  birthdayAge = document.querySelector("#birthdayAge"),
  birthdayDate = document.querySelector("#birthdayDate"),
  continueBtn = document.querySelector("#continueBtn");
const privacyNotice = document.querySelector("#privacyNotice"),
  privacyCancelBtn = document.querySelector("#privacyCancelBtn"),
  privacyContinueBtn = document.querySelector("#privacyContinueBtn");
let proceedingFromPrivacyNotice = false;
const birthdayCopy = document.querySelector("#birthdayCopy");
const birthdayCardPaper = document.querySelector(".birthday-card-paper");
const closeLetterBtn = document.querySelector("#closeLetterBtn");
const reopenLetterBtn = document.querySelector("#reopenLetterBtn");
birthdayCardPaper.append(continueBtn);
birthdayCopy.addEventListener("animationstart", (event) => {
  if (!event.target.classList.contains("birthday-word")) return;
  const paper = birthdayCardPaper;
  const box = paper.getBoundingClientRect();
  const word = event.target.getBoundingClientRect();
  const visibleBottom = box.bottom - 28;
  if (word.bottom > visibleBottom)
    paper.scrollTop += word.bottom - visibleBottom;
});
const birthdayAudio = document.querySelector("#birthdayAudio"),
  musicToggle = document.querySelector("#musicToggle"),
  musicToggleLabel = document.querySelector("#musicToggleLabel");
const responseMusic = {
  "Em đồng ý": "../music/anhyeuem.mp3",
  Không: "../music/tuchoi.mp3",
};
const secondaryBirthdayPhotos = [
  "../images/anhphu.jpg",
  ...Array.from({ length: 18 }, (_, index) => `../images/phu${index + 1}.jpg`),
];
const questionArea = document.querySelector("#questionArea"),
  nextBtn = document.querySelector("#nextBtn"),
  backBtn = document.querySelector("#backBtn");
let step = 0,
  answers = {},
  musicPausedByUser = false,
  proposalRevealFrame = 0;

function hasResponse() {
  return (
    Boolean(answers.proposal) ||
    (typeof answers.note === "string" && answers.note.trim().length > 0)
  );
}

function revealProposalMessage(message, element, onComplete) {
  const isParagraphMessage = Array.isArray(message),
    paragraphs = (isParagraphMessage ? message : [{ text: message }]).map(
      ({ text, emphasis }) => {
        const paragraph = isParagraphMessage
          ? document.createElement("p")
          : null;
        if (paragraph) {
          paragraph.className = "question-message-paragraph";
          paragraph.hidden = true;
        }
        const textContainer = emphasis
          ? document.createElement("strong")
          : paragraph || element;
        if (emphasis) paragraph.append(textContainer);
        const textNode = document.createTextNode("");
        textContainer.append(textNode);
        if (paragraph) element.append(paragraph);
        return { characters: Array.from(text), paragraph, textNode };
      },
    );
  const characters = paragraphs.flatMap((paragraph) => paragraph.characters);
  element.setAttribute(
    "aria-label",
    paragraphs.map((paragraph) => paragraph.characters.join("")).join("\n\n"),
  );

  const showCharacters = (count) => {
    let remaining = count,
      latestVisibleElement = null;
    paragraphs.forEach(
      ({ characters: paragraphCharacters, paragraph, textNode }) => {
        const visibleCount = Math.min(remaining, paragraphCharacters.length);
        textNode.textContent = paragraphCharacters
          .slice(0, visibleCount)
          .join("");
        if (paragraph) paragraph.hidden = visibleCount === 0;
        if (visibleCount > 0) latestVisibleElement = paragraph || element;
        remaining -= visibleCount;
      },
    );
    if (latestVisibleElement) {
      const containerBottom = questionArea.getBoundingClientRect().bottom,
        elementBottom = latestVisibleElement.getBoundingClientRect().bottom;
      if (elementBottom > containerBottom)
        questionArea.scrollTop += elementBottom - containerBottom + 12;
    }
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showCharacters(characters.length);
    onComplete();
    return;
  }

  let visibleCount = 0,
    elapsed = 0,
    previousFrame = null;
  const characterDelay = 75;
  const revealNextCharacters = (timestamp) => {
    if (previousFrame !== null) elapsed += timestamp - previousFrame;
    previousFrame = timestamp;

    const count = Math.floor(elapsed / characterDelay);
    if (count > 0) {
      visibleCount = Math.min(visibleCount + count, characters.length);
      elapsed -= count * characterDelay;
      showCharacters(visibleCount);
    }

    if (visibleCount < characters.length) {
      proposalRevealFrame = requestAnimationFrame(revealNextCharacters);
    } else {
      proposalRevealFrame = 0;
      onComplete();
    }
  };

  proposalRevealFrame = requestAnimationFrame(revealNextCharacters);
}

questionArea.addEventListener("focusin", (event) => {
  if (event.target.matches("input, textarea")) resumeResponseMusic();
});
window.addEventListener("focus", resumeResponseMusic);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) resumeResponseMusic();
});

startBtn.addEventListener("click", () => {
  hero.classList.add("hidden");
  pageShell.classList.add("code-entry-mode");
  codeCard.classList.remove("hidden");
  giftCode.focus();
});
codeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (giftCode.value !== "021206") {
    codeError.textContent = "MÃ£ chÆ°a Ä‘Ãºng. HÃ£y thá»­ láº¡i nhÃ©.";
    giftCode.setAttribute("aria-invalid", "true");
    giftCode.focus();
    return;
  }
  codeError.textContent = "";
  giftCode.removeAttribute("aria-invalid");
  pageShell.classList.remove("code-entry-mode");
  codeCard.classList.add("hidden");
  beginCelebration();
});
giftCode.addEventListener("input", () => {
  giftCode.value = giftCode.value.replace(/\D/g, "").slice(0, 6);
  codeError.textContent = "";
  giftCode.removeAttribute("aria-invalid");
});
function beginCelebration() {
  celebration.classList.remove("hidden");
  celebration.classList.add("countdown-mode");
  musicToggle.hidden = true;
  const photoStream = document.querySelector("#photoStream");
  photoStream.replaceChildren();
  // Duplicate the secondary photos so a fresh stream keeps rising across the full screen.
  [
    ...secondaryBirthdayPhotos,
    ...secondaryBirthdayPhotos,
    ...secondaryBirthdayPhotos,
  ].forEach((src, index) => {
    const photo = document.createElement("img");
    photo.className = "floating-photo";
    photo.src = src;
    photo.alt = "";
    photo.onerror = () => photo.remove();
    photo.style.left = `${4 + Math.random() * 88}%`;
    photo.style.setProperty("--photo-size", `${54 + Math.random() * 46}px`);
    photo.style.animationDelay = `-${Math.random() * 16}s`;
    photo.style.animationDuration = `${11 + Math.random() * 9}s`;
    photo.style.setProperty("--sway", `${-24 + Math.random() * 48}px`);
    photoStream.append(photo);
  });
  const heartStream = document.querySelector("#birthdayWordStream");
  heartStream.replaceChildren();
  for (let index = 0; index < 10; index++) {
    const heart = document.createElement("span");
    heart.className = "birthday-heart";
    heart.textContent = "♥";
    heart.style.left = `${5 + Math.random() * 90}%`;
    heart.style.top = `${8 + Math.random() * 78}%`;
    heart.style.setProperty(
      "--heart-rotation",
      `${-18 + Math.random() * 36}deg`,
    );
    heart.style.animationDelay = `-${Math.random() * 4.5}s`;
    heartStream.append(heart);
  }
  const floatingGreetings = [
    ["Happy", 22, 24],
    ["Birthday", 76, 35],
    ["Huyền xinh iu", 27, 51],
    ["Happy", 74, 66],
    ["Birthday", 28, 81],
    ["Huyền xinh iu", 73, 21],
    ["Happy", 50, 43],
    ["Birthday", 50, 77],
    ["Huyền xinh iu", 50, 59],
  ];
  floatingGreetings.forEach(([text, left, top], index) => {
    const word = document.createElement("span");
    word.className = "celebration-floating-word";
    word.textContent = text;
    word.style.left = `${left}%`;
    word.style.top = `${top}%`;
    word.style.animationDelay = `${index * 0.7}s`;
    heartStream.append(word);
  });
  const starField = document.querySelector("#starField");
  starField.replaceChildren();
  for (let i = 0; i < 700; i++) {
    const star = document.createElement("span");
    star.className = "space-star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.setProperty("--star-size", `${0.6 + Math.random() * 1.1}px`);
    star.style.animationDelay = `-${Math.random() * 5}s`;
    star.style.animationDuration = `${2 + Math.random() * 4}s`;
    starField.append(star);
  }
  let count = 3;
  const tick = () => {
    if (count > 1) {
      count--;
      countdownNumber.textContent = String(count);
      setTimeout(tick, 1000);
      return;
    }
    countdownNumber.classList.add("hidden");
    celebration.classList.remove("countdown-mode");
    birthdayAudio
      .play()
      .then(() => setMusicState(true))
      .catch(() => {});
    if (birthdayAudio.readyState >= 2) musicToggle.hidden = false;
    window.setTimeout(() => {
      birthdayIntro.classList.remove("hidden");
      window.setTimeout(() => {
        birthdayIntro.classList.add("hidden");
        showBirthdayMessage();
      }, 2700);
    }, 20000);
  };
  window.setTimeout(tick, 1000);
}
function showBirthdayMessage() {
  birthdayIntro.classList.add("hidden");
  birthdayMessage.classList.remove("hidden");
  const greetingDuration = revealBirthdayMessage();
  window.setTimeout(() => {
    birthdayMessage.classList.add("compact");
    birthdayCardPaper.scrollTop = 0;
  }, greetingDuration);
  window.setTimeout(() => {
    if (birthdayAge) birthdayAge.classList.remove("hidden");
    if (birthdayDate) birthdayDate.classList.remove("hidden");
  }, greetingDuration + 250);
  window.setTimeout(() => {
    continueBtn.classList.remove("hidden");
    requestAnimationFrame(fitBirthdayMessage);
  }, greetingDuration + 1500);
}
function fitBirthdayMessage() {
  const isMobile = window.matchMedia("(max-width: 760px)").matches;
  const minFontSize = isMobile ? 9 : 10;
  let fontSize = isMobile ? 12 : 14;
  birthdayCopy.style.fontSize = `${fontSize}px`;
  birthdayCardPaper.scrollTop = 0;
  while (
    birthdayCardPaper.scrollHeight > birthdayCardPaper.clientHeight + 1 &&
    fontSize > minFontSize
  ) {
    fontSize = Math.max(minFontSize, fontSize - 0.25);
    birthdayCopy.style.fontSize = `${fontSize}px`;
  }
  birthdayCardPaper.style.overflowY =
    birthdayCardPaper.scrollHeight <= birthdayCardPaper.clientHeight + 1
      ? "hidden"
      : "auto";
  birthdayCardPaper.scrollTop = 0;
}
function revealBirthdayMessage() {
  const paragraphs = [
    "Chúc mừng sinh nhật công chúa nhé! Vậy là bạn đã chính thức bước sang tuổi 20 – một cột mốc thật đẹp, mở ra hành trình mới với nhiều điều thú vị đang chờ phía trước.",
    "Chúc bạn tuổi mới luôn xinh đẹp, vui vẻ, tự tin và rạng rỡ. Mong mọi ước mơ, dự định của bạn đều sớm trở thành hiện thực; mọi nỗ lực đều được đền đáp xứng đáng và những điều tốt đẹp nhất sẽ luôn tìm đến bạn.",
    "Hy vọng dù cuộc sống có đôi lúc khó khăn hay mệt mỏi, bạn vẫn luôn mạnh mẽ, lạc quan và giữ được nụ cười đáng yêu của mình. Mong bạn gặp được thật nhiều người tốt, có thêm những trải nghiệm đáng nhớ và luôn được yêu thương, trân trọng.",
    "Tuổi 20 chỉ đến một lần, hãy cứ sống hết mình, làm những điều mình thích và tạo nên một thanh xuân thật rực rỡ nhé!",
    "Chúc công chúa một tuổi mới bình an, hạnh phúc, may mắn và luôn tỏa sáng theo cách riêng của mình! 🎂🌷✨",
  ];
  birthdayCopy.replaceChildren();
  let wordIndex = 0;
  const wordDelay = 130;
  for (const [paragraphIndex, text] of paragraphs.entries()) {
    const paragraph = document.createElement("p");
    paragraph.className = "birthday-paragraph";
    if (paragraphIndex === paragraphs.length - 1)
      paragraph.classList.add("birthday-closing");
    for (const word of text.split(/\s+/u)) {
      const span = document.createElement("span");
      span.className = "birthday-word";
      span.textContent = word;
      span.style.animationDelay = `${wordIndex * wordDelay}ms`;
      paragraph.append(span);
      wordIndex++;
    }
    birthdayCopy.append(paragraph);
  }
  return wordIndex * wordDelay + 650;
}
function setMusicState(isPlaying) {
  musicToggleLabel.textContent = isPlaying ? "Tắt nhạc" : "Bật nhạc";
  musicToggle.setAttribute("aria-label", isPlaying ? "Tắt nhạc" : "Bật nhạc");
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.classList.toggle("is-muted", !isPlaying);
}
async function playResponseMusic(choice) {
  const source = responseMusic[choice];
  if (!source) return;
  if (birthdayAudio.getAttribute("src") !== source) {
    birthdayAudio.pause();
    birthdayAudio.src = source;
    birthdayAudio.load();
  }
  birthdayAudio.loop = true;
  try {
    await birthdayAudio.play();
    musicToggle.hidden = false;
  } catch (error) {
    console.error(`Không thể phát nhạc ${source}:`, error);
  }
}
function resumeResponseMusic() {
  const choice = answers.proposal;
  if (choice && !musicPausedByUser) void playResponseMusic(choice);
}
closeLetterBtn.addEventListener("click", () => {
  birthdayMessage.classList.add("hidden");
  birthdayIntro.classList.add("ready");
  birthdayIntro.classList.remove("hidden");
  reopenLetterBtn.classList.remove("hidden");
  reopenLetterBtn.focus();
});
reopenLetterBtn.addEventListener("click", () => {
  birthdayIntro.classList.add("hidden");
  birthdayMessage.classList.remove("hidden");
  birthdayCardPaper.scrollTop = 0;
  closeLetterBtn.focus();
});
birthdayAudio.addEventListener("canplay", () => {
  if (!celebration.classList.contains("countdown-mode"))
    musicToggle.hidden = false;
});
birthdayAudio.addEventListener("error", () => {
  musicToggle.hidden = true;
});
birthdayAudio.addEventListener("play", () => setMusicState(true));
birthdayAudio.addEventListener("pause", () => setMusicState(false));
musicToggle.addEventListener("click", async () => {
  if (birthdayAudio.paused) {
    musicPausedByUser = false;
    if (answers.proposal) {
      await playResponseMusic(answers.proposal);
    } else {
      try {
        await birthdayAudio.play();
      } catch (error) {
        console.error("Không thể phát nhạc:", error);
      }
    }
  } else {
    musicPausedByUser = true;
    birthdayAudio.pause();
  }
});
function openProposal() {
  quizCard.querySelector(".progress-row").append(musicToggle);
  musicToggle.hidden = false;
  if (!musicPausedByUser && answers.proposal) {
    resumeResponseMusic();
  } else if (!musicPausedByUser && birthdayAudio.paused) {
    birthdayAudio
      .play()
      .catch((error) => console.error("Không thể tiếp tục phát nhạc:", error));
  }
  celebration.classList.add("hidden");
  quizCard.classList.remove("hidden");
  document.body.classList.add("quiz-active");
  render();
}
continueBtn.addEventListener("click", () => {
  proceedingFromPrivacyNotice = false;
  privacyNotice.showModal();
  privacyContinueBtn.focus();
});
privacyCancelBtn.addEventListener("click", () => privacyNotice.close());
privacyContinueBtn.addEventListener("click", () => {
  proceedingFromPrivacyNotice = true;
  privacyNotice.close();
  openProposal();
});
privacyNotice.addEventListener("close", () => {
  if (proceedingFromPrivacyNotice) {
    proceedingFromPrivacyNotice = false;
    nextBtn.focus();
  } else continueBtn.focus();
});
function render() {
  if (proposalRevealFrame) cancelAnimationFrame(proposalRevealFrame);
  proposalRevealFrame = 0;
  backBtn.classList.remove("hidden");
  nextBtn.classList.remove("hidden");
  const q = questions[step],
    pct = Math.round(((step + 1) / questions.length) * 100);
  document.querySelector("#stepLabel").textContent =
    q.kicker || `Câu ${step + 1}`;
  document.querySelector("#progressPercent").textContent = "02/12";
  document.querySelector("#progressBar").style.width = `${pct}%`;
  backBtn.disabled = false;
  nextBtn.textContent =
    step === questions.length - 1 ? "Gửi câu trả lời ♥" : "Tiếp tục →";
  if (q.freeText) {
    questionArea.innerHTML = `<div class="question-kicker">Một lời nhắn nhỏ</div><h2 class="question-title">${q.title}</h2><p class="question-help">${q.help}</p><label class="field-label" for="messageAnswer">Lời nhắn của bạn</label><textarea class="text-answer" id="messageAnswer" maxlength="1200" placeholder="Viết lời nhắn ở đây..."></textarea>`;
    const area = document.querySelector("#messageAnswer");
    area.value = answers[q.id] || "";
    area.addEventListener("input", () => {
      answers[q.id] = area.value;
      nextBtn.disabled = false;
    });
    nextBtn.disabled = false;
  } else {
    const choices = q.options
      .map(
        ([emoji, label]) =>
          `<button class="choice ${answers[q.id] === label ? "selected" : ""}" data-value="${label}"><span class="emoji" aria-hidden="true">${emoji}</span><span class="choice-label">${label}</span><span class="choice-arrow" aria-hidden="true">›</span></button>`,
      )
      .join("");
    questionArea.innerHTML = `
      <div class="question-overline">✦ A LITTLE MESSAGE FOR YOU ✦</div>
      <h2 class="question-title" id="proposalTitle"></h2>
      <div class="question-letter">
        <div class="question-letter-label">GỬI HUYỀN ♡</div>
        <div class="question-help" id="proposalMessage"></div>
      </div>
      <div class="proposal-response hidden" id="proposalResponse">
        <p class="question-prompt">Huyền chọn đyyy 💗</p>
        <div class="choices">${choices}</div>
        <div class="proposal-note">
          <label for="proposalNote">
            Câu trả lời khác hoặc điều muốn nói.
          </label>
          <textarea class="text-answer" id="proposalNote" maxlength="500" rows="3" placeholder="Mời công chúa nhập..."></textarea>
        </div>
      </div>
    `;
    const title = questionArea.querySelector("#proposalTitle"),
      message = questionArea.querySelector("#proposalMessage"),
      responsePanel = questionArea.querySelector("#proposalResponse");
    const noteInput = questionArea.querySelector("#proposalNote");
    noteInput.value = answers.note || "";
    answers.note = noteInput.value;
    noteInput.addEventListener("input", () => {
      answers.note = noteInput.value;
      nextBtn.disabled = !hasResponse();
    });
    nextBtn.disabled = !hasResponse();
    backBtn.classList.add("hidden");
    nextBtn.classList.add("hidden");
    revealProposalMessage(q.title, title, () => {
      revealProposalMessage(q.help, message, () => {
        responsePanel.classList.remove("hidden");
        backBtn.classList.remove("hidden");
        nextBtn.classList.remove("hidden");
        nextBtn.disabled = !hasResponse();
        requestAnimationFrame(() => {
          questionArea.scrollTop = questionArea.scrollHeight;
        });
      });
    });
    questionArea.querySelectorAll(".choice").forEach((btn) =>
      btn.addEventListener("click", () => {
        const choice = btn.dataset.value;
        if (answers[q.id] === choice) {
          delete answers[q.id];
          musicPausedByUser = true;
          birthdayAudio.pause();
          birthdayAudio.src = "../music/intro1.mp3";
          birthdayAudio.load();
          setMusicState(false);
        } else {
          answers[q.id] = choice;
          musicPausedByUser = false;
          void playResponseMusic(choice);
        }
        questionArea
          .querySelectorAll(".choice")
          .forEach((b) =>
            b.classList.toggle("selected", answers[q.id] === b.dataset.value),
          );
        nextBtn.disabled = !hasResponse();
      }),
    );
    nextBtn.disabled = !hasResponse();
  }
}
backBtn.addEventListener("click", () => {
  step = 0;
  quizCard.classList.add("hidden");
  celebration.classList.remove("hidden", "countdown-mode");
  celebration.append(musicToggle);
  document.body.classList.remove("quiz-active");
  birthdayIntro.classList.add("hidden");
  birthdayMessage.classList.remove("hidden");
  birthdayCardPaper.scrollTop = 0;
  musicToggle.hidden = false;
  requestAnimationFrame(fitBirthdayMessage);
  continueBtn.focus();
});
nextBtn.addEventListener("click", async () => {
  if (step < questions.length - 1) {
    step++;
    render();
    resumeResponseMusic();
    return;
  }
  if (!firebaseConfigReady) {
    alert(
      "Chưa cấu hình Firebase. Hãy điền cấu hình dự án thật trong firebase-config.js trước khi gửi.",
    );
    return;
  }
  if (!navigator.onLine) {
    alert("Thiết bị đang ngoại tuyến. Hãy kết nối mạng rồi gửi lại nhé.");
    return;
  }
  nextBtn.disabled = true;
  nextBtn.textContent = "Đang gửi...";
  try {
    await addDoc(collection(db, "birthdayResponses"), {
      answers,
      submittedAt: serverTimestamp(),
      page: "birthday-surprise",
    });
    quizCard.classList.add("hidden");
    document.body.classList.remove("quiz-active");
    document.querySelector("#successCard").classList.remove("hidden");
  } catch (error) {
    console.error(error);
    const message =
      error?.code === "permission-denied"
        ? "Firebase từ chối câu trả lời. Hãy triển khai firestore.rules mới lên dự án Firebase."
        : error?.code === "unavailable"
          ? "Không kết nối được Firebase. Hãy kiểm tra mạng rồi thử lại."
          : "Chưa gửi được câu trả lời. Hãy kiểm tra cấu hình Firebase và thử lại nhé.";
    alert(message);
    nextBtn.disabled = false;
    nextBtn.textContent = "Gửi câu trả lời ♥";
  }
});
