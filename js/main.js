/**
 * Main Application Entry Point
 * Initializes the app and coordinates all modules
 */

// Wait for DOM to be ready — wrap initialization to surface errors more clearly
document.addEventListener('DOMContentLoaded', () => {
    try {
        App.init();
    } catch (err) {
        // Log full error and help the developer see where parsing/exec failed
        console.error('App.init failed during startup:', err);
        // If there's a SyntaxError parsing a resource, encourage dev to check console network and sources.
        if (err instanceof SyntaxError) {
            console.error('SyntaxError detected during startup. Check all JS/JSON files for invalid tokens or trailing commas.');
        }
    }
});

const App = {
    currentLevel: null,
    levels: [],
    // Use remote Imgur logo for now. Replace with a local path if you prefer.
    // If you'd rather host the image locally, save it to `assets/eklavya-logo.png`
    // and set this to that relative path.
    logoUrl: 'https://i.imgur.com/KKAeg2m.jpeg', // Remote logo URL

    /**
     * Initialize the application
     */
    async init() {
        // Initialize UI controller
        UIController.init();

        // Load logo
        this.loadLogo();

        // Load settings
        this.loadSettings();

        // Initialize audio manager
        const settings = Utils.loadFromStorage('gameSettings', {});
        AudioManager.init(settings.soundEnabled !== false);

        // Load levels
        await this.loadLevels();

        // Set up event listeners
        this.setupEventListeners();

        // Show home screen
        UIController.showScreen('home');
    },

    /**
     * Load logo image
     */
    loadLogo() {
        // Use setTimeout to ensure DOM is fully ready
        setTimeout(() => {
            const logoElement = document.getElementById('home-logo');
            if (logoElement) {
                const placeholderLogo = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'100\'%3E%3Crect fill=\'%23f0f0f0\' width=\'200\' height=\'100\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' font-family=\'Arial\' font-size=\'14\' fill=\'%23999\'%3EEklavya%3C/text%3E%3C/svg%3E';
                
                // Always show the logo container
                const logoContainer = document.querySelector('.logo-container');
                if (logoContainer) {
                    logoContainer.style.display = 'flex';
                }
                
                // Set logo to always be visible
                logoElement.style.display = 'block';
                logoElement.style.visibility = 'visible';
                logoElement.style.opacity = '1';
                
                // Try to load logo from URL or use placeholder
                if (this.logoUrl && this.logoUrl.trim() !== '') {
                    logoElement.src = this.logoUrl;
                    logoElement.setAttribute('referrerpolicy', 'no-referrer');
                    logoElement.onerror = () => {
                        // If logo fails to load, show placeholder
                        console.warn('Logo failed to load, showing placeholder');
                        logoElement.src = placeholderLogo;
                        logoElement.onerror = null; // Prevent infinite loop
                    };
                    logoElement.onload = () => {
                        console.log('Logo loaded successfully');
                    };
                } else {
                    // Show placeholder if no URL is set
                    console.log('No logo URL set, showing placeholder');
                    logoElement.src = placeholderLogo;
                }
            } else {
                console.warn('Logo element not found');
            }
        }, 100);
    },

    /**
     * Load game levels
     */
    async loadLevels() {
        try {
            // Load level configuration
            const config = await ConfigLoader.loadConfig('configs/level1.json');
            this.levels = [config];
            this.currentLevel = 0;

            // Load levels into UI
            UIController.loadLevels(this.levels);
        } catch (error) {
            console.error('Error loading levels:', error);
            UIController.showToast('Failed to load game levels', 'error', 5000);
        }
    },

    /**
     * Load settings from localStorage
     */
    loadSettings() {
        const settings = Utils.loadFromStorage('gameSettings', {
            soundEnabled: true,
            timerEnabled: true,
            theme: 'light'
        });

        // Apply theme
        UIController.applyTheme(settings.theme || 'light');

        // Update settings UI
        const soundToggle = document.getElementById('sound-toggle');
        const timerToggle = document.getElementById('timer-toggle');
        const themeSelect = document.getElementById('theme-select');

        if (soundToggle) soundToggle.checked = settings.soundEnabled !== false;
        if (timerToggle) timerToggle.checked = settings.timerEnabled !== false;
        if (themeSelect) themeSelect.value = settings.theme || 'light';
    },

    /**
     * Save settings to localStorage
     */
    saveSettings() {
        const settings = {
            soundEnabled: document.getElementById('sound-toggle').checked,
            timerEnabled: document.getElementById('timer-toggle').checked,
            theme: document.getElementById('theme-select').value
        };

        Utils.saveToStorage('gameSettings', settings);

        // Apply settings
        AudioManager.enabled = settings.soundEnabled;
        if (settings.soundEnabled) {
            // Try to resume/create audio context when user enables sound
            try { AudioManager.resumeContext(); } catch (e) { /* ignore */ }
        }
        UIController.applyTheme(settings.theme);
    },

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        // Home screen buttons
        const playBtn = document.getElementById('play-btn');
        const howToPlayBtn = document.getElementById('how-to-play-btn');
        const settingsBtnHome = document.getElementById('settings-btn-home');

        if (playBtn) {
            playBtn.addEventListener('click', async () => {
                // Start the game directly
                try {
                    // Ensure audio context is resumed from this user gesture so sounds will work
                    try { await AudioManager.resumeContext(); } catch(e) { /* ignore */ }
                    // Ensure levels are loaded
                    if (this.levels.length === 0) {
                        await this.loadLevels();
                    }
                    // Start level 0 if available
                    if (this.levels.length > 0) {
                        await this.startLevel(0);
                    } else {
                        UIController.showToast('Failed to load game. Please refresh the page.', 'error', 5000);
                    }
                } catch (error) {
                    console.error('Error starting game:', error);
                    UIController.showToast('Failed to start game. Please try again.', 'error', 5000);
                }
            });
        }

        if (howToPlayBtn) {
            howToPlayBtn.addEventListener('click', () => {
                document.getElementById('how-to-play-modal').style.display = 'flex';
            });
        }

        if (settingsBtnHome) {
            settingsBtnHome.addEventListener('click', () => {
                UIController.showScreen('settings');
            });
        }

        // Level select screen
        const backToHome = document.getElementById('back-to-home');
        if (backToHome) {
            backToHome.addEventListener('click', () => {
                UIController.showScreen('home');
            });
        }

        // Level grid click handlers (delegated)
        const levelGrid = document.getElementById('level-grid');
        if (levelGrid) {
            levelGrid.addEventListener('click', (e) => {
                const playBtn = e.target.closest('[data-level-index]');
                if (playBtn) {
                    const levelIndex = parseInt(playBtn.getAttribute('data-level-index'));
                    this.startLevel(levelIndex);
                }
            });
        }

        // Game screen buttons
        const hintBtn = document.getElementById('hint-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const settingsBtnGame = document.getElementById('settings-btn-game');
        const retryBtn = document.getElementById('retry-btn');

        if (hintBtn) {
            hintBtn.addEventListener('click', () => {
                Game.useHint();
            });
        }

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                Game.pause();
            });
        }

        if (settingsBtnGame) {
            settingsBtnGame.addEventListener('click', () => {
                Game.pause();
                UIController.showScreen('settings');
            });
        }

        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.startLevel(this.currentLevel);
            });
        }

        // Pause modal buttons
        const resumeBtn = document.getElementById('resume-btn');
        const quitBtn = document.getElementById('quit-btn');

        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => {
                Game.resume();
            });
        }

        if (quitBtn) {
            quitBtn.addEventListener('click', () => {
                Game.reset();
                UIController.showScreen('home');
                document.getElementById('pause-modal').style.display = 'none';
            });
        }

        // Success screen buttons
        const playAgainBtn = document.getElementById('play-again-btn');
        const nextLevelBtn = document.getElementById('next-level-btn');
        const homeFromSuccessBtn = document.getElementById('home-from-success-btn');

        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.startLevel(this.currentLevel);
            });
        }

        if (nextLevelBtn) {
            nextLevelBtn.addEventListener('click', () => {
                if (this.currentLevel < this.levels.length - 1) {
                    this.startLevel(this.currentLevel + 1);
                }
            });
        }

        if (homeFromSuccessBtn) {
            homeFromSuccessBtn.addEventListener('click', () => {
                Game.reset();
                UIController.showScreen('home');
            });
        }

        // Settings screen
        const closeSettingsBtn = document.getElementById('close-settings-btn');
        const soundToggle = document.getElementById('sound-toggle');
        const timerToggle = document.getElementById('timer-toggle');
        const themeSelect = document.getElementById('theme-select');

        if (closeSettingsBtn) {
            closeSettingsBtn.addEventListener('click', () => {
                // Save settings
                this.saveSettings();

                // If settings were opened during an active game, reset the game and redirect to home
                try {
                    const pauseModal = document.getElementById('pause-modal');
                    if (pauseModal) pauseModal.style.display = 'none';
                } catch (e) {}

                if (Game && Game.isGameActive) {
                    Game.reset();
                }

                UIController.showScreen('home');
            });
        }

        if (soundToggle) {
            soundToggle.addEventListener('change', () => {
                this.saveSettings();
            });
        }

        if (timerToggle) {
            timerToggle.addEventListener('change', () => {
                this.saveSettings();
            });
        }

        if (themeSelect) {
            themeSelect.addEventListener('change', () => {
                this.saveSettings();
            });
        }

        // How to play modal
        const closeHowToPlay = document.getElementById('close-how-to-play');
        if (closeHowToPlay) {
            closeHowToPlay.addEventListener('click', () => {
                document.getElementById('how-to-play-modal').style.display = 'none';
            });
        }

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            // ESC key to pause/resume
            if (e.key === 'Escape' && Game.isGameActive) {
                if (Game.isPaused) {
                    Game.resume();
                } else {
                    Game.pause();
                }
            }

            // H key for hint
            if (e.key === 'h' || e.key === 'H') {
                if (Game.isGameActive && !Game.isPaused) {
                    Game.useHint();
                }
            }
        });
    },

    /**
     * Start a level
     * @param {number} levelIndex - Index of level to start
     */
    async startLevel(levelIndex) {
        try {
            // Ensure levels are loaded
            if (this.levels.length === 0) {
                await this.loadLevels();
            }

            if (levelIndex < 0 || levelIndex >= this.levels.length) {
                console.error('Invalid level index:', levelIndex, 'Available levels:', this.levels.length);
                UIController.showToast('Invalid level. Please try again.', 'error', 3000);
                return;
            }

            this.currentLevel = levelIndex;
            const config = this.levels[levelIndex];

            if (!config) {
                console.error('Config is null for level index:', levelIndex);
                UIController.showToast('Game configuration not found.', 'error', 3000);
                return;
            }

            // Reset game
            Game.reset();

            // Initialize and start game
            await Game.init(config);
        } catch (error) {
            console.error('Error starting game:', error);
            UIController.showToast(`Failed to start game: ${error.message}`, 'error', 5000);
        }
    }
};

// Export for use in other modules (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}

