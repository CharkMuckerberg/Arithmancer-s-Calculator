// The Arithmancer's Challenge - JavaScript
// A chaotic magical calculator game where buttons shuffle every 5 seconds

// ==================== DOM ELEMENTS ====================
const display = document.getElementById('display');
const buttonGrid = document.getElementById('buttonGrid');
const shuffleWarning = document.getElementById('shuffleWarning');

// Game elements
const tutorialOverlay = document.getElementById('tutorialOverlay');
const victoryOverlay = document.getElementById('victoryOverlay');
const gameoverOverlay = document.getElementById('gameoverOverlay');
const startGameBtn = document.getElementById('startGameBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const tryAgainBtn = document.getElementById('tryAgainBtn');
const challengeSection = document.getElementById('challengeSection');
const challengeText = document.getElementById('challengeText');
const currentLevelSpan = document.getElementById('currentLevel');
const timerText = document.getElementById('timerText');
const totalTimeSpan = document.getElementById('totalTime');
const levelReachedSpan = document.getElementById('levelReached');

// ==================== GAME STATE ====================
const gameState = {
    state: 'tutorial', // 'tutorial' | 'playing' | 'victory' | 'gameover'
    level: 1,
    maxLevel: 10,
    currentChallenge: null,
    expectedAnswer: null,
    timePerLevel: 20,
    timeRemaining: 20,
    timerInterval: null,
    shuffleInterval: null,
    gameStartTime: null,
    totalTime: 0
};

// Calculator state
let currentExpression = '';

// ==================== LEVEL CONFIGURATIONS ====================
const levelConfigs = [
    { numbers: 2, ops: 1, opTypes: ['+'] },           // Level 1: 3 + 5
    { numbers: 2, ops: 1, opTypes: ['+', '-', '*'] }, // Level 2: 7 × 4
    { numbers: 3, ops: 2, opTypes: ['+'] },           // Level 3: 2 + 3 + 4
    { numbers: 3, ops: 2, opTypes: ['+', '-', '*'] }, // Level 4: 6 × 2 + 1
    { numbers: 3, ops: 2, opTypes: ['+', '-', '*', '/'] }, // Level 5: 8 - 3 × 2
    { numbers: 4, ops: 3, opTypes: ['+', '-'] },      // Level 6: 1 + 2 + 3 + 4
    { numbers: 4, ops: 3, opTypes: ['+', '-', '*'] }, // Level 7: 5 × 2 - 3 + 1
    { numbers: 5, ops: 4, opTypes: ['+', '-', '*'] }, // Level 8: 2 + 4 - 1 + 3 × 2
    { numbers: 5, ops: 4, opTypes: ['+', '-', '*', '/'] }, // Level 9
    { numbers: 6, ops: 5, opTypes: ['+', '-', '*'] }  // Level 10: maximum chaos
];

// ==================== DISPLAY MANAGEMENT ====================
function updateDisplay(value) {
    display.textContent = value || '0';
}

function appendToDisplay(value) {
    if (gameState.state !== 'playing') return;

    const lastChar = currentExpression.slice(-1);
    const operators = ['+', '-', '*', '/'];

    if (operators.includes(lastChar) && operators.includes(value)) {
        currentExpression = currentExpression.slice(0, -1) + value;
    } else if (currentExpression === '' && operators.includes(value)) {
        return; // Don't start with operator
    } else {
        currentExpression += value;
    }

    const displayValue = currentExpression
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');

    updateDisplay(displayValue);
}

function clearDisplay() {
    currentExpression = '';
    updateDisplay('0');
}

// ==================== CHALLENGE GENERATION ====================
function generateChallenge(level) {
    const config = levelConfigs[level - 1];
    let expression = '';
    let nums = [];

    // Generate random numbers (1-9 to keep it manageable)
    for (let i = 0; i < config.numbers; i++) {
        nums.push(Math.floor(Math.random() * 9) + 1);
    }

    // Build expression
    expression = nums[0].toString();
    for (let i = 1; i < nums.length; i++) {
        const op = config.opTypes[Math.floor(Math.random() * config.opTypes.length)];
        expression += op + nums[i];
    }

    // Calculate expected answer
    let answer;
    try {
        answer = Function('"use strict"; return (' + expression + ')')();
        answer = Math.round(answer * 1000000) / 1000000;

        // Avoid problematic answers (negative, decimal, too large)
        if (answer < 0 || answer > 999 || !Number.isInteger(answer)) {
            return generateChallenge(level); // Regenerate
        }
    } catch (e) {
        return generateChallenge(level);
    }

    // Format for display (× and ÷)
    const displayExpression = expression
        .replace(/\*/g, ' × ')
        .replace(/\//g, ' ÷ ')
        .replace(/\+/g, ' + ')
        .replace(/-/g, ' - ');

    return {
        expression: expression,
        displayExpression: displayExpression,
        answer: answer
    };
}

// ==================== GAME FLOW ====================
function startGame() {
    gameState.state = 'playing';
    gameState.level = 1;
    gameState.gameStartTime = Date.now();

    tutorialOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');

    startLevel();
    startShuffling();
}

function startLevel() {
    // Generate new challenge
    gameState.currentChallenge = generateChallenge(gameState.level);
    gameState.expectedAnswer = gameState.currentChallenge.answer;
    gameState.timeRemaining = gameState.timePerLevel;

    // Update UI
    currentLevelSpan.textContent = gameState.level;
    challengeText.textContent = gameState.currentChallenge.displayExpression;
    timerText.textContent = gameState.timeRemaining;
    timerText.classList.remove('urgent');

    // Clear display
    clearDisplay();

    // Start timer
    startTimer();
}

function startTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }

    gameState.timerInterval = setInterval(() => {
        gameState.timeRemaining--;
        timerText.textContent = gameState.timeRemaining;

        // Urgent animation when low
        if (gameState.timeRemaining <= 5) {
            timerText.classList.add('urgent');
        }

        // Time's up!
        if (gameState.timeRemaining <= 0) {
            gameOver();
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function submitAnswer() {
    if (gameState.state !== 'playing') return;
    if (!currentExpression) return;

    // Calculate what the user entered
    let userAnswer;
    try {
        const expr = currentExpression
            .replace(/×/g, '*')
            .replace(/÷/g, '/');

        userAnswer = Function('"use strict"; return (' + expr + ')')();
        userAnswer = Math.round(userAnswer * 1000000) / 1000000;
    } catch (e) {
        // Invalid expression - show wrong feedback
        display.classList.add('wrong');
        setTimeout(() => display.classList.remove('wrong'), 500);
        return;
    }

    // Check answer
    if (userAnswer === gameState.expectedAnswer) {
        // Correct!
        display.classList.add('correct');
        setTimeout(() => display.classList.remove('correct'), 500);

        stopTimer();

        if (gameState.level >= gameState.maxLevel) {
            // Victory!
            victory();
        } else {
            // Next level
            gameState.level++;
            setTimeout(() => {
                startLevel();
            }, 600);
        }
    } else {
        // Wrong answer - show feedback but don't end game
        display.classList.add('wrong');
        setTimeout(() => display.classList.remove('wrong'), 500);
        // Clear display for retry
        setTimeout(() => {
            clearDisplay();
        }, 500);
    }
}

function victory() {
    gameState.state = 'victory';
    stopTimer();
    stopShuffling();

    gameState.totalTime = Math.round((Date.now() - gameState.gameStartTime) / 1000);
    totalTimeSpan.textContent = gameState.totalTime;

    victoryOverlay.classList.remove('hidden');
}

function gameOver() {
    gameState.state = 'gameover';
    stopTimer();
    stopShuffling();

    levelReachedSpan.textContent = gameState.level;

    gameoverOverlay.classList.remove('hidden');
}

function resetGame() {
    gameState.state = 'tutorial';
    gameState.level = 1;
    stopTimer();
    stopShuffling();

    victoryOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    tutorialOverlay.classList.remove('hidden');

    clearDisplay();
}

// ==================== BUTTON SHUFFLE ====================
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function shuffleButtons() {
    if (gameState.state !== 'playing') return;

    const buttons = Array.from(buttonGrid.children);

    shuffleWarning.classList.add('show');

    setTimeout(() => {
        const shuffled = shuffleArray(buttons);
        buttonGrid.innerHTML = '';

        shuffled.forEach(btn => {
            buttonGrid.appendChild(btn);
            btn.classList.add('flash');
            setTimeout(() => btn.classList.remove('flash'), 400);
        });

        setTimeout(() => {
            shuffleWarning.classList.remove('show');
        }, 500);
    }, 100);
}

function startShuffling() {
    // Initial shuffle
    setTimeout(shuffleButtons, 1000);

    // Continuous shuffling
    gameState.shuffleInterval = setInterval(shuffleButtons, 5000);
}

function stopShuffling() {
    if (gameState.shuffleInterval) {
        clearInterval(gameState.shuffleInterval);
        gameState.shuffleInterval = null;
    }
}

// ==================== EVENT LISTENERS ====================
startGameBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', resetGame);
tryAgainBtn.addEventListener('click', resetGame);

// Start new game after clicking play again
playAgainBtn.addEventListener('click', () => {
    setTimeout(startGame, 100);
});

tryAgainBtn.addEventListener('click', () => {
    setTimeout(startGame, 100);
});

// ==================== INITIALIZATION ====================
console.log('%c The Arithmancer\'s Challenge', 'font-size: 20px; color: #d4af37; font-family: serif;');
console.log('%c "I solemnly swear I am up to no good..." ', 'font-style: italic; color: #8b7355;');
console.log('%c Complete 10 levels before time runs out! ', 'color: #722f37;');
