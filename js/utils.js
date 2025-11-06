/**
 * Utility Functions
 * Provides helper functions for coordinate scaling, click position calculation, and error handling
 */

const Utils = {
    /**
     * Calculate click position relative to image element
     * @param {MouseEvent|TouchEvent} event - Click or touch event
     * @param {HTMLElement} imageElement - The image element
     * @returns {Object} {x, y} coordinates relative to image
     */
    getClickPosition(event, imageElement) {
        const rect = imageElement.getBoundingClientRect();
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;
        
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    },

    /**
     * Scale coordinates from original image size to current display size
     * @param {Object} coords - {x, y, width, height} in original image coordinates
     * @param {number} originalWidth - Original image width
     * @param {number} originalHeight - Original image height
     * @param {number} currentWidth - Current displayed width
     * @param {number} currentHeight - Current displayed height
     * @returns {Object} Scaled coordinates
     */
    scaleCoordinates(coords, originalWidth, originalHeight, currentWidth, currentHeight) {
        const scaleX = currentWidth / originalWidth;
        const scaleY = currentHeight / originalHeight;
        
        return {
            x: coords.x * scaleX,
            y: coords.y * scaleY,
            width: coords.width * scaleX,
            height: coords.height * scaleY
        };
    },

    /**
     * Check if a point is within a bounding box
     * @param {number} x - Point x coordinate
     * @param {number} y - Point y coordinate
     * @param {Object} box - Bounding box {x, y, width, height}
     * @returns {boolean} True if point is within box
     */
    isPointInBox(x, y, box) {
        return x >= box.x &&
               x <= box.x + box.width &&
               y >= box.y &&
               y <= box.y + box.height;
    },

    /**
     * Get natural (original) image dimensions
     * @param {HTMLImageElement} img - Image element
     * @returns {Promise<Object>} Promise resolving to {width, height}
     */
    getImageDimensions(img) {
        return new Promise((resolve, reject) => {
            if (img.naturalWidth && img.naturalHeight) {
                resolve({
                    width: img.naturalWidth,
                    height: img.naturalHeight
                });
            } else {
                img.onload = () => {
                    resolve({
                        width: img.naturalWidth,
                        height: img.naturalHeight
                    });
                };
                img.onerror = reject;
            }
        });
    },

    /**
     * Format time in MM:SS format
     * @param {number} seconds - Time in seconds
     * @returns {string} Formatted time string
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },

    /**
     * Save data to localStorage
     * @param {string} key - Storage key
     * @param {*} data - Data to save
     */
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.warn('Failed to save to localStorage:', error);
        }
    },

    /**
     * Load data from localStorage
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if key doesn't exist
     * @returns {*} Parsed data or default value
     */
    loadFromStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.warn('Failed to load from localStorage:', error);
            return defaultValue;
        }
    },

    /**
     * Show error message to user
     * @param {string} message - Error message
     * @param {HTMLElement} container - Container element to show error in
     */
    showError(message, container) {
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <p>${this.escapeHtml(message)}</p>
                </div>
            `;
            container.style.display = 'block';
        }
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Debounce function to limit function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Calculate accuracy percentage
     * @param {number} correctClicks - Number of correct clicks
     * @param {number} totalClicks - Total number of clicks
     * @returns {number} Accuracy percentage (0-100)
     */
    calculateAccuracy(correctClicks, totalClicks) {
        if (totalClicks === 0) return 100;
        return Math.round((correctClicks / totalClicks) * 100);
    },

    /**
     * Get random item from array
     * @param {Array} array - Array to get random item from
     * @returns {*} Random item
     */
    getRandomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Preload image
     * @param {string} url - Image URL
     * @returns {Promise<HTMLImageElement>} Promise resolving to loaded image
     */
    preloadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            // Don't set crossOrigin initially - many image hosts don't support CORS
            // This will allow images to load even if CORS is not enabled
            img.onload = () => {
                // Check if image actually loaded
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    resolve(img);
                } else {
                    reject(new Error(`Image loaded but has invalid dimensions: ${url}`));
                }
            };
            
            img.onerror = (error) => {
                console.warn('Image load error, trying without CORS:', url, error);
                reject(new Error(`Failed to load image: ${url}. The image may be blocked by CORS or the URL may be invalid.`));
            };
            
            // Set src - browser will load it
            img.src = url;
            
            // Timeout after 10 seconds
            setTimeout(() => {
                if (!img.complete) {
                    reject(new Error(`Image load timeout: ${url}`));
                }
            }, 10000);
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}

