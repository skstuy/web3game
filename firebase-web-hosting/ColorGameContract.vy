#pragma version 0.4.0
# contract - A simple leaderboard contract for the Color Match Game

struct PlayerScore:
    player: address  # Player's wallet address
    score: uint256   # Player's score
    timestamp: uint256  # When the score was recorded

# State variables
scores: public(DynArray[PlayerScore, 100])  # Dynamic array of scores, max 100 entries
owner: public(address)  # Contract owner

# Events for logging
event ScoreAdded:
    player: address
    score: uint256
    timestamp: uint256

event ScoreUpdated:
    player: address
    oldScore: uint256
    newScore: uint256
    timestamp: uint256

# Initialize contract
@deploy
def __init__():
    self.owner = msg.sender

# Add a new score to the leaderboard
@external
def addScore(score: uint256):
    # Create the new score entry
    new_score: PlayerScore = PlayerScore({
        player: msg.sender,
        score: score,
        timestamp: block.timestamp
    })
    
    # Check if player already has a score
    player_index: int256 = self._findPlayerIndex(msg.sender)
    
    if player_index >= 0:
        # Player already has a score, update if new score is higher
        current_score: uint256 = self.scores[player_index].score
        if score > current_score:
            old_score: uint256 = self.scores[player_index].score
            self.scores[player_index] = new_score
            log ScoreUpdated(msg.sender, old_score, score, block.timestamp)
    else:
        # No existing score found, add new one
        if len(self.scores) < 100:  # If we have space, just add
            self.scores.append(new_score)
            log ScoreAdded(msg.sender, score, block.timestamp)
        else:
            # Find the lowest score and replace if new score is higher
            lowest_index: uint256 = self._findLowestScoreIndex()
            if score > self.scores[lowest_index].score:
                self.scores[lowest_index] = new_score
                log ScoreAdded(msg.sender, score, block.timestamp)

# Get player's current score
@view
@external
def getPlayerScore(player: address) -> uint256:
    index: int256 = self._findPlayerIndex(player)
    if index >= 0:
        return self.scores[index].score
    else:
        return 0  # Return 0 if player not found

# Get top N scores (up to 10)
@view
@external
def getTopScores(n: uint256) -> (address[10], uint256[10], uint256[10]):
    # Ensure n doesn't exceed our max return size or the available scores
    count: uint256 = min(n, min(10, len(self.scores)))
    
    # Create temporary sorted array by manually copying
    temp_scores: DynArray[PlayerScore, 100] = []
    
    # Manually copy each element from scores to temp_scores
    for i: uint256 in range(100):
        if i >= len(self.scores):
            break
        temp_scores.append(self.scores[i])
    
    # Simple bubble sort (adequate for small arrays)
    for i: uint256 in range(100):
        if i >= len(temp_scores):
            break
        for j: uint256 in range(100):
            if j >= len(temp_scores) - 1 or j >= len(temp_scores) - i - 1:
                break
            if temp_scores[j].score < temp_scores[j + 1].score:
                # Swap
                temp: PlayerScore = temp_scores[j]
                temp_scores[j] = temp_scores[j + 1]
                temp_scores[j + 1] = temp
    
    # Create return arrays
    players: address[10] = empty(address[10])
    scores: uint256[10] = empty(uint256[10])
    timestamps: uint256[10] = empty(uint256[10])
    
    # Fill in the return arrays with the top scores
    for i: uint256 in range(10):
        if i < count:
            players[i] = temp_scores[i].player
            scores[i] = temp_scores[i].score
            timestamps[i] = temp_scores[i].timestamp
    
    return (players, scores, timestamps)

# Get the number of scores recorded
@view
def getScoreCount() -> uint256:
    return len(self.scores) 

# Internal function to find a player's index in the scores array
@internal
@view
def _findPlayerIndex(player: address) -> int256:
    for i: uint256 in range(100):
        if i >= len(self.scores):
            break
        if self.scores[i].player == player:
            return convert(i, int256)
    return -1  # Not found

# Internal function to find the index of the lowest score
@internal
@view
def _findLowestScoreIndex() -> uint256:
    if len(self.scores) == 0:
        return 0
        
    lowest_index: uint256 = 0
    lowest_score: uint256 = self.scores[0].score
    
    for i: uint256 in range(100):
        if i >= len(self.scores):
            break
        if self.scores[i].score < lowest_score:
            lowest_score = self.scores[i].score
            lowest_index = i
    
    return lowest_index