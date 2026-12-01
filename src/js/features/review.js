import { reviewQuestions } from "../../data/review.js";
import { hasRequiredElements } from "../required-elements.js";

export function initReview() {
  if (!hasRequiredElements(document, "情境測驗", [
    "quiz-options",
    "quiz-feedback",
    "quiz-next",
    "quiz-count",
    "quiz-score",
    "quiz-step",
    "quiz-question",
  ])) return;

  let quizIndex = 0,
    quizScore = 0,
    quizAnswered = false,
    quizDone = false;
  function renderQuiz() {
    const box = document.getElementById("quiz-options"),
      feedback = document.getElementById("quiz-feedback"),
      next = document.getElementById("quiz-next");
    box.replaceChildren();
    quizAnswered = false;
    next.hidden = true;
    if (quizDone) {
      document.getElementById("quiz-count").textContent = "練習完成";
      document.getElementById("quiz-score").textContent =
        `得分 ${quizScore} / ${reviewQuestions.length}`;
      document.getElementById("quiz-step").textContent = "重點回顧";
      document.getElementById("quiz-question").textContent =
        `你答對 ${quizScore} / ${reviewQuestions.length} 題。可以重新練習，或回到對應章節再看一次動畫。`;
      feedback.textContent = "每題解析都已顯示在作答後。";
      feedback.className = "quiz-feedback";
      next.textContent = "重新練習";
      next.hidden = false;
      return;
    }
    const item = reviewQuestions[quizIndex];
    document.getElementById("quiz-count").textContent =
      `第 ${quizIndex + 1} / ${reviewQuestions.length} 題`;
    document.getElementById("quiz-score").textContent = `得分 ${quizScore}`;
    document.getElementById("quiz-step").textContent = "情境題・選一個答案";
    document.getElementById("quiz-question").textContent = item.q;
    feedback.textContent = "選一個答案後會顯示解析。";
    feedback.className = "quiz-feedback";
    item.opts.forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiz-option";
      const key = document.createElement("span");
      key.className = "option-key";
      key.textContent = String.fromCharCode(65 + i);
      const answer = document.createElement("span");
      answer.textContent = label;
      b.append(key, answer);
      b.addEventListener("click", () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const good = i === item.answer;
        if (good) quizScore++;
        b.classList.add(good ? "correct" : "wrong");
        if (!good) box.children[item.answer].classList.add("correct");
        [...box.children].forEach((x) => (x.disabled = true));
        feedback.textContent = `${good ? "答對了。" : "再看一次："}${item.why}`;
        feedback.className = `quiz-feedback ${good ? "good" : "bad"}`;
        document.getElementById("quiz-score").textContent = `得分 ${quizScore}`;
        next.textContent =
          quizIndex === reviewQuestions.length - 1 ? "看結果" : "下一題";
        next.hidden = false;
      });
      box.appendChild(b);
    });
  }
  document.getElementById("quiz-next").addEventListener("click", () => {
    if (quizDone) {
      quizIndex = 0;
      quizScore = 0;
      quizDone = false;
    } else if (quizIndex < reviewQuestions.length - 1) {
      quizIndex++;
    } else {
      quizDone = true;
    }
    renderQuiz();
  });
  renderQuiz();
}
