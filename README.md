# Spot the Difference Game

An interactive, web-based educational entertainment application built with HTML, CSS, and JavaScript. The game presents users with two visually similar images displayed side-by-side and challenges them to identify and click on subtle differences between the images.

## Features

- 🎮 **Interactive Gameplay**: Click on differences between two side-by-side images
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- ⚙️ **JSON Configuration**: Easy content updates through JSON configuration files
- 🎯 **Scoring System**: Points for correct answers, penalties for wrong clicks
- ⏱️ **Timer**: Optional countdown timer with time limit
- 💡 **Hints**: Get hints to find differences (with point penalty)
- 🎨 **Themes**: Light and dark mode support
- 🔊 **Sound Effects**: Audio feedback for game actions
- 📊 **Statistics**: Track your scores and accuracy

## Quick Start

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge - latest 2 versions)
- A local web server (for development)

### Installation

1. Clone or download this repository
2. Open the project directory
3. Start a local web server:

```bash
# Using Python
python -m http.server 8080

# Using Node.js (if http-server is installed)
npx http-server -p 8080 -o

# Using PHP
php -S localhost:8080
```

4. Open your browser and navigate to `http://localhost:8080`

### Running Without a Server

Due to CORS restrictions, you'll need a local server to run the game. The game loads JSON configuration files and images, which requires a proper HTTP server.

## Project Structure

```
spot-the-difference-game/
├── index.html              # Main HTML file
├── css/
│   ├── style.css          # Main styles
│   ├── responsive.css     # Responsive design
│   └── animations.css     # Animations and transitions
├── js/
│   ├── main.js           # Application entry point
│   ├── game.js           # Core game logic
│   ├── config-loader.js  # JSON configuration loader
│   ├── ui-controller.js  # UI management
│   ├── score-manager.js  # Score tracking
│   ├── timer.js          # Timer functionality
│   ├── audio-manager.js  # Sound effects
│   └── utils.js          # Utility functions
├── configs/
│   └── level1.json       # Game level configuration
├── assets/
│   └── audio/            # Sound effect files (optional)
└── README.md
```

## JSON Configuration Format

Game levels are defined using JSON configuration files. Here's the structure:

```json
{
  "gameTitle": "Spot the Difference - Classroom Edition",
  "description": "Find all the differences between these two classroom images.",
  
  "theme": "Education",
  "imageUrls": {
    "image1": "https://example.com/image1.png",
    "image2": "https://example.com/image2.png"
  },
  "differences": [
    {
      "id": 1,
      "description": "Missing book on front desk",
      "x": 150,
      "y": 300,
      "width": 40,
      "height": 50
    }
  ],
  "totalDifferences": 7,
  "scoreSystem": {
    "pointsPerDifference": 10,
    "maxScore": 70,
    "timeLimit": 180,
    "penaltyForWrongClick": -2
  },
  "hints": {
    "available": true,
    "maxHints": 3,
    "hintPenalty": -5
  },
  "metadata": {
    "createdDate": "2025-11-05",
    "targetAudience": "Students and learners",
    "estimatedPlayTime": "3-5 minutes"
  }
}
```

### Configuration Fields

#### Required Fields

- `gameTitle` (string): Title of the game level
- `imageUrls` (object): URLs for both images
  - `image1` (string): URL of the first image
  - `image2` (string): URL of the second image
- `differences` (array): Array of difference objects
  - Each difference must have: `id`, `x`, `y`, `width`, `height`
- `totalDifferences` (number): Total number of differences
- `scoreSystem` (object): Scoring configuration
  - `pointsPerDifference` (number): Points awarded per correct difference
  - `penaltyForWrongClick` (number): Points deducted for wrong click

#### Optional Fields

- `description` (string): Description of the level
- `difficulty` (string): Difficulty level (Easy, Medium, Hard)
- `theme` (string): Theme category
- `scoreSystem.maxScore` (number): Maximum possible score (auto-calculated if not provided)
- `scoreSystem.timeLimit` (number): Time limit in seconds (0 = no limit)
- `hints` (object): Hint system configuration
  - `available` (boolean): Whether hints are available
  - `maxHints` (number): Maximum number of hints allowed
  - `hintPenalty` (number): Points deducted per hint
