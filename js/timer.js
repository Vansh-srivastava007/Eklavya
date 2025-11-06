/**
 * Timer Module
 * Handles game timer functionality (countdown and stopwatch)
 */

const Timer = {
    startTime: null,
    elapsedTime: 0,
    timeLimit: 0,
    intervalId: null,
    isRunning: false,
    onTimeUp: null,
    onUpdate: null,

    /**
     * Initialize timer with configuration
     * @param {Object} config - Game configuration
     * @param {Function} onTimeUp - Callback when time is up
     * @param {Function} onUpdate - Callback when time updates
     */
    init(config, onTimeUp = null, onUpdate = null) {
        this.timeLimit = config?.scoreSystem?.timeLimit || 0;
        this.elapsedTime = 0;
        this.startTime = null;
        this.isRunning = false;
        this.onTimeUp = onTimeUp;
        this.onUpdate = onUpdate;
        
        // Clear any existing interval
        this.stop();
    },

    /**
     * Start the timer
     */
    start() {
        if (this.isRunning) return;
        
        this.startTime = Date.now() - (this.elapsedTime * 1000);
        this.isRunning = true;
        
        this.intervalId = setInterval(() => {
            this.update();
        }, 100); // Update every 100ms for smooth display
    },

    /**
     * Update timer and check for time limit
     */
    update() {
        if (!this.isRunning) return;
        
        this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        
        // Call update callback
        if (this.onUpdate) {
            this.onUpdate(this.getDisplayTime(), this.getRemainingTime());
        }
        
        // Check if time limit reached
        if (this.timeLimit > 0 && this.elapsedTime >= this.timeLimit) {
            this.stop();
            if (this.onTimeUp) {
                this.onTimeUp();
            }
        }
    },

    /**
     * Stop the timer
     */
    stop() {
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    },

    /**
     * Pause the timer
     */
    pause() {
        if (this.isRunning) {
            this.stop();
        }
    },

    /**
     * Resume the timer
     */
    resume() {
        if (!this.isRunning && this.startTime !== null) {
            this.start();
        }
    },

    /**
     * Reset the timer
     */
    reset() {
        this.stop();
        this.elapsedTime = 0;
        this.startTime = null;
    },

    /**
     * Get formatted display time (MM:SS)
     * @returns {string} Formatted time string
     */
    getDisplayTime() {
        return Utils.formatTime(this.elapsedTime);
    },

    /**
     * Get remaining time if time limit is set
     * @returns {number|null} Remaining seconds or null if no limit
     */
    getRemainingTime() {
        if (this.timeLimit <= 0) return null;
        const remaining = this.timeLimit - this.elapsedTime;
        return remaining > 0 ? remaining : 0;
    },

    /**
     * Get elapsed time in seconds
     * @returns {number} Elapsed time
     */
    getElapsedTime() {
        return this.elapsedTime;
    },

    /**
     * Check if timer is running
     * @returns {boolean} True if running
     */
    isActive() {
        return this.isRunning;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Timer;
}

