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
const MIN_CIRCLE_SIZE = 30; // pixels
const MAX_CIRCLE_SIZE = 80; // pixels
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
  // Generate target color first
  targetColor = generateRandomColor();
  
  // Generate distinct random colors for other circles
  colors = [targetColor]; // Include target color in the array
  
  // Generate remaining unique colors
  while (colors.length < NUM_CIRCLES) {
    const newColor = generateRandomColor();
    
    // Only add the color if it's not too similar to existing colors
    if (!colors.includes(newColor) && !isColorTooSimilar(newColor, targetColor)) {
      colors.push(newColor);
    }
  }
  
  // Update UI with new colors
  updateTargetColor();
  createColorCircles();
}

// Check if two colors are too similar (basic implementation)
function isColorTooSimilar(color1, color2) {
  // If they're exactly the same, they're similar
  if (color1 === color2) return true;
  
  // Convert hex to RGB and check similarity
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  // Calculate color distance using a simple Euclidean distance
  const distance = Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
  
  // Return true if the colors are too similar (threshold can be adjusted)
  return distance < 30; // Lower threshold means colors need to be more different
}

// Convert hex color to RGB
function hexToRgb(hex) {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Parse the hex values
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  return { r, g, b };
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

// Get random position that ensures the circle is fully visible
function getRandomPosition(size) {
  const containerRect = circlesContainer.getBoundingClientRect();
  const maxX = containerRect.width - size;
  const maxY = containerRect.height - size;
  
  return {
    x: Math.floor(Math.random() * maxX),
    y: Math.floor(Math.random() * maxY)
  };
}

// Get random size for the circle
function getRandomSize() {
  return Math.floor(Math.random() * (MAX_CIRCLE_SIZE - MIN_CIRCLE_SIZE + 1)) + MIN_CIRCLE_SIZE;
}

// Check if circle overlaps with existing circles
function checkOverlap(newCircle, existingCircles) {
  for (const circle of existingCircles) {
    const x1 = newCircle.x;
    const y1 = newCircle.y;
    const r1 = newCircle.size / 2;
    
    const x2 = circle.x;
    const y2 = circle.y;
    const r2 = circle.size / 2;
    
    // Calculate distance between circle centers
    const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    
    // Check if circles overlap
    if (distance < (r1 + r2)) {
      return true;
    }
  }
  return false;
}

// Create color circles for the current round
function createColorCircles() {
  // Clear previous circles
  circlesContainer.innerHTML = '';
  
  // Shuffle the colors array
  const shuffledColors = [...colors].sort(() => Math.random() - 0.5);
  
  // Create circles for each color
  const placedCircles = [];
  
  shuffledColors.forEach(color => {
    const circle = document.createElement('div');
    circle.className = 'color-circle';
    
    // Generate random size
    const size = getRandomSize();
    
    // Try to find a non-overlapping position
    let position;
    let attempts = 0;
    let maxAttempts = 50;
    let positionFound = false;
    
    // Keep trying until we find a position or run out of attempts
    while (!positionFound && attempts < maxAttempts) {
      position = getRandomPosition(size);
      
      // Check if this position overlaps with existing circles
      const newCircle = {
        x: position.x,
        y: position.y,
        size: size
      };
      
      if (!checkOverlap(newCircle, placedCircles)) {
        positionFound = true;
        placedCircles.push(newCircle);
      }
      
      attempts++;
    }
    
    // If we couldn't find a non-overlapping position, use the last one
    if (!positionFound) {
      position = getRandomPosition(size);
      placedCircles.push({
        x: position.x,
        y: position.y,
        size: size
      });
    }
    
    // Set circle styles
    circle.style.backgroundColor = color;
    circle.style.width = `${size}px`;
    circle.style.height = `${size}px`;
    circle.style.left = `${position.x}px`;
    circle.style.top = `${position.y}px`;
    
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

//use the ethers.min.js, update html to connect to viper contract - mr theiss examples