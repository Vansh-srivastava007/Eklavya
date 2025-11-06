/**
 * Audio Manager
 * Handles sound effects and audio playback
 */

const AudioManager = {
    enabled: true,
    sounds: {
        correct: null,
        wrong: null,
        complete: null,
        hint: null
    },
    audioContext: null,

    /**
     * Initialize audio manager
     * @param {boolean} enabled - Whether audio is enabled
     */
    init(enabled = true) {
        this.enabled = enabled;
        
        // Try to create audio context (may fail in some browsers)
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }

        // Load audio files (if available)
        this.loadSounds();
    },

    /**
     * Ensure audio context exists (create lazily) and resume if suspended.
     * Best-effort: resume must be called from a user gesture in some browsers.
     */
    async resumeContext() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.audioContext && this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
                console.log('AudioContext resumed');
            }
        } catch (e) {
            // Non-fatal: browsers may block resume unless in a user gesture
            console.warn('AudioContext resume failed or not allowed yet:', e);
        }
    },

    /**
     * Load sound files
     */
    loadSounds() {
        // Placeholder for actual audio files
        // Audio files should be placed in assets/audio/ directory
        // Uncomment and update paths when audio files are available
        
        /*
        this.sounds.correct = new Audio('assets/audio/correct.mp3');
        this.sounds.wrong = new Audio('assets/audio/wrong.mp3');
        this.sounds.complete = new Audio('assets/audio/complete.mp3');
        this.sounds.hint = new Audio('assets/audio/hint.mp3');
        
        // Preload sounds
        Object.values(this.sounds).forEach(sound => {
            if (sound) {
                sound.preload = 'auto';
                sound.volume = 0.5;
            }
        });
        */
    },

    /**
     * Play a sound effect
     * @param {string} soundName - Name of sound to play ('correct', 'wrong', 'complete', 'hint')
     */
    play(soundName) {
        if (!this.enabled) return;
        
        // If audio files are loaded, play them
        if (this.sounds[soundName]) {
            try {
                const sound = this.sounds[soundName].cloneNode();
                sound.volume = 0.5;
                sound.play().catch(error => {
                    console.warn(`Failed to play sound ${soundName}:`, error);
                });
            } catch (error) {
                console.warn(`Error playing sound ${soundName}:`, error);
            }
        } else {
            // Fallback: Generate simple beep using Web Audio API
            this.playBeep(soundName);
        }
    },

    /**
     * Generate a simple beep sound using Web Audio API
     * @param {string} type - Type of sound ('correct', 'wrong', 'complete', 'hint')
     */
    playBeep(type) {
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Different frequencies for different sounds
            const frequencies = {
                correct: 800,
                wrong: 400,
                complete: 1000,
                hint: 600
            };
            
            oscillator.frequency.value = frequencies[type] || 600;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        } catch (error) {
            console.warn('Failed to generate beep:', error);
        }
    },

    /**
     * Enable audio
     */
    enable() {
        this.enabled = true;
    },

    /**
     * Disable audio
     */
    disable() {
        this.enabled = false;
    },

    /**
     * Toggle audio on/off
     * @returns {boolean} New enabled state
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    },

    /**
     * Check if audio is enabled
     * @returns {boolean} True if enabled
     */
    isEnabled() {
        return this.enabled;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioManager;
}

