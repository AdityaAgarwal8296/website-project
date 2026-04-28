const rpsStorageKeys = {
  name: "rpsCarnivalPlayerName",
  ranking: "rpsCarnivalRanking"
};

function getRpsName() {
  return localStorage.getItem(rpsStorageKeys.name) || "Sir Scissors";
}

function saveRpsName(name) {
  const cleanName = name.trim().slice(0, 18);
  if (!cleanName) {
    return false;
  }

  localStorage.setItem(rpsStorageKeys.name, cleanName);
  return true;
}

function getRpsRanking() {
  return JSON.parse(localStorage.getItem(rpsStorageKeys.ranking) || "[]");
}

function saveRpsRanking(entries) {
  localStorage.setItem(rpsStorageKeys.ranking, JSON.stringify(entries));
}

function addRpsRanking(entry) {
  const ranking = getRpsRanking();
  ranking.push(entry);
  ranking.sort((a, b) => b.score - a.score || b.wins - a.wins);
  saveRpsRanking(ranking.slice(0, 10));
}

function setupRpsHomePage() {
  const nameInput = document.getElementById("rpsPlayerName");
  const saveButton = document.getElementById("saveRpsNameButton");
  const message = document.getElementById("savedRpsNameMessage");

  nameInput.value = getRpsName();

  saveButton.addEventListener("click", () => {
    if (saveRpsName(nameInput.value)) {
      message.textContent = "Saved. The carnival announcer will shout this name proudly.";
    } else {
      message.textContent = "Please enter a name before trying to save it.";
    }
  });
}

function setupRpsGamePage() {
  const scoreElement = document.getElementById("rpsScore");
  const winsElement = document.getElementById("rpsWins");
  const streakElement = document.getElementById("rpsStreak");
  const playerLabel = document.getElementById("rpsPlayerLabel");
  const battleText = document.getElementById("rpsBattleText");
  const saveButton = document.getElementById("saveRpsScoreButton");
  const resetButton = document.getElementById("resetRpsGameButton");
  const choiceButtons = document.querySelectorAll(".choice-button");

  const choices = ["rock", "paper", "scissors"];
  let score = 0;
  let wins = 0;
  let streak = 0;

  function render() {
    playerLabel.textContent = getRpsName();
    scoreElement.textContent = String(score);
    winsElement.textContent = String(wins);
    streakElement.textContent = String(streak);
  }

  function decideWinner(playerChoice, cpuChoice) {
    if (playerChoice === cpuChoice) {
      return "tie";
    }

    const winsAgainst = {
      rock: "scissors",
      paper: "rock",
      scissors: "paper"
    };

    return winsAgainst[playerChoice] === cpuChoice ? "win" : "lose";
  }

  choiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const playerChoice = button.dataset.choice;
      const cpuChoice = choices[Math.floor(Math.random() * choices.length)];
      const result = decideWinner(playerChoice, cpuChoice);

      if (result === "win") {
        wins += 1;
        streak += 1;
        score += 15 + streak * 3;
        battleText.textContent = `You picked ${playerChoice}, computer picked ${cpuChoice}. Victory! Even the popcorn is cheering.`;
      } else if (result === "tie") {
        score += 5;
        battleText.textContent = `Both picked ${playerChoice}. A tie. Everyone is pretending that was tactical.`;
      } else {
        streak = 0;
        battleText.textContent = `You picked ${playerChoice}, computer picked ${cpuChoice}. Oof. The carnival duck judges you silently.`;
      }

      render();
    });
  });

  saveButton.addEventListener("click", () => {
    if (score <= 0) {
      battleText.textContent = "Score some points first so the ranking board has something juicy to save.";
      return;
    }

    addRpsRanking({
      name: getRpsName(),
      score,
      wins,
      streak,
      date: new Date().toLocaleDateString()
    });

    battleText.textContent = `Saved ${score} points for ${getRpsName()}. The scorekeeper is impressed.`;
  });

  resetButton.addEventListener("click", () => {
    score = 0;
    wins = 0;
    streak = 0;
    battleText.textContent = "Fresh round. Everyone is stretching their fingers dramatically.";
    render();
  });

  render();
}

function setupRpsRankingPage() {
  const rankingList = document.getElementById("rpsRankingList");
  const clearButton = document.getElementById("clearRpsRankingButton");

  function renderRanking() {
    const ranking = getRpsRanking();

    if (!ranking.length) {
      rankingList.innerHTML = '<div class="blank-state">No saved scores yet. The arena is suspiciously peaceful.</div>';
      return;
    }

    rankingList.innerHTML = ranking
      .map((entry, index) => `
        <article class="ranking-row">
          <span>#${index + 1}</span>
          <strong>${entry.name}</strong>
          <span>${entry.score} pts</span>
          <span>${entry.wins} wins</span>
        </article>
      `)
      .join("");
  }

  clearButton.addEventListener("click", () => {
    localStorage.removeItem(rpsStorageKeys.ranking);
    renderRanking();
  });

  renderRanking();
}

function initRpsCarnival() {
  const page = document.body.dataset.page;

  if (page === "home") {
    setupRpsHomePage();
  }

  if (page === "game") {
    setupRpsGamePage();
  }

  if (page === "ranking") {
    setupRpsRankingPage();
  }
}

initRpsCarnival();
