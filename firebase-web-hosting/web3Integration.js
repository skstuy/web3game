// Web3 integration for Color Match Game
// This file handles all blockchain interactions

// Default contract address (replace with your actual deployed contract address)
let CONTRACT_ADDRESS = "0x994f1E9F9f48a2D6356BcB3A2b4D096f4c99a983"; // Example default address

// Game web3 object
class GameWeb3 {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.abi = null;
    this.isConnected = false;
    this.playerAddress = null;
    this.statusElement = document.createElement('div');
    this.statusElement.id = 'web3-status';
    this.playerScoreElement = document.createElement('div');
    this.playerScoreElement.id = 'player-score';
    this.leaderboardElement = document.createElement('div');
    this.leaderboardElement.id = 'leaderboard';
    
    // Get stored address from localStorage if available
    if (localStorage.getItem('colorGameContractAddress')) {
      CONTRACT_ADDRESS = localStorage.getItem('colorGameContractAddress');
    }
  }

  // Initialize the web3 components and UI
  async init() {
    // Create and append web3 UI elements
    this.createUI();
    
    // Try to load the contract ABI
    await this.loadABI();
    
    // Check if MetaMask is installed
    if (window.ethereum) {
      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          this.handleDisconnect();
        } else {
          this.playerAddress = accounts[0];
          this.updateConnectionStatus();
          this.loadPlayerScore();
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload(); // Reload the page to prevent any issues
      });
      
      // Try to connect if previously connected
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await this.connect();
        }
      } catch (error) {
        console.error("Failed to check for existing connection:", error);
      }
    }
  }

  // Load ABI from external file or use the provided one
  async loadABI() {
    try {
      this.statusElement.textContent = 'Loading contract ABI...';
      
      // Try to fetch ABI from file
      try {
        const response = await fetch('./abi.json');
        if (response.ok) {
          this.abi = await response.json();
          console.log("ABI loaded from file successfully:", this.abi);
          this.statusElement.textContent = 'Contract ABI loaded';
          return;
        } else {
          throw new Error("Failed to load ABI from file");
        }
      } catch (fetchError) {
        console.warn("Failed to load ABI from file:", fetchError);
        
        // If file loading fails, use the hardcoded ABI
        this.abi = [
          {
            "inputs": [],
            "stateMutability": "nonpayable",
            "type": "constructor"
          },
          {
            "anonymous": false,
            "inputs": [
              {
                "indexed": false,
                "internalType": "address",
                "name": "player",
                "type": "address"
              },
              {
                "indexed": false,
                "internalType": "uint256",
                "name": "score",
                "type": "uint256"
              },
              {
                "indexed": false,
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
              }
            ],
            "name": "ScoreAdded",
            "type": "event"
          },
          {
            "anonymous": false,
            "inputs": [
              {
                "indexed": false,
                "internalType": "address",
                "name": "player",
                "type": "address"
              },
              {
                "indexed": false,
                "internalType": "uint256",
                "name": "oldScore",
                "type": "uint256"
              },
              {
                "indexed": false,
                "internalType": "uint256",
                "name": "newScore",
                "type": "uint256"
              },
              {
                "indexed": false,
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
              }
            ],
            "name": "ScoreUpdated",
            "type": "event"
          },
          {
            "inputs": [
              {
                "internalType": "uint256",
                "name": "score",
                "type": "uint256"
              }
            ],
            "name": "addScore",
            "outputs": [],
            "stateMutability": "nonpayable",
            "type": "function"
          },
          {
            "inputs": [
              {
                "internalType": "address",
                "name": "player",
                "type": "address"
              }
            ],
            "name": "getPlayerScore",
            "outputs": [
              {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
              }
            ],
            "stateMutability": "view",
            "type": "function"
          },
          {
            "inputs": [
              {
                "internalType": "uint256",
                "name": "n",
                "type": "uint256"
              }
            ],
            "name": "getTopScores",
            "outputs": [
              {
                "internalType": "address[10]",
                "name": "",
                "type": "address[10]"
              },
              {
                "internalType": "uint256[10]",
                "name": "",
                "type": "uint256[10]"
              },
              {
                "internalType": "uint256[10]",
                "name": "",
                "type": "uint256[10]"
              }
            ],
            "stateMutability": "view",
            "type": "function"
          },
          {
            "inputs": [],
            "name": "getScoreCount",
            "outputs": [
              {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
              }
            ],
            "stateMutability": "view",
            "type": "function"
          },
          {
            "inputs": [],
            "name": "owner",
            "outputs": [
              {
                "internalType": "address",
                "name": "",
                "type": "address"
              }
            ],
            "stateMutability": "view",
            "type": "function"
          },
          {
            "inputs": [
              {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
              }
            ],
            "name": "scores",
            "outputs": [
              {
                "internalType": "address",
                "name": "player",
                "type": "address"
              },
              {
                "internalType": "uint256",
                "name": "score",
                "type": "uint256"
              },
              {
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
              }
            ],
            "stateMutability": "view",
            "type": "function"
          }
        ];
        
        console.log("Using hardcoded ABI");
        this.statusElement.textContent = 'Using built-in contract ABI';
      }
    } catch (error) {
      console.error("Error loading ABI:", error);
      this.statusElement.textContent = 'Error loading ABI: ' + error.message;
    }
  }

  // Create UI elements for web3 integration
  createUI() {
    // Create container
    const web3Container = document.createElement('div');
    web3Container.id = 'web3-container';
    web3Container.classList.add('web3-container');
    
    // Create connect button
    const connectButton = document.createElement('button');
    connectButton.id = 'connect-button';
    connectButton.textContent = 'Connect Wallet';
    connectButton.addEventListener('click', () => this.connect());
    
    // Create a small display for the current contract address
    const addressDisplay = document.createElement('div');
    addressDisplay.style.fontSize = '12px';
    addressDisplay.style.marginBottom = '10px';
    addressDisplay.style.wordBreak = 'break-all';
    addressDisplay.innerHTML = `<strong>Contract:</strong> <span title="${CONTRACT_ADDRESS}">${CONTRACT_ADDRESS.substring(0, 8)}...${CONTRACT_ADDRESS.substring(36)}</span>`;
    
    // Create leaderboard refresh button
    const refreshButton = document.createElement('button');
    refreshButton.id = 'refresh-leaderboard';
    refreshButton.textContent = 'Refresh Leaderboard';
    refreshButton.addEventListener('click', () => this.loadLeaderboard());
    
    // Style the elements
    web3Container.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background-color: rgba(255, 255, 255, 0.8);
      padding: 15px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      z-index: 1000;
      max-width: 300px;
    `;
    
    this.statusElement.style.cssText = `
      margin-bottom: 10px;
      font-weight: bold;
    `;
    
    this.playerScoreElement.style.cssText = `
      margin-bottom: 10px;
      display: none;
    `;
    
    this.leaderboardElement.style.cssText = `
      max-height: 300px;
      overflow-y: auto;
      margin-top: 10px;
      display: none;
    `;
    
    connectButton.style.cssText = `
      background-color: #3498db;
      color: white;
      border: none;
      padding: 8px 15px;
      border-radius: 4px;
      cursor: pointer;
      margin-right: 5px;
    `;
    
    refreshButton.style.cssText = `
      background-color: #2ecc71;
      color: white;
      border: none;
      padding: 8px 15px;
      border-radius: 4px;
      cursor: pointer;
    `;
    
    // Assemble the UI
    web3Container.appendChild(this.statusElement);
    web3Container.appendChild(addressDisplay);
    web3Container.appendChild(this.playerScoreElement);
    web3Container.appendChild(connectButton);
    web3Container.appendChild(refreshButton);
    web3Container.appendChild(this.leaderboardElement);
    
    // Add to document when DOM is ready
    if (document.body) {
      document.body.appendChild(web3Container);
    } else {
      window.addEventListener('DOMContentLoaded', () => {
        document.body.appendChild(web3Container);
      });
    }
    
    // Set initial status
    this.statusElement.textContent = 'Not connected';
  }

  // Connect to MetaMask
  async connect() {
    if (!this.abi) {
      this.statusElement.textContent = 'ABI not loaded. Please refresh the page.';
      return false;
    }
    
    if (!CONTRACT_ADDRESS) {
      this.statusElement.textContent = 'Contract address not set';
      return false;
    }
    
    if (window.ethereum) {
      try {
        this.statusElement.textContent = 'Connecting...';
        
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        this.playerAddress = accounts[0];
        
        // Check if we're using ethers v5 or v6
        if (ethers.providers && ethers.providers.Web3Provider) {
          // Ethers v5
          this.provider = new ethers.providers.Web3Provider(window.ethereum);
          this.signer = this.provider.getSigner();
        } else {
          // Ethers v6
          this.provider = new ethers.BrowserProvider(window.ethereum);
          this.signer = await this.provider.getSigner();
        }
        
        // Verify the contract exists by checking code at the address
        try {
          this.statusElement.textContent = 'Verifying contract...';
          let code;
          if (this.provider.getCode) {
            code = await this.provider.getCode(CONTRACT_ADDRESS);
          } else {
            code = await this.provider.getCode(CONTRACT_ADDRESS);
          }
          
          if (code === '0x' || code === '0x0') {
            this.statusElement.textContent = 'No contract at this address!';
            return false;
          }
        } catch (verifyError) {
          console.error("Error verifying contract:", verifyError);
          this.statusElement.textContent = 'Error verifying contract: ' + verifyError.message;
          return false;
        }
        
        // Create contract instance
        try {
          this.contract = new ethers.Contract(CONTRACT_ADDRESS, this.abi, this.signer);
        } catch (contractError) {
          console.error("Error creating contract instance:", contractError);
          this.statusElement.textContent = 'Error creating contract: ' + contractError.message;
          return false;
        }
        
        // Test a simple contract call to verify connection
        try {
          const owner = await this.contract.owner();
          console.log("Contract owner:", owner);
        } catch (callError) {
          console.error("Contract call error:", callError);
          this.statusElement.textContent = 'Contract call failed: ' + callError.message;
          return false;
        }
        
        this.isConnected = true;
        this.updateConnectionStatus();
        
        // Load player data and leaderboard
        await this.loadPlayerScore();
        await this.loadLeaderboard();
        
        return true;
      } catch (error) {
        console.error("Connection error:", error);
        this.statusElement.textContent = `Connection failed: ${error.message}`;
        return false;
      }
    } else {
      this.statusElement.textContent = 'MetaMask not installed';
      alert('MetaMask is required to use this feature. Please install MetaMask and refresh the page.');
      return false;
    }
  }

  // Handle disconnection
  handleDisconnect() {
    this.isConnected = false;
    this.playerAddress = null;
    this.contract = null;
    this.signer = null;
    this.updateConnectionStatus();
    this.playerScoreElement.style.display = 'none';
    this.leaderboardElement.style.display = 'none';
  }

  // Update connection status UI
  updateConnectionStatus() {
    if (this.isConnected && this.playerAddress) {
      const shortAddress = `${this.playerAddress.substring(0, 6)}...${this.playerAddress.substring(38)}`;
      this.statusElement.textContent = `Connected: ${shortAddress}`;
      this.statusElement.style.color = '#2ecc71'; // Green for connected
    } else {
      this.statusElement.textContent = 'Not connected';
      this.statusElement.style.color = '#e74c3c'; // Red for disconnected
    }
  }

  // Load player's score
  async loadPlayerScore() {
    if (!this.isConnected || !this.contract || !this.playerAddress) return;
    
    try {
      const score = await this.contract.getPlayerScore(this.playerAddress);
      if (score > 0) {
        this.playerScoreElement.textContent = `Your Best Score: ${score}`;
        this.playerScoreElement.style.display = 'block';
      } else {
        this.playerScoreElement.textContent = 'No score recorded yet';
        this.playerScoreElement.style.display = 'block';
      }
    } catch (error) {
      console.error("Error loading player score:", error);
      this.playerScoreElement.textContent = 'Error loading score';
      this.playerScoreElement.style.display = 'block';
    }
  }

  // Load the leaderboard
  async loadLeaderboard() {
    if (!this.isConnected || !this.contract) return;
    
    try {
      this.leaderboardElement.textContent = 'Loading leaderboard...';
      this.leaderboardElement.style.display = 'block';
      
      // Get the number of scores first to confirm contract is working
      try {
        const scoreCount = await this.contract.getScoreCount();
        console.log("Score count:", scoreCount.toString());
        
        if (scoreCount.toString() === "0") {
          this.leaderboardElement.innerHTML = '<h3>Leaderboard</h3><p>No scores recorded yet</p>';
          return;
        }
      } catch (countError) {
        console.error("Error getting score count:", countError);
        // Continue anyway, as getTopScores might still work
      }
      
      const [players, scores, timestamps] = await this.contract.getTopScores(10);
      
      let leaderboardHTML = '<h3>Leaderboard</h3><table style="width:100%; border-collapse: collapse;">';
      leaderboardHTML += '<tr><th style="text-align:left; padding:5px; border-bottom:1px solid #ddd;">Rank</th><th style="text-align:left; padding:5px; border-bottom:1px solid #ddd;">Player</th><th style="text-align:right; padding:5px; border-bottom:1px solid #ddd;">Score</th></tr>';
      
      let hasScores = false;
      
      for (let i = 0; i < 10; i++) {
        // Stop when we reach a zero address (empty slot)
        if (players[i] === '0x0000000000000000000000000000000000000000' || !scores[i] || scores[i].toString() === '0') {
          continue;
        }
        
        hasScores = true;
        
        // Highlight current player
        const isCurrentPlayer = players[i].toLowerCase() === this.playerAddress.toLowerCase();
        const playerStyle = isCurrentPlayer ? 'background-color:#e8f4f8; font-weight:bold;' : '';
        
        // Format address
        const formattedAddress = `${players[i].substring(0, 6)}...${players[i].substring(38)}`;
        
        // Format date if available
        let dateStr = '';
        if (timestamps[i] && timestamps[i].toString() !== '0') {
          const date = new Date(timestamps[i].toString() * 1000);
          dateStr = `<div style="font-size:0.8em; color:#777;">${date.toLocaleDateString()}</div>`;
        }
        
        leaderboardHTML += `<tr style="${playerStyle}">
          <td style="padding:5px; border-bottom:1px solid #eee;">${i + 1}</td>
          <td style="padding:5px; border-bottom:1px solid #eee;">${formattedAddress}${dateStr}</td>
          <td style="text-align:right; padding:5px; border-bottom:1px solid #eee;">${scores[i].toString()}</td>
        </tr>`;
      }
      
      leaderboardHTML += '</table>';
      
      if (!hasScores) {
        leaderboardHTML = '<h3>Leaderboard</h3><p>No scores recorded yet</p>';
      }
      
      this.leaderboardElement.innerHTML = leaderboardHTML;
    } catch (error) {
      console.error("Error loading leaderboard:", error);
      this.leaderboardElement.innerHTML = '<h3>Leaderboard</h3><p>Error loading leaderboard: ' + error.message + '</p>';
    }
  }

  // Submit a score to the blockchain
  async submitScore(score) {
    if (!this.isConnected || !this.contract) {
      const connected = await this.connect();
      if (!connected) return false;
    }
    
    try {
      this.statusElement.textContent = 'Checking current score...';
      
      // First check if this score is better than the player's current score
      const currentScore = await this.contract.getPlayerScore(this.playerAddress);
      
      // Only submit if it's better than current score
      if (currentScore < score) {
        this.statusElement.textContent = 'Submitting score...';
        const tx = await this.contract.addScore(score);
        this.statusElement.textContent = 'Waiting for confirmation...';
        
        await tx.wait();
        this.statusElement.textContent = 'Score submitted!';
        
        // Update player score and leaderboard
        await this.loadPlayerScore();
        await this.loadLeaderboard();
        
        return true;
      } else {
        this.statusElement.textContent = 'Not a high score';
        return false;
      }
    } catch (error) {
      console.error("Error submitting score:", error);
      this.statusElement.textContent = `Error: ${error.message}`;
      return false;
    }
  }
}

// Make GameWeb3 globally available
window.GameWeb3 = GameWeb3;
