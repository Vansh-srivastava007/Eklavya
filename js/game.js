/**
 * Game Logic
 * Core game functionality: image loading, click detection, difference tracking
 */

const Game = {
    config: null,
    images: {
        image1: null,
        image2: null
    },
    differences: [],
    foundDifferences: new Set(),
    hintsUsed: 0,
    isPaused: false,
    isGameActive: false,
    isProcessingClick: false,
    imageDimensions: {
        image1: { width: 0, height: 0 },
        image2: { width: 0, height: 0 }
    },

    /**
     * Initialize game with configuration
     * @param {Object} config - Game configuration
     */
    async init(config) {
        this.config = config;
        this.differences = [...config.differences];
        this.foundDifferences.clear();
        this.hintsUsed = 0;
        this.isPaused = false;
        this.isGameActive = false;
        this.imageDimensions = {
            image1: { width: 0, height: 0 },
            image2: { width: 0, height: 0 }
        };

        // Initialize score manager
        ScoreManager.init(config);
        ScoreManager.reset();

        // Initialize timer
        Timer.init(config, this.handleTimeUp.bind(this), this.handleTimerUpdate.bind(this));

        // Update UI
        UIController.updateScore(0, config.scoreSystem.maxScore);
        UIController.updateDifferencesCounter(0, config.totalDifferences);
        UIController.updateHintButton(
            config.hints?.available || false,
            (config.hints?.maxHints || 0) - this.hintsUsed
        );

        // Load images
        await this.loadImages();
    },

    /**
     * Load game images
     */
    async loadImages() {
        UIController.showLoading();

        // Show image container immediately (even if images are loading)
        if (UIController.elements.imageContainer) {
            UIController.elements.imageContainer.style.display = 'flex';
        }

        // Display images directly in DOM first (this bypasses CORS restrictions for display)
        UIController.loadImages(
            this.config.imageUrls.image1,
            this.config.imageUrls.image2
        );

        // Wait for images to load in DOM
        try {
            await new Promise((resolve, reject) => {
                let attempts = 0;
                const maxAttempts = 150; // 15 seconds max wait
                let img1Loaded = false;
                let img2Loaded = false;
                
                const checkComplete = () => {
                    if (img1Loaded && img2Loaded) {
                        resolve();
                        return;
                    }
                    
                    if (attempts >= maxAttempts) {
                        reject(new Error('Images took too long to load. Please check your internet connection and image URLs.'));
                        return;
                    }
                    
                    attempts++;
                    setTimeout(checkComplete, 100);
                };
                
                // Listen for load events on both images
                const img1 = UIController.elements.image1;
                const img2 = UIController.elements.image2;
                
                if (img1) {
                    const onImg1Load = () => {
                        if (img1.naturalWidth > 0 && img1.naturalHeight > 0) {
                            img1Loaded = true;
                            this.imageDimensions.image1 = {
                                width: img1.naturalWidth,
                                height: img1.naturalHeight
                            };
                            this.images.image1 = img1;
                        } else {
                            // Invalid dimensions, use default
                            img1Loaded = true;
                        }
                        if (img2Loaded) resolve();
                    };
                    
                    if (img1.complete) {
                        if (img1.naturalWidth > 0 && img1.naturalHeight > 0) {
                            onImg1Load();
                        } else {
                            // Image loaded but invalid, continue anyway
                            img1Loaded = true;
                            if (img2Loaded) resolve();
                        }
                    } else {
                        img1.addEventListener('load', onImg1Load);
                        img1.addEventListener('error', () => {
                            console.warn('Image 1 failed to load, using placeholder');
                            img1Loaded = true; // Mark as "handled" to prevent infinite wait
                            if (img2Loaded) resolve();
                        });
                    }
                } else {
                    img1Loaded = true; // No element, mark as loaded to not block
                }
                
                if (img2) {
                    const onImg2Load = () => {
                        if (img2.naturalWidth > 0 && img2.naturalHeight > 0) {
                            img2Loaded = true;
                            this.imageDimensions.image2 = {
                                width: img2.naturalWidth,
                                height: img2.naturalHeight
                            };
                            this.images.image2 = img2;
                        } else {
                            // Invalid dimensions, use default
                            img2Loaded = true;
                        }
                        if (img1Loaded) resolve();
                    };
                    
                    if (img2.complete) {
                        if (img2.naturalWidth > 0 && img2.naturalHeight > 0) {
                            onImg2Load();
                        } else {
                            // Image loaded but invalid, continue anyway
                            img2Loaded = true;
                            if (img1Loaded) resolve();
                        }
                    } else {
                        img2.addEventListener('load', onImg2Load);
                        img2.addEventListener('error', () => {
                            console.warn('Image 2 failed to load, using placeholder');
                            img2Loaded = true; // Mark as "handled" to prevent infinite wait
                            if (img1Loaded) resolve();
                        });
                    }
                } else {
                    img2Loaded = true; // No element, mark as loaded to not block
                }
                
                checkComplete();
            });

            // If images don't have valid dimensions, use default placeholder dimensions
            if (!this.imageDimensions.image1.width || !this.imageDimensions.image1.height) {
                console.warn('Image 1 has invalid dimensions, using default');
                this.imageDimensions.image1 = {
                    width: 600,
                    height: 400
                };
                // Ensure placeholder is shown
                if (UIController.elements.image1) {
                    UIController.elements.image1.src = UIController.elements.image1.src || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%23999'%3EImage Not Available%3C/text%3E%3C/svg%3E";
                }
            }

            if (!this.imageDimensions.image2.width || !this.imageDimensions.image2.height) {
                console.warn('Image 2 has invalid dimensions, using default');
                this.imageDimensions.image2 = {
                    width: 600,
                    height: 400
                };
                // Ensure placeholder is shown
                if (UIController.elements.image2) {
                    UIController.elements.image2.src = UIController.elements.image2.src || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%23999'%3EImage Not Available%3C/text%3E%3C/svg%3E";
                }
            }

            UIController.hideLoading();

            // Show green dots at all difference locations
            try {
                UIController.showAllDifferenceDots(this.differences);
            } catch (e) {
                console.warn('Failed to render difference dots:', e);
            }

            // Set up click handlers
            this.setupClickHandlers();

            // Start game
            this.start();

        } catch (error) {
            console.error('Error loading images:', error);
            // Don't show error, just continue with placeholder images
            // Set default dimensions
            this.imageDimensions.image1 = {
                width: 600,
                height: 400
            };
            this.imageDimensions.image2 = {
                width: 600,
                height: 400
            };
            
            // Ensure placeholder images are shown
            if (UIController.elements.image1) {
                UIController.elements.image1.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%23999'%3EImage Not Available%3C/text%3E%3C/svg%3E";
            }
            if (UIController.elements.image2) {
                UIController.elements.image2.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%23999'%3EImage Not Available%3C/text%3E%3C/svg%3E";
            }

            UIController.hideLoading();
            this.setupClickHandlers();
            this.start();
        }
    },

    /**
     * Set up click handlers for images
     */
    setupClickHandlers() {
        const image1 = UIController.elements.image1;
        const image2 = UIController.elements.image2;

        if (image1) {
            image1.addEventListener('click', (e) => this.handleClick(e, image1, 1));
            image1.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleClick(e, image1, 1);
            });
        }

        if (image2) {
            image2.addEventListener('click', (e) => this.handleClick(e, image2, 2));
            image2.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleClick(e, image2, 2);
            });
        }
    },

    /**
     * Handle click on image
     * @param {Event} event - Click or touch event
     * @param {HTMLElement} imageElement - Image element that was clicked
     * @param {number} imageIndex - Image index (1 or 2)
     */
    handleClick(event, imageElement, imageIndex) {
        if (!this.isGameActive || this.isPaused) return;

        // Prevent duplicate handling for the same user gesture (some devices/firefox may fire multiple events)
        if (this.isProcessingClick) return;
        this.isProcessingClick = true;
        // reset the flag shortly after to allow subsequent clicks
        setTimeout(() => { this.isProcessingClick = false; }, 250);

        // Get click position relative to image
        const clickPos = Utils.getClickPosition(event, imageElement);
        
        // Get image dimensions for scaling
    const imgRect = imageElement.getBoundingClientRect();
    // Prefer the DOM-provided natural sizes when available (more reliable than stored dimensions)
    const imgNaturalWidth = (imageElement.naturalWidth && imageElement.naturalWidth > 0) ? imageElement.naturalWidth : this.imageDimensions[`image${imageIndex}`].width;
    const imgNaturalHeight = (imageElement.naturalHeight && imageElement.naturalHeight > 0) ? imageElement.naturalHeight : this.imageDimensions[`image${imageIndex}`].height;
    const scaleX = imgNaturalWidth && imgRect.width ? imgNaturalWidth / imgRect.width : 1;
    const scaleY = imgNaturalHeight && imgRect.height ? imgNaturalHeight / imgRect.height : 1;

        // Convert click position to original image coordinates
        const originalX = clickPos.x * scaleX;
        const originalY = clickPos.y * scaleY;

        // Check if click is within any difference bounding box
        const foundDifference = this.differences.find(diff => {
            if (this.foundDifferences.has(diff.id)) {
                return false; // Already found
            }

            return Utils.isPointInBox(originalX, originalY, {
                x: diff.x,
                y: diff.y,
                width: diff.width,
                height: diff.height
            });
        });

        if (foundDifference) {
            // Correct click!
            this.handleCorrectClick(foundDifference, clickPos, imageElement);
        } else {
            // Wrong click
            this.handleWrongClick(clickPos, imageElement);
        }
    },

    /**
     * Handle correct click
     * @param {Object} difference - Difference object that was found
     * @param {Object} clickPos - Click position {x, y}
     * @param {HTMLElement} imageElement - Image element
     */
    handleCorrectClick(difference, clickPos, imageElement) {
        // Mark as found
        this.foundDifferences.add(difference.id);

        // Award points
        ScoreManager.awardPoints();
        const stats = ScoreManager.getStats();
        UIController.updateScore(stats.score, stats.maxScore);
        UIController.updateDifferencesCounter(
            this.foundDifferences.size,
            this.config.totalDifferences
        );

        // Show visual feedback
        // Get the correct image dimensions for the clicked image and the other image
        const imageIndex = imageElement === UIController.elements.image1 ? 1 : 2;
        const otherImageElement = imageElement === UIController.elements.image1 ? UIController.elements.image2 : UIController.elements.image1;

        // Scaled coordinates for clicked image
        const imgNaturalWidth = this.imageDimensions[`image${imageIndex}`].width;
        const imgNaturalHeight = this.imageDimensions[`image${imageIndex}`].height;
        const imgRect = imageElement.getBoundingClientRect();

        const scaledCoords = Utils.scaleCoordinates(
            difference,
            imgNaturalWidth,
            imgNaturalHeight,
            imgRect.width,
            imgRect.height
        );

        // Show mark on clicked image
        UIController.showCorrectMark(
            scaledCoords.x + scaledCoords.width / 2,
            scaledCoords.y + scaledCoords.height / 2,
            scaledCoords.width,
            scaledCoords.height,
            imageElement
        );

        // If the other image exists, compute its scaled coords and mark it as well
        if (otherImageElement) {
            const otherIndex = imageElement === UIController.elements.image1 ? 2 : 1;
            const otherNaturalW = this.imageDimensions[`image${otherIndex}`].width;
            const otherNaturalH = this.imageDimensions[`image${otherIndex}`].height;
            const otherRect = otherImageElement.getBoundingClientRect();

            const scaledCoordsOther = Utils.scaleCoordinates(
                difference,
                otherNaturalW,
                otherNaturalH,
                otherRect.width,
                otherRect.height
            );

            UIController.showCorrectMark(
                scaledCoordsOther.x + scaledCoordsOther.width / 2,
                scaledCoordsOther.y + scaledCoordsOther.height / 2,
                scaledCoordsOther.width,
                scaledCoordsOther.height,
                otherImageElement
            );
        }

        // Play sound
        AudioManager.play('correct');

        // Check win condition
        if (this.foundDifferences.size === this.config.totalDifferences) {
            this.handleWin();
        }
    },

    /**
     * Handle wrong click
     * @param {Object} clickPos - Click position {x, y}
     * @param {HTMLElement} imageElement - Image element
     */
    handleWrongClick(clickPos, imageElement) {
        // Deduct points
        ScoreManager.deductPoints();
        const stats = ScoreManager.getStats();
        UIController.updateScore(stats.score, stats.maxScore);

        // Show visual feedback
        UIController.showWrongMark(clickPos.x, clickPos.y, imageElement);
        UIController.showToast('Wrong location!', 'error', 2000);

        // Play sound
        AudioManager.play('wrong');
    },

    /**
     * Handle game win
     */
    handleWin() {
        this.isGameActive = false;
        Timer.stop();

        const stats = ScoreManager.getStats();
        stats.elapsedTime = Timer.getElapsedTime();

        // Save score
        ScoreManager.saveScore('level1');

        // Play completion sound
        AudioManager.play('complete');

        // Wait at least 1 second before showing the success screen to avoid abrupt UI changes
        setTimeout(() => {
            UIController.showSuccessScreen(stats);
        }, 1000);
    },

    /**
     * Handle time up
     */
    handleTimeUp() {
        this.isGameActive = false;
        
        const stats = ScoreManager.getStats();
        stats.elapsedTime = Timer.getElapsedTime();

        UIController.showToast('Time\'s up!', 'error', 3000);
        
        // Show success screen with time up message
        setTimeout(() => {
            UIController.showSuccessScreen(stats);
        }, 1000);
    },

    /**
     * Handle timer update
     * @param {string} timeString - Formatted time string
     * @param {number|null} remainingTime - Remaining time
     */
    handleTimerUpdate(timeString, remainingTime) {
        UIController.updateTimer(timeString, remainingTime);
    },

    /**
     * Start the game
     */
    start() {
        this.isGameActive = true;
        this.isPaused = false;

        // Start timer if enabled
        const settings = Utils.loadFromStorage('gameSettings', {});
        if (settings.timerEnabled !== false) {
            Timer.start();
        }

        UIController.showScreen('game');
    },

    /**
     * Pause the game
     */
    pause() {
        if (!this.isGameActive) return;

        this.isPaused = true;
        Timer.pause();
        document.getElementById('pause-modal').style.display = 'flex';
    },

    /**
     * Resume the game
     */
    resume() {
        if (!this.isGameActive) return;

        this.isPaused = false;
        Timer.resume();
        document.getElementById('pause-modal').style.display = 'none';
    },

    /**
     * Use hint
     */
    useHint() {
        if (!this.config.hints?.available) return;
        if (this.hintsUsed >= (this.config.hints.maxHints || 0)) return;
        if (this.foundDifferences.size === this.config.totalDifferences) return;

        // Get random unfound difference
        const unfoundDiffs = this.differences.filter(
            diff => !this.foundDifferences.has(diff.id)
        );

        if (unfoundDiffs.length === 0) return;

        const randomDiff = Utils.getRandomItem(unfoundDiffs);
        this.hintsUsed++;

        // Deduct points
        ScoreManager.deductHintPenalty(this.config.hints.hintPenalty || -5);
        const stats = ScoreManager.getStats();
        UIController.updateScore(stats.score, stats.maxScore);

        // Update hint button
        UIController.updateHintButton(
            true,
            (this.config.hints.maxHints || 0) - this.hintsUsed
        );

        // Show hint highlight on both images
        const image1 = UIController.elements.image1;
        const image2 = UIController.elements.image2;

        if (image1) {
            UIController.showHintHighlight(randomDiff, image1);
        }
        if (image2) {
            UIController.showHintHighlight(randomDiff, image2);
        }

        // Show toast
        UIController.showToast(
            `Hint: ${randomDiff.description || 'Difference highlighted!'}`,
            '',
            3000
        );

        // Play sound
        AudioManager.play('hint');
    },

    /**
     * Reset game
     */
    reset() {
        this.foundDifferences.clear();
        this.hintsUsed = 0;
        this.isPaused = false;
        this.isGameActive = false;
        Timer.reset();
        UIController.clearOverlays();
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}

