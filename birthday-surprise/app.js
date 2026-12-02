const startBtn = document.querySelector("#startBtn"),
  pageShell = document.querySelector(".page-shell"),
  hero = document.querySelector(".hero"),
  codeCard = document.querySelector("#codeCard"),
  codeForm = document.querySelector("#codeForm"),
  giftCode = document.querySelector("#giftCode"),
  codeError = document.querySelector("#codeError"),
  celebration = document.querySelector("#celebration");
const countdownNumber = document.querySelector("#countdownNumber"),
  birthdayIntro = document.querySelector("#birthdayIntro"),
  birthdayMessage = document.querySelector("#birthdayMessage"),
  birthdayAge = document.querySelector("#birthdayAge"),
  birthdayDate = document.querySelector("#birthdayDate");
const birthdayCopy = document.querySelector("#birthdayCopy");
const birthdayCardPaper = document.querySelector(".birthday-card-paper");
const closeLetterBtn = document.querySelector("#closeLetterBtn");
const reopenLetterBtn = document.querySelector("#reopenLetterBtn");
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
const secondaryBirthdayPhotos = [
  "../images/anhphu.jpg",
  ...Array.from({ length: 18 }, (_, index) => `../images/phu${index + 1}.jpg`),
];
let musicPausedByUser = false;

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
      .catch((error) => console.error("Không thể tự phát nhạc:", error));
    musicToggle.hidden = false;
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
  window.setTimeout(() => requestAnimationFrame(fitBirthdayMessage), greetingDuration + 1500);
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
    try {
      await birthdayAudio.play();
    } catch (error) {
      console.error("Không thể phát nhạc:", error);
    }
  } else {
    musicPausedByUser = true;
    birthdayAudio.pause();
  }
});
