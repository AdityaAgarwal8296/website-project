const guessStorageKeys = {
  name: "guessLandPlayerName",
  ranking: "guessLandRanking"
};

function getGuessName() {
  return localStorage.getItem(guessStorageKeys.name) || "Mystery Muffin";
}

function saveGuessName(name) {
  const cleanName = name.trim().slice(0, 18);
  if (!cleanName) {
    return false;
  }

  localStorage.setItem(guessStorageKeys.name, cleanName);
  return true;
}

function getGuessRanking() {
  return JSON.parse(localStorage.getItem(guessStorageKeys.ranking) || "[]");
}

function saveGuessRanking(entries) {
  localStorage.setItem(guessStorageKeys.ranking, JSON.stringify(entries));
}

function addGuessScore(entry) {
  const ranking = getGuessRanking();
  ranking.push(entry);
  ranking.sort((a, b) => b.score - a.score || a.attempts - b.attempts);
  saveGuessRanking(ranking.slice(0, 10));
}

function getGuessBestScore() {
  const [best] = getGuessRanking();
  return best ? best.score : 0;
}

function setupGuessHomePage() {
  const playerNameInput = document.getElementById("playerName");
  const saveNameButton = document.getElementById("saveNameButton");
  const savedNameMessage = document.getElementById("savedNameMessage");

  playerNameInput.value = getGuessName();

  saveNameButton.addEventListener("click", () => {
    if (saveGuessName(playerNameInput.value)) {
      savedNameMessage.textContent = "Saved. The leaderboard now knows who the legend is.";
    } else {
      savedNameMessage.textContent = "Please type a fun name before saving.";
    }
  });
}

function setupGuessGamePage() {
  let secretNumber = randomNumber();
  let attempts = 0;

  const playerLabel = document.getElementById("guessPlayer");
  const attemptCount = document.getElementById("attemptCount");
  const bestGuessScore = document.getElementById("bestGuessScore");
  const guessInput = document.getElementById("guessInput");
  const guessButton = document.getElementById("guessButton");
  const resetGuessGame = document.getElementById("resetGuessGame");
  const guessMessage = document.getElementById("guessMessage");
  const scoreMessage = document.getElementById("scoreMessage");

  function renderHeader() {
    playerLabel.textContent = getGuessName();
    attemptCount.textContent = String(attempts);
    bestGuessScore.textContent = String(getGuessBestScore());
  }

  function resetGame() {
    secretNumber = randomNumber();
    attempts = 0;
    guessInput.value = "";
    guessMessage.textContent = "Fresh secret number loaded. It is probably wearing a tiny disguise.";
    scoreMessage.textContent = "Win a round to save your score to the ranking board automatically.";
    renderHeader();
  }

  function submitGuess() {
    const userGuess = Number(guessInput.value);

    if (!Number.isInteger(userGuess) || userGuess < 1 || userGuess > 50) {
      guessMessage.textContent = "Only numbers from 1 to 50 are invited to this party.";
      return;
    }

    attempts += 1;
    renderHeader();

    if (userGuess === secretNumber) {
      const score = Math.max(120 - attempts * 12, 12);
      const record = {
        name: getGuessName(),
        score,
        attempts,
        date: new Date().toLocaleDateString()
      };

      addGuessScore(record);
      guessMessage.textContent = "Correct! The secret number has been captured in a glitter jar.";
      scoreMessage.textContent = `${record.name} earned ${score} points in ${attempts} tries. Tiny confetti everywhere.`;
      bestGuessScore.textContent = String(getGuessBestScore());
      secretNumber = randomNumber();
      attempts = 0;
      guessInput.value = "";
      attemptCount.textContent = "0";
      return;
    }

    guessMessage.textContent = userGuess < secretNumber
      ? "Too low. The number is floating a bit higher."
      : "Too high. The number is crouching lower.";
  }

  guessButton.addEventListener("click", submitGuess);
  resetGuessGame.addEventListener("click", resetGame);
  guessInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      submitGuess();
    }
  });

  renderHeader();
}

function setupGuessRankingPage() {
  const guessRankingList = document.getElementById("guessRankingList");
  const clearGuessRanking = document.getElementById("clearGuessRanking");

  function renderRanking() {
    const ranking = getGuessRanking();

    if (!ranking.length) {
      guessRankingList.innerHTML = '<div class="empty-board">No scores yet. Someone needs to be brave enough to guess first.</div>';
      return;
    }

    guessRankingList.innerHTML = ranking
      .map((entry, index) => `
        <article class="leaderboard-row">
          <span>#${index + 1}</span>
          <strong>${entry.name}</strong>
          <span>${entry.score} pts</span>
          <span>${entry.attempts} tries</span>
        </article>
      `)
      .join("");
  }

  clearGuessRanking.addEventListener("click", () => {
    localStorage.removeItem(guessStorageKeys.ranking);
    renderRanking();
  });

  renderRanking();
}

function randomNumber() {
  return Math.floor(Math.random() * 50) + 1;
}

function initGuessLand() {
  const page = document.body.dataset.page;

  if (page === "home") {
    setupGuessHomePage();
  }

  if (page === "game") {
    setupGuessGamePage();
  }

  if (page === "ranking") {
    setupGuessRankingPage();
  }
}

initGuessLand();
