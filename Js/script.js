
// =====================================
// MATH CHALLENGE
// 50 SOAL - 15 MENIT
// =====================================

// MENGAMBIL ELEMEN HTML

const homeScreen = document.getElementById("homeScreen");
const instructionScreen = document.getElementById("instructionScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const startButton = document.getElementById("startButton");
const instructionButton = document.getElementById("instructionButton");
const startFromInstructions = document.getElementById("startFromInstructions");
const quitButton = document.getElementById("quitButton");
const replayButton = document.getElementById("replayButton");
const homeButton = document.getElementById("homeButton");

const scoreValue = document.getElementById("scoreValue");
const timeValue = document.getElementById("timeValue");
const questionValue = document.getElementById("questionValue");
const timerBar = document.getElementById("timerBar");
const questionText = document.getElementById("questionText");
const answerGrid = document.getElementById("answerGrid");
const feedback = document.getElementById("feedback");

// =====================================
// PENGATURAN PERMAINAN
// =====================================

const GAME_DURATION = 900; // 15 MENIT
const TOTAL_QUESTIONS = 50;
const POINTS_PER_CORRECT = 10;

let score = 0;
let timeLeft = GAME_DURATION;
let questionNumber = 1;
let correctAnswers = 0;
let wrongAnswers = 0;
let currentAnswer = 0;
let timerId = null;
let answerLocked = false;
let nextQuestionTimeout = null;

// =====================================
// FORMAT WAKTU
// =====================================

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

// =====================================
// PINDAH HALAMAN
// =====================================

function showScreen(screen) {

    [
        homeScreen,
        instructionScreen,
        gameScreen,
        resultScreen
    ].forEach(item => {
        item.classList.add("hidden");
    });

    screen.classList.remove("hidden");
}

// =====================================
// MEMULAI PERMAINAN
// =====================================

function startGame() {

    clearInterval(timerId);
    clearTimeout(nextQuestionTimeout);

    score = 0;
    timeLeft = GAME_DURATION;
    questionNumber = 1;
    correctAnswers = 0;
    wrongAnswers = 0;
    answerLocked = false;

    scoreValue.textContent = score;
    timeValue.textContent = formatTime(timeLeft);
    questionValue.textContent = `1/${TOTAL_QUESTIONS}`;

    timerBar.style.width = "100%";
    timerBar.className = "timer-fill";

    showScreen(gameScreen);

    generateQuestion();

    timerId = setInterval(() => {

        timeLeft--;

        timeValue.textContent = formatTime(timeLeft);

        timerBar.style.width =
            `${(timeLeft / GAME_DURATION) * 100}%`;

        if (timeLeft <= 120 && timeLeft > 30) {
            timerBar.className = "timer-fill warning";
        }

        if (timeLeft <= 30) {
            timerBar.className = "timer-fill danger";
        }

        if (timeLeft <= 0) {
            endGame("Waktu habis!");
        }

    }, 1000);
}

// =====================================
// ANGKA ACAK
// =====================================

function randomInt(min, max) {

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;

}

// =====================================
// MEMBUAT SOAL
// =====================================

function generateQuestion() {

    if (questionNumber > TOTAL_QUESTIONS) {
        endGame("Semua soal selesai!");
        return;
    }

    answerLocked = false;

    feedback.textContent =
        "Pilih jawaban yang menurutmu benar!";

    feedback.className = "feedback";

    const operations = ["+", "−", "×", "÷"];

    const operation =
        operations[randomInt(0, operations.length - 1)];

    let first;
    let second;

    if (operation === "+") {

        first = randomInt(5, 50);
        second = randomInt(1, 40);

        currentAnswer = first + second;

    } else if (operation === "−") {

        first = randomInt(15, 80);
        second = randomInt(1, first);

        currentAnswer = first - second;

    } else if (operation === "×") {

        first = randomInt(2, 12);
        second = randomInt(2, 12);

        currentAnswer = first * second;

    } else {

        second = randomInt(2, 12);
        currentAnswer = randomInt(2, 12);

        first = second * currentAnswer;

    }

    questionText.textContent =
        `${first} ${operation} ${second} = ?`;

    const options = createOptions(currentAnswer);

    answerGrid.innerHTML = "";

    options.forEach(value => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer-option";
        button.textContent = value;

        button.addEventListener("click", () => {
            checkAnswer(value, button);
        });

        answerGrid.appendChild(button);

    });

    document.getElementById("levelLabel").textContent =
        `TANTANGAN ${String(questionNumber).padStart(2, "0")}`;

    questionValue.textContent =
        `${questionNumber}/${TOTAL_QUESTIONS}`;
}

// =====================================
// MEMBUAT PILIHAN JAWABAN
// =====================================

function createOptions(correct) {

    const choices = new Set([correct]);

    while (choices.size < 4) {

        const offset = randomInt(
            1,
            Math.max(5, Math.ceil(correct * 0.25))
        );

        const wrong = Math.random() < 0.5
            ? correct + offset
            : correct - offset;

        if (wrong >= 0 && wrong !== correct) {
            choices.add(wrong);
        }

    }

    return [...choices].sort(() => Math.random() - 0.5);
}

// =====================================
// MEMERIKSA JAWABAN
// =====================================

function checkAnswer(selected, selectedButton) {

    if (answerLocked) return;

    answerLocked = true;

    const buttons =
        [...answerGrid.querySelectorAll("button")];

    buttons.forEach(button => {

        button.disabled = true;

        if (Number(button.textContent) === currentAnswer) {
            button.classList.add("correct");
        }

    });

    if (selected === currentAnswer) {

        score += POINTS_PER_CORRECT;
        correctAnswers++;

        scoreValue.textContent = score;

        feedback.textContent =
            "✓ Benar! Kamu mendapatkan 10 poin.";

        feedback.className = "feedback good";

    } else {

        wrongAnswers++;

        selectedButton.classList.add("wrong");

        feedback.textContent =
            `✗ Salah! Jawaban yang benar adalah ${currentAnswer}.`;

        feedback.className = "feedback bad";

    }

    // SOAL BERIKUTNYA
    questionNumber++;

    questionValue.textContent =
        `${Math.min(questionNumber, TOTAL_QUESTIONS)}/${TOTAL_QUESTIONS}`;

    nextQuestionTimeout = setTimeout(() => {

        if (timeLeft <= 0) return;

        if (questionNumber > TOTAL_QUESTIONS) {

            endGame("Semua soal selesai!");

        } else {

            generateQuestion();

        }

    }, 850);
}

// =====================================
// MENGAKHIRI PERMAINAN
// =====================================

function endGame(reason = "Tantangan selesai!") {

    clearInterval(timerId);
    clearTimeout(nextQuestionTimeout);

    timerId = null;
    nextQuestionTimeout = null;

    showScreen(resultScreen);

    document.getElementById("finalScore").textContent =
        score;

    document.getElementById("correctCount").textContent =
        correctAnswers;

    document.getElementById("wrongCount").textContent =
        wrongAnswers;

    document.getElementById("answeredCount").textContent =
        correctAnswers + wrongAnswers;

    const resultTitle =
        document.getElementById("resultTitle");

    const resultMessage =
        document.getElementById("resultMessage");

    if (correctAnswers >= 40) {

        resultTitle.textContent = "Luar Biasa! 🏆";

        resultMessage.textContent =
            `${reason} Kamu hebat dalam matematika!`;

    } else if (correctAnswers >= 25) {

        resultTitle.textContent = "Kerja Bagus! 🎉";

        resultMessage.textContent =
            `${reason} Pertahankan kemampuanmu!`;

    } else {

        resultTitle.textContent = "Tetap Semangat! 💪";

        resultMessage.textContent =
            `${reason} Terus berlatih dan coba lagi!`;

    }
}

// =====================================
// EVENT TOMBOL
// =====================================

// MULAI
startButton.addEventListener("click", startGame);

startFromInstructions.addEventListener(
    "click",
    startGame
);

// CARA BERMAIN
instructionButton.addEventListener("click", () => {

    showScreen(instructionScreen);

});

// KEMBALI KE HALAMAN UTAMA
document.querySelectorAll("[data-go-home]").forEach(button => {

    button.addEventListener("click", () => {

        showScreen(homeScreen);

    });

});

// KELUAR
quitButton.addEventListener("click", () => {

    endGame("Kamu mengakhiri permainan.");

});

// MAIN LAGI
replayButton.addEventListener("click", startGame);

// KEMBALI KE HOME
homeButton.addEventListener("click", () => {

    clearInterval(timerId);
    clearTimeout(nextQuestionTimeout);

    timerId = null;
    nextQuestionTimeout = null;

    showScreen(homeScreen);

});
