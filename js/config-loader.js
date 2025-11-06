/**
 * Configuration Loader
 * Handles loading and validation of JSON game configuration files
 */

const ConfigLoader = {
    /**
     * Load configuration from JSON file
     * @param {string} configPath - Path to JSON configuration file
     * @returns {Promise<Object>} Promise resolving to configuration object
     */
    async loadConfig(configPath) {
        try {
            const response = await fetch(configPath);
            
            if (!response.ok) {
                throw new Error(`Failed to load config: ${response.status} ${response.statusText}`);
            }
            
            const config = await response.json();
            
            // Validate configuration
            this.validateConfig(config);
            
            return config;
        } catch (error) {
            console.error('Error loading configuration:', error);
            throw new Error(`Unable to load game configuration. Please check the config file exists. ${error.message}`);
        }
    },

    /**
     * Validate configuration structure
     * @param {Object} config - Configuration object to validate
     * @throws {Error} If configuration is invalid
     */
    validateConfig(config) {
        const requiredFields = [
            'gameTitle',
            'imageUrls',
            'differences',
            'totalDifferences',
            'scoreSystem'
        ];

        // Check required fields
        for (const field of requiredFields) {
            if (!(field in config)) {
                throw new Error(`Missing required field: ${field}`);
            }
        }

        // Validate imageUrls
        if (!config.imageUrls.image1 || !config.imageUrls.image2) {
            throw new Error('Both image1 and image2 URLs are required');
        }

        // Validate differences array
        if (!Array.isArray(config.differences) || config.differences.length === 0) {
            throw new Error('Differences must be a non-empty array');
        }

        // Validate each difference
        config.differences.forEach((diff, index) => {
            const requiredDiffFields = ['id', 'x', 'y', 'width', 'height'];
            for (const field of requiredDiffFields) {
                if (!(field in diff) || typeof diff[field] !== 'number') {
                    throw new Error(`Difference ${index + 1} is missing or has invalid ${field}`);
                }
            }

            // Validate coordinates are non-negative
            if (diff.x < 0 || diff.y < 0 || diff.width <= 0 || diff.height <= 0) {
                throw new Error(`Difference ${index + 1} has invalid coordinates`);
            }
        });

        // Validate totalDifferences matches actual differences count
        if (config.totalDifferences !== config.differences.length) {
            console.warn(`totalDifferences (${config.totalDifferences}) doesn't match differences array length (${config.differences.length}). Using array length.`);
            config.totalDifferences = config.differences.length;
        }

        // Validate scoreSystem
        if (!config.scoreSystem.pointsPerDifference || config.scoreSystem.pointsPerDifference <= 0) {
            throw new Error('pointsPerDifference must be a positive number');
        }

        if (typeof config.scoreSystem.penaltyForWrongClick !== 'number') {
            throw new Error('penaltyForWrongClick must be a number');
        }

        // Validate hints if present
        if (config.hints) {
            if (typeof config.hints.available !== 'boolean') {
                throw new Error('hints.available must be a boolean');
            }
            if (config.hints.available && (!config.hints.maxHints || config.hints.maxHints < 0)) {
                throw new Error('hints.maxHints must be a non-negative number');
            }
        }

        // Set defaults for optional fields
        if (!config.scoreSystem.maxScore) {
            config.scoreSystem.maxScore = config.totalDifferences * config.scoreSystem.pointsPerDifference;
        }

        if (!config.difficulty) {
            config.difficulty = 'Medium';
        }

        if (!config.theme) {
            config.theme = 'General';
        }

        console.log('Configuration validated successfully:', config.gameTitle);
    },

    /**
     * Get default configuration (fallback)
     * @returns {Object} Default configuration object
     */
    getDefaultConfig() {
        return {
            gameTitle: 'Spot the Difference',
            description: 'Find all the differences!',
            difficulty: 'Medium',
            theme: 'General',
            imageUrls: {
                image1: '',
                image2: ''
            },
            differences: [],
            totalDifferences: 0,
            scoreSystem: {
                pointsPerDifference: 10,
                maxScore: 0,
                timeLimit: 0,
                penaltyForWrongClick: -2
            },
            hints: {
                available: false,
                maxHints: 0,
                hintPenalty: -5
            }
        };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConfigLoader;
}

