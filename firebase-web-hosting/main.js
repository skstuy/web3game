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

// Web3 instance for blockchain integration
let gameWeb3;

// Initialize web3 functionality
function initWeb3() {
  if (typeof GameWeb3 !== 'undefined') {
    gameWeb3 = new GameWeb3();
    gameWeb3.init();
  } else {
    console.error("GameWeb3 class not found!");
  }
}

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

// Create a new round with new colors that are more similar
function createNewRound() {
  // Generate target color first
  targetColor = generateRandomColor();
  const targetRgb = hexToRgb(targetColor);
  
  // Generate distinct random colors for other circles, but keep them somewhat similar
  colors = [targetColor]; // Include target color in the array
  
  // Generate remaining similar but distinct colors
  while (colors.length < NUM_CIRCLES) {
    // Create a similar color by applying small variations to the target color
    const variation = 40; // Smaller number = more similar colors
    
    // Apply random variations to each RGB component
    const r = Math.max(0, Math.min(255, targetRgb.r + (Math.random() * variation * 2 - variation)));
    const g = Math.max(0, Math.min(255, targetRgb.g + (Math.random() * variation * 2 - variation)));
    const b = Math.max(0, Math.min(255, targetRgb.b + (Math.random() * variation * 2 - variation)));
    
    const newColor = rgbToHex(Math.round(r), Math.round(g), Math.round(b));
    
    // Only add if it's not too similar or too different
    if (!colors.includes(newColor) && !isColorTooSimilar(newColor, targetColor) && !isColorTooDifferent(newColor, targetColor)) {
      colors.push(newColor);
    }
  }
  
  // Update UI with new colors
  updateTargetColor();
  createColorCircles();
}

// Check if two colors are too similar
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
  return distance < 15; // Lower threshold = higher difficulty (colors need to be more different)
}

// Check if two colors are too different
function isColorTooDifferent(color1, color2) {
  // Convert hex to RGB and check similarity
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  // Calculate color distance using a simple Euclidean distance
  const distance = Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
  
  // Return true if the colors are too different
  return distance > 100; // Higher threshold = higher difficulty (colors can't be too different)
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
  // Base color components
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  
  // Convert to hex
  return rgbToHex(r, g, b);
}

// Convert RGB to hex
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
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
    // Incorrect match - no penalty
    // Just keep the current score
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
  
  // Add blockchain score submission to end game screen
  if (score > 0) {
    createLeaderboardSubmitButton();
  }
}

// Start the game
function startGame() {
  console.log("Starting game..."); // Debug log
  gameStartDiv.classList.add('hidden');
  gameEndDiv.classList.add('hidden');
  gamePlayDiv.classList.remove('hidden');
  
  // Remove any previous blockchain submit button if it exists
  const submitScoreBtn = document.getElementById('submitScoreBtn');
  if (submitScoreBtn) {
    submitScoreBtn.remove();
  }
  
  initGame();
}

// Create a button to submit score to blockchain
function createLeaderboardSubmitButton() {
  // Check if button already exists
  let submitScoreBtn = document.getElementById('submitScoreBtn');
  
  if (!submitScoreBtn) {
    submitScoreBtn = document.createElement('button');
    submitScoreBtn.id = 'submitScoreBtn';
    submitScoreBtn.textContent = 'Submit Score to Leaderboard';
    submitScoreBtn.classList.add('submit-score-btn');
    
    // Add click event to submit score
    submitScoreBtn.addEventListener('click', async () => {
      submitScoreBtn.disabled = true;
      submitScoreBtn.textContent = 'Submitting...';
      
      try {
        if (gameWeb3) {
          const success = await gameWeb3.submitScore(score);
          if (success) {
            submitScoreBtn.textContent = 'Score Submitted!';
            submitScoreBtn.style.backgroundColor = '#2ecc71';
          } else {
            submitScoreBtn.textContent = 'Not a High Score';
            submitScoreBtn.style.backgroundColor = '#e74c3c';
            // Re-enable after 3 seconds
            setTimeout(() => {
              submitScoreBtn.disabled = false;
              submitScoreBtn.textContent = 'Submit Score to Leaderboard';
              submitScoreBtn.style.backgroundColor = '#3498db';
            }, 3000);
          }
        } else {
          submitScoreBtn.textContent = 'Connection Error';
          submitScoreBtn.style.backgroundColor = '#e74c3c';
          // Re-enable after 3 seconds
          setTimeout(() => {
            submitScoreBtn.disabled = false;
            submitScoreBtn.textContent = 'Submit Score to Leaderboard';
            submitScoreBtn.style.backgroundColor = '#3498db';
          }, 3000);
        }
      } catch (error) {
        console.error("Error submitting score:", error);
        submitScoreBtn.textContent = 'Error: Try Again';
        submitScoreBtn.style.backgroundColor = '#e74c3c';
        // Re-enable after 3 seconds
        setTimeout(() => {
          submitScoreBtn.disabled = false;
          submitScoreBtn.textContent = 'Submit Score to Leaderboard';
          submitScoreBtn.style.backgroundColor = '#3498db';
        }, 3000);
      }
    });
    
    // Append to game end div
    gameEndDiv.appendChild(submitScoreBtn);
  }
}

// Ensure we attach event listeners after DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log("DOM fully loaded");
  // Make sure all elements are properly selected
  if (gameStartBtn) {
    console.log("Start button found, attaching click handler");
    gameStartBtn.addEventListener('click', startGame);
  } else {
    console.error("Start button not found!");
  }
  
  if (playAgainBtn) {
    console.log("Play again button found, attaching click handler");
    playAgainBtn.addEventListener('click', startGame);
  } else {
    console.error("Play again button not found!");
  }

  // Initialize web3 integration
  initWeb3();
});

// Also add immediate event handlers in case DOMContentLoaded has already fired
if (gameStartBtn) {
  gameStartBtn.addEventListener('click', startGame);
}

if (playAgainBtn) {
  playAgainBtn.addEventListener('click', startGame);
}

// Initialize web3 when the script loads
initWeb3();