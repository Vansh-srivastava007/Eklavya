/**
 * Score Manager
 * Handles score tracking, calculation, and persistence
 */

const ScoreManager = {
    currentScore: 0,
    maxScore: 0,
    correctClicks: 0,
    wrongClicks: 0,
    totalClicks: 0,
    pointsPerDifference: 10,
    penaltyForWrongClick: -2,

    /**
     * Initialize score manager with configuration
     * @param {Object} config - Game configuration
     */
    init(config) {
        this.currentScore = 0;
        this.correctClicks = 0;
        this.wrongClicks = 0;
        this.totalClicks = 0;
        
        if (config && config.scoreSystem) {
            this.pointsPerDifference = config.scoreSystem.pointsPerDifference || 10;
            this.penaltyForWrongClick = config.scoreSystem.penaltyForWrongClick || -2;
            this.maxScore = config.scoreSystem.maxScore || (config.totalDifferences * this.pointsPerDifference);
        } else {
            this.maxScore = 0;
        }
    },

    /**
     * Award points for finding a difference
     * @returns {number} Points awarded
     */
    awardPoints() {
        const points = this.pointsPerDifference;
        this.currentScore += points;
        this.correctClicks++;
        this.totalClicks++;
        
        // Ensure score doesn't go below 0
        if (this.currentScore < 0) {
            this.currentScore = 0;
        }
        
        return points;
    },

    /**
     * Deduct points for wrong click
     * @returns {number} Points deducted
     */
    deductPoints() {
        // No negative marking per user request: only record the wrong attempt
        this.wrongClicks++;
        this.totalClicks++;

        // Do not change currentScore when wrong
        return 0;
    },

    /**
     * Deduct points for using hint
     * @param {number} hintPenalty - Points to deduct (default from config)
     * @returns {number} Points deducted
     */
    deductHintPenalty(hintPenalty = -5) {
        this.currentScore += hintPenalty; // hintPenalty is already negative
        this.totalClicks++; // Count hint as a click for accuracy
        
        // Ensure score doesn't go below 0
        if (this.currentScore < 0) {
            this.currentScore = 0;
        }
        
        return Math.abs(hintPenalty);
    },

    /**
     * Get current score
     * @returns {number} Current score
     */
    getScore() {
        return this.currentScore;
    },

    /**
     * Get maximum possible score
     * @returns {number} Maximum score
     */
    getMaxScore() {
        return this.maxScore;
    },

    /**
     * Calculate accuracy percentage
     * @returns {number} Accuracy percentage (0-100)
     */
    getAccuracy() {
        return Utils.calculateAccuracy(this.correctClicks, this.totalClicks);
    },

    /**
     * Get statistics
     * @returns {Object} Statistics object
     */
    getStats() {
        return {
            score: this.currentScore,
            maxScore: this.maxScore,
            correctClicks: this.correctClicks,
            wrongClicks: this.wrongClicks,
            totalClicks: this.totalClicks,
            accuracy: this.getAccuracy()
        };
    },

    /**
     * Save score to localStorage
     * @param {string} levelId - Level identifier
     */
    saveScore(levelId) {
        const stats = this.getStats();
        const savedScores = Utils.loadFromStorage('gameScores', {});
        
        if (!savedScores[levelId] || stats.score > savedScores[levelId].bestScore) {
            savedScores[levelId] = {
                bestScore: stats.score,
                lastScore: stats.score,
                lastPlayed: new Date().toISOString(),
                timesPlayed: (savedScores[levelId]?.timesPlayed || 0) + 1
            };
            
            Utils.saveToStorage('gameScores', savedScores);
        } else {
            savedScores[levelId].lastScore = stats.score;
            savedScores[levelId].lastPlayed = new Date().toISOString();
            savedScores[levelId].timesPlayed = (savedScores[levelId].timesPlayed || 0) + 1;
            Utils.saveToStorage('gameScores', savedScores);
        }
    },

    /**
     * Reset score for new game
     */
    reset() {
        this.currentScore = 0;
        this.correctClicks = 0;
        this.wrongClicks = 0;
        this.totalClicks = 0;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScoreManager;
}