- `metadata` (object): Additional metadata

### Coordinate System

- Origin: Top-left corner (0, 0)
- X-axis: Horizontal distance from left edge (in pixels)
- Y-axis: Vertical distance from top edge (in pixels)
- Coordinates are relative to the original image size
- The game automatically scales coordinates when images are resized

## Game Mechanics

### Scoring

- **Correct Click**: +10 points (configurable)
- **Wrong Click**: -2 points (configurable)
- **Hint Used**: -5 points (configurable)

### Hints

- Click the "Hint" button to reveal a random unfound difference
- Hints are limited per level (default: 3)
- Each hint deducts points from your score

### Timer

- Optional timer with configurable time limit
- Timer can be enabled/disabled in settings
- When time limit is reached, the game ends

## Customization

### Adding New Levels

1. Create a new JSON file in the `configs/` directory
2. Follow the JSON configuration format
3. Update `main.js` to load the new level:

```javascript
async loadLevels() {
    const config1 = await ConfigLoader.loadConfig('configs/level1.json');
    const config2 = await ConfigLoader.loadConfig('configs/level2.json');
    this.levels = [config1, config2];
    UIController.loadLevels(this.levels);
}
```

### Adding Sound Effects

1. Place audio files in `assets/audio/` directory:
   - `correct.mp3` - Played when difference is found
   - `wrong.mp3` - Played when wrong click occurs
   - `complete.mp3` - Played when game is completed
   - `hint.mp3` - Played when hint is used

2. Uncomment the audio loading code in `js/audio-manager.js`

### Theming

The game supports light and dark themes. Theme colors are defined in CSS variables in `css/style.css`:

```css
:root {
    --bg-primary: #f5f5f5;
    --bg-secondary: #ffffff;
    --text-primary: #333333;
    /* ... */
}

[data-theme="dark"] {
    --bg-primary: #1a1a1a;
    --bg-secondary: #2d2d2d;
    /* ... */
}
```

## Browser Support

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)
- iOS Safari 12+
- Chrome Android
- Firefox Android

## Accessibility

The game includes:

- Keyboard navigation support
- ARIA labels for screen readers
- Focus indicators
- Semantic HTML structure
- Support for `prefers-reduced-motion`
- High contrast color schemes

## Performance

- Optimized for fast loading (< 2 seconds on 4G)
- Responsive image handling
- Efficient click detection
- Smooth animations (60 FPS)

## Local Storage

The game saves the following data to browser localStorage:

- **Game Settings**: Sound, timer, theme preferences
- **Game Scores**: Best scores and statistics per level

## Troubleshooting

### Images Not Loading

- Ensure image URLs are accessible (CORS enabled)
- Check that URLs are correct in the JSON configuration
- Verify images are in supported formats (PNG, JPEG, WebP)

### JSON Configuration Errors

- Validate JSON syntax using a JSON validator
- Ensure all required fields are present
- Check that coordinate values are valid numbers

### Click Detection Issues

- Ensure coordinates are relative to original image size
- Verify bounding boxes don't overlap incorrectly
- Check that images have loaded completely before clicking

## License

MIT License - feel free to use this project for educational or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues, questions, or suggestions, please open an issue on the GitHub repository.

## Credits

Built with vanilla JavaScript, HTML5, and CSS3. No external dependencies required.

## Notes on how this was built

- Level data and differences are driven entirely by JSON configuration files located in the `configs/` folder (for example `configs/level1.json`). This makes adding or editing levels as simple as editing JSON — each difference entry contains an `id`, `x`, `y`, `width`, and `height` that are interpreted relative to the original image size and scaled at runtime.

- The images used for the sample levels were generated using Perplexity (an AI image generation tool) during asset creation. The exact image URLs are referenced in the JSON files under `imageUrls`.

- To find precise difference coordinates I used the visual mapping tool at https://www.image-map.net/ — that site lets you visually draw rectangles/polygons over an image and returns pixel coordinates which were copied into the JSON `differences` array. Using a visual mapper greatly speeds up the process and reduces manual coordinate errors.

If you want, I can add a small helper script to convert annotated image-map exports directly into the JSON format used here.

