import './style.css';

// Game elements
const gameStartDiv = document.querySelector("#gameStartDiv");
const gameStartBtn = document.querySelector("#gameStartBtn");
const gamePlayDiv = document.querySelector("#gamePlayDiv");
const gameEndDiv = document.querySelector("#gameEndDiv");
const gameWinLoseSpan = document.querySelector("#gameWinLoseSpan");
const gameEndScoreSpan = document.querySelector("#gameEndScoreSpan");
const playAgainBtn = document.querySelector("#playAgainBtn");
const targetColorDisplay = document.querySelector("#target-color-display");
const scoreSpan = document.querySelector("#scoreSpan");
const timerSpan = document.querySelector("#timerSpan");
const circlesContainer = document.querySelector("#circles-container");

// Game variables
const GAME_DURATION = 30; // seconds
const NUM_CIRCLES = 6;
let gameTimer;
let timeLeft;
let score;
let targetColor;
let colors = [];

// Game initialization
function initGame() {
  timeLeft = GAME_DURATION;
  score = 0;
  updateUI();
  
  // Start the game timer
  gameTimer = setInterval(() => {
    timeLeft--;
    updateUI();
    
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
  
  // Create new round
  createNewRound();
}

// Create a new round with new colors
function createNewRound() {
  // Generate random colors
  colors = [];
  for (let i = 0; i < NUM_CIRCLES; i++) {
    colors.push(generateRandomColor());
  }
  
  // Select a random color as the target
  targetColor = colors[Math.floor(Math.random() * colors.length)];
  
  // Update UI with new colors
  updateTargetColor();
  createColorCircles();
}

// Generate a random color in hex format
function generateRandomColor() {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

// Update the target color display
function updateTargetColor() {
  targetColorDisplay.style.backgroundColor = targetColor;
}

// Create color circles for the current round
function createColorCircles() {
  // Clear previous circles
  circlesContainer.innerHTML = '';
  
  // Shuffle the colors array
  const shuffledColors = [...colors].sort(() => Math.random() - 0.5);
  
  // Create circles for each color
  shuffledColors.forEach(color => {
    const circle = document.createElement('div');
    circle.className = 'color-circle';
    circle.style.backgroundColor = color;
    
    // Add click event listener
    circle.addEventListener('click', () => handleCircleClick(color));
    
    circlesContainer.appendChild(circle);
  });
}

// Handle circle click
function handleCircleClick(color) {
  if (color === targetColor) {
    // Correct match
    score++;
    createNewRound();
  } else {
    // Incorrect match - apply a small penalty
    score = Math.max(0, score - 1);
  }
  
  updateUI();
}

// Update the UI with current game state
function updateUI() {
  scoreSpan.textContent = score;
  timerSpan.textContent = timeLeft;
}

// End the game
function endGame() {
  clearInterval(gameTimer);
  
  // Show game end screen
  gamePlayDiv.classList.add('hidden');
  gameEndDiv.classList.remove('hidden');
  
  // Update end game message
  gameWinLoseSpan.textContent = "scored";
  gameEndScoreSpan.textContent = score;
}

// Start the game
function startGame() {
  gameStartDiv.classList.add('hidden');
  gameEndDiv.classList.add('hidden');
  gamePlayDiv.classList.remove('hidden');
  
  initGame();
}

// Event listeners
gameStartBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);