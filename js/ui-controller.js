/**
 * UI Controller
 * Manages all UI updates, screen navigation, and visual feedback
 */

const UIController = {
    // Quick load marker for debugging — helps confirm this file executed
    __loaded: (function(){ try { console.log('UIController script loaded'); } catch(e){} return true; })(),
    screens: {
        home: null,
        levelSelect: null,
        game: null,
        success: null,
        settings: null
    },
    elements: {},

    /**
     * Initialize UI controller
     */
    init() {
        // Cache screen elements
        this.screens.home = document.getElementById('home-screen');
        this.screens.levelSelect = document.getElementById('level-select-screen');
        this.screens.game = document.getElementById('game-screen');
        this.screens.success = document.getElementById('success-screen');
        this.screens.settings = document.getElementById('settings-screen');

        // Cache game elements
        this.elements.currentScore = document.getElementById('current-score');
        this.elements.maxScore = document.getElementById('max-score');
        this.elements.timerText = document.getElementById('timer-text');
        this.elements.foundCount = document.getElementById('found-count');
        this.elements.totalCount = document.getElementById('total-count');
        this.elements.image1 = document.getElementById('image1');
        this.elements.image2 = document.getElementById('image2');
        this.elements.overlay1 = document.getElementById('overlay1');
        this.elements.overlay2 = document.getElementById('overlay2');
        this.elements.imageContainer = document.getElementById('image-container');
        this.elements.loadingSpinner = document.getElementById('loading-spinner');
        this.elements.errorMessage = document.getElementById('error-message');
        this.elements.errorText = document.getElementById('error-text');
        this.elements.hintBtn = document.getElementById('hint-btn');
        this.elements.levelGrid = document.getElementById('level-grid');
        this.elements.finalScore = document.getElementById('final-score');
        this.elements.timeTaken = document.getElementById('time-taken');
        this.elements.accuracy = document.getElementById('accuracy');
    },

    /**
     * Show a specific screen
     * @param {string} screenName - Name of screen to show
     */
    showScreen(screenName) {
        // Hide all screens
        Object.values(this.screens).forEach(screen => {
            if (screen) {
                screen.classList.remove('active');
            }
        });

        // Show requested screen
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
        }
    },

    /**
     * Update score display
     * @param {number} score - Current score
     * @param {number} maxScore - Maximum score
     */
    updateScore(score, maxScore) {
        if (this.elements.currentScore) {
            this.elements.currentScore.textContent = score;
            this.elements.currentScore.classList.add('score-update');
            setTimeout(() => {
                this.elements.currentScore.classList.remove('score-update');
            }, 400);
        }
        if (this.elements.maxScore) {
            this.elements.maxScore.textContent = maxScore;
        }
    },

    /**
     * Update timer display
     * @param {string} timeString - Formatted time string
     * @param {number|null} remainingTime - Remaining time in seconds (if time limit set)
     */
    updateTimer(timeString, remainingTime = null) {
        if (this.elements.timerText) {
            this.elements.timerText.textContent = timeString;
            
            // Add warning classes based on remaining time
            this.elements.timerText.classList.remove('warning', 'danger');
            if (remainingTime !== null) {
                if (remainingTime <= 30) {
                    this.elements.timerText.classList.add('danger');
                } else if (remainingTime <= 60) {
                    this.elements.timerText.classList.add('warning');
                }
            }
        }
    },

    /**
     * Update differences counter
     * @param {number} found - Number of differences found
     * @param {number} total - Total number of differences
     */
    updateDifferencesCounter(found, total) {
        if (this.elements.foundCount) {
            this.elements.foundCount.textContent = found;
        }
        if (this.elements.totalCount) {
            this.elements.totalCount.textContent = total;
        }
    },

    /**
     * Show loading spinner
     */
    showLoading() {
        if (this.elements.loadingSpinner) {
            this.elements.loadingSpinner.style.display = 'block';
        }
        if (this.elements.imageContainer) {
            this.elements.imageContainer.style.display = 'none';
        }
        if (this.elements.errorMessage) {
            this.elements.errorMessage.style.display = 'none';
        }
    },

    /**
     * Hide loading spinner and show images
     */
    hideLoading() {
        if (this.elements.loadingSpinner) {
            this.elements.loadingSpinner.style.display = 'none';
        }
        if (this.elements.imageContainer) {
            this.elements.imageContainer.style.display = 'flex';
        }
    },

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        if (this.elements.errorText) {
            this.elements.errorText.textContent = message;
        }
        if (this.elements.errorMessage) {
            this.elements.errorMessage.style.display = 'block';
        }
        if (this.elements.loadingSpinner) {
            this.elements.loadingSpinner.style.display = 'none';
        }
        if (this.elements.imageContainer) {
            this.elements.imageContainer.style.display = 'none';
        }
    },

    /**
     * Load images into display
     * @param {string} image1Url - URL of first image
     * @param {string} image2Url - URL of second image
     */
    loadImages(image1Url, image2Url) {
        const placeholderImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%23999'%3EImage Not Available%3C/text%3E%3C/svg%3E";
        
        if (this.elements.image1) {
            // Clear any existing error handlers
            this.elements.image1.onerror = null;
            this.elements.image1.onload = null;
            
            // Set attributes to help with loading
            this.elements.image1.setAttribute('referrerpolicy', 'no-referrer');
            this.elements.image1.setAttribute('loading', 'eager');
            this.elements.image1.setAttribute('crossorigin', 'anonymous');
            
            // Try loading with different approaches
            const tryLoadImage1 = () => {
                this.elements.image1.src = image1Url;
                this.elements.image1.alt = 'First image for comparison';
                
                // Set error handler
                this.elements.image1.onerror = () => {
                    console.warn('Image 1 failed to load, trying without crossorigin');
                    // Try without crossorigin attribute
                    this.elements.image1.removeAttribute('crossorigin');
                    this.elements.image1.src = image1Url;
                    
                    this.elements.image1.onerror = () => {
                        console.warn('Image 1 failed completely, showing placeholder');
                        this.elements.image1.src = placeholderImage;
                    };
                };
            };
            
            tryLoadImage1();
        }
        
        if (this.elements.image2) {
            // Clear any existing error handlers
            this.elements.image2.onerror = null;
            this.elements.image2.onload = null;
            
            // Set attributes to help with loading
            this.elements.image2.setAttribute('referrerpolicy', 'no-referrer');
            this.elements.image2.setAttribute('loading', 'eager');
            this.elements.image2.setAttribute('crossorigin', 'anonymous');
            
            // Try loading with different approaches
            const tryLoadImage2 = () => {
                this.elements.image2.src = image2Url;
                this.elements.image2.alt = 'Second image for comparison';
                
                // Set error handler
                this.elements.image2.onerror = () => {
                    console.warn('Image 2 failed to load, trying without crossorigin');
                    // Try without crossorigin attribute
                    this.elements.image2.removeAttribute('crossorigin');
                    this.elements.image2.src = image2Url;
                    
                    this.elements.image2.onerror = () => {
                        console.warn('Image 2 failed completely, showing placeholder');
                        this.elements.image2.src = placeholderImage;
                    };
                };
            };
            
            tryLoadImage2();
        }
        
        // Make sure image container is visible
        if (this.elements.imageContainer) {
            this.elements.imageContainer.style.display = 'flex';
        }
    },

    /**
     * Show correct click feedback
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @param {number} width - Circle width
     * @param {number} height - Circle height
     * @param {HTMLElement} imageElement - Image element clicked on
     */
    showCorrectMark(x, y, width, height, imageElement) {
        const overlay = imageElement === this.elements.image1 ? 
            this.elements.overlay1 : this.elements.overlay2;
        
        if (!overlay) return;

        // Create green circle
        const circle = document.createElement('div');
        circle.className = 'correct-mark permanent';
        circle.style.left = `${x - width / 2}px`;
        circle.style.top = `${y - height / 2}px`;
        circle.style.width = `${width}px`;
        circle.style.height = `${height}px`;

        // Create checkmark
        const checkmark = document.createElement('div');
        checkmark.className = 'checkmark permanent';
        checkmark.textContent = '✓';
        checkmark.style.left = `${x - 12}px`;
        checkmark.style.top = `${y - 12}px`;

        overlay.appendChild(circle);
        overlay.appendChild(checkmark);

        // Briefly highlight the new marks
        circle.style.transform = 'scale(1.2)';
        checkmark.style.transform = 'scale(1.2)';
        setTimeout(() => {
            circle.style.transform = 'scale(1)';
            checkmark.style.transform = 'scale(1)';
        }, 200);
    },

    /**
     * Show wrong click feedback
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @param {HTMLElement} imageElement - Image element clicked on
     */
    showWrongMark(x, y, imageElement) {
        const overlay = imageElement === this.elements.image1 ? 
            this.elements.overlay1 : this.elements.overlay2;
        
        if (!overlay) return;

        const wrongMark = document.createElement('div');
        wrongMark.className = 'wrong-mark';
        wrongMark.textContent = '✗';
        wrongMark.style.left = `${x - 20}px`;
        wrongMark.style.top = `${y - 20}px`;

        overlay.appendChild(wrongMark);

        // Remove after animation
        setTimeout(() => {
            wrongMark.remove();
        }, 500);
    },

    /**
     * Show hint highlight
     * @param {Object} difference - Difference object with coordinates
     * @param {HTMLElement} imageElement - Image element to highlight on
     */
    showHintHighlight(difference, imageElement) {
        const overlay = imageElement === this.elements.image1 ? 
            this.elements.overlay1 : this.elements.overlay2;
        
        if (!overlay) return;

        // Get image dimensions for scaling
        const imgRect = imageElement.getBoundingClientRect();
        const imgNaturalWidth = imageElement.naturalWidth;
        const imgNaturalHeight = imageElement.naturalHeight;
        const scaleX = imgRect.width / imgNaturalWidth;
        const scaleY = imgRect.height / imgNaturalHeight;

        const highlight = document.createElement('div');
        highlight.className = 'hint-highlight';
        highlight.style.left = `${difference.x * scaleX}px`;
        highlight.style.top = `${difference.y * scaleY}px`;
        highlight.style.width = `${difference.width * scaleX}px`;
        highlight.style.height = `${difference.height * scaleY}px`;

        overlay.appendChild(highlight);

        // Remove after 3 seconds
        setTimeout(() => {
            highlight.remove();
        }, 3000);
    },

    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Type of toast ('success', 'error', or default)
     * @param {number} duration - Duration in milliseconds
     */
    showToast(message, type = '', duration = 3000) {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.style.display = 'block';

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => {
                toast.style.display = 'none';
                toast.classList.remove('fade-out');
            }, 300);
        }, duration);
    },

    /**
     * Show success screen
     * @param {Object} stats - Game statistics
     */
    showSuccessScreen(stats) {
        if (this.elements.finalScore) {
            this.elements.finalScore.textContent = stats.score;
        }
        if (this.elements.timeTaken) {
            this.elements.timeTaken.textContent = Utils.formatTime(stats.elapsedTime || 0);
        }
        if (this.elements.accuracy) {
            this.elements.accuracy.textContent = `${stats.accuracy}%`;
        }
        this.showScreen('success');
    },

    /**
     * Load levels into level select screen
     * @param {Array} levels - Array of level configurations
     */
    loadLevels(levels) {
        if (!this.elements.levelGrid) return;

        this.elements.levelGrid.innerHTML = '';

        levels.forEach((level, index) => {
            const card = document.createElement('div');
            card.className = 'level-card';
            card.setAttribute('data-level-id', level.id || `level${index + 1}`);
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Play ${level.gameTitle || 'Level'}`);

            const difficultyClass = (level.difficulty || 'Medium').toLowerCase();
            
            card.innerHTML = `
                <h3>${Utils.escapeHtml(level.gameTitle || `Level ${index + 1}`)}</h3>
                <span class="difficulty ${difficultyClass}">${Utils.escapeHtml(level.difficulty || 'Medium')}</span>
                <p>${Utils.escapeHtml(level.description || 'Find all the differences!')}</p>
                <button class="btn btn-primary" data-level-index="${index}">Play</button>
            `;

            this.elements.levelGrid.appendChild(card);
        });
    },

    /**
     * Enable/disable hint button
     * @param {boolean} enabled - Whether hint is enabled
     * @param {number} hintsRemaining - Number of hints remaining
     */
    updateHintButton(enabled, hintsRemaining) {
        if (this.elements.hintBtn) {
            this.elements.hintBtn.disabled = !enabled || hintsRemaining <= 0;
            if (hintsRemaining > 0) {
                this.elements.hintBtn.textContent = `💡 Hint (${hintsRemaining})`;
            } else {
                this.elements.hintBtn.textContent = '💡 Hint';
            }
        }
    },

    /**
     * Clear all overlays
     */
    clearOverlays() {
        if (this.elements.overlay1) {
            this.elements.overlay1.innerHTML = '';
        }
        if (this.elements.overlay2) {
            this.elements.overlay2.innerHTML = '';
        }
    },

    /**
     * Show green dots at all difference locations on both images.
     * Differences should be provided in original image coordinates.
     * @param {Array} differences - Array of difference objects {id,x,y,width,height}
     */
    showAllDifferenceDots(differences) {
        // Clear any existing markers first
        this.clearOverlays();

        if (!Array.isArray(differences) || differences.length === 0) return;

        // Save for potential re-render on resize
        this._currentDifferences = differences;

        // Attach a resize listener to reposition dots (debounced)
        if (!this._resizeHandlerAttached) {
            let resizeTimer = null;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    if (this._currentDifferences) {
                        this.showAllDifferenceDots(this._currentDifferences);
                    }
                }, 150);
            });
            this._resizeHandlerAttached = true;
        }

        const placeDotsForImage = (imageElement, overlayElement, imageKey) => {
            if (!imageElement || !overlayElement) return;

            const imgRect = imageElement.getBoundingClientRect();
            const naturalWidth = imageElement.naturalWidth || imageElement.width || imgRect.width;
            const naturalHeight = imageElement.naturalHeight || imageElement.height || imgRect.height;

            const scaleX = imgRect.width / naturalWidth;
            const scaleY = imgRect.height / naturalHeight;

            differences.forEach(diff => {
                // center point of the difference box
                const centerX = (diff.x + diff.width / 2) * scaleX;
                const centerY = (diff.y + diff.height / 2) * scaleY;

                const dot = document.createElement('div');
                dot.className = 'diff-dot';
                dot.setAttribute('data-diff-id', diff.id);
                dot.style.left = `${centerX}px`;
                dot.style.top = `${centerY}px`;

                overlayElement.appendChild(dot);
            });
        };

        // Place dots on both overlays if possible
        placeDotsForImage(this.elements.image1, this.elements.overlay1, 'image1');
        placeDotsForImage(this.elements.image2, this.elements.overlay2, 'image2');
    },

    /**
     * Apply theme to document
     * @param {string} theme - Theme name ('light' or 'dark')
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIController;
}

