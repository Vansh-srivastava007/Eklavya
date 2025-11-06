🎮 Spot the Difference Game

An interactive web-based game built with HTML, CSS, and JavaScript. Find differences between two similar images displayed side-by-side!

✨ Features

🎯 Interactive gameplay with click detection
📱 Responsive design for all devices
⚙️ JSON-based configuration
🏆 Scoring system with penalties
⏱️ Optional countdown timer
💡 Hint system available
🎨 Light and dark themes
🔊 Sound effects
📊 Score tracking

🚀 Quick Start

1. Clone this repository
2. Start a local web server:
   python -m http.server 8080
3. Open http://localhost:8080 in your browser

📁 Project Structure

spot-the-difference-game/
├── index.html
├── styles.css
├── script.js
├── configs/
│   └── level1.json
├── assets/
│   ├── images/
│   └── sounds/
└── README.md

🎲 How to Play

1. 🖱️ Click on differences between two images
2. 🎯 Earn +10 points per correct click
3.  💡 Use hints (costs -5 points)


⚙️ JSON Configuration

The game uses JSON files to configure levels. Here's the structure:

{
  "gameTitle": "Spot the Difference - Simple Classroom Edition",
  "description": "Find all the differences between these two classroom images. Look carefully for missing or changed items!",
  "difficulty": "Medium",
  "theme": "Education",
  "images": {
    "image1": "original_classroom.jpg",
    "image2": "difference_classroom.jpg"
  },
  "imageUrls": {
    "image1": "https://i.imgur.com/mO7dJdP.png",
    "image2": "https://i.imgur.com/KpQoqng.png"
  },
  "differences": [
    {
      "id": 1,
      "x": 509,
      "y": 255,
      "width": 92,
      "height": 99,
      "description": "Auto-updated difference"
    },
    {
      "id": 2,
      "x": 616,
      "y": 164,
      "width": 58,
      "height": 64,
      "description": "Auto-updated difference"
    },
    {
      "id": 3,
      "x": 250,
      "y": 251,
      "width": 66,
      "height": 62,
      "description": "Auto-updated difference"
    },
    {
      "id": 4,
      "x": 107,
      "y": 356,
      "width": 68,
      "height": 38,
      "description": "Auto-updated difference"
    },
    {
      "id": 5,
      "x": 4,
      "y": 352,
      "width": 55,
      "height": 78,
      "description": "Auto-updated difference"
    },
    {
      "id": 6,
      "x": 835,
      "y": 212,
      "width": 69,
      "height": 56,
      "description": "Auto-updated difference"
    },
    {
      "id": 7,
      "x": 805,
      "y": 297,
      "width": 213,
      "height": 81,
      "description": "Auto-updated difference"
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

📖 How the Game Uses JSON

The game dynamically loads and interprets the JSON configuration file to set up each level:

1. 📝 Game Initialization:
   - JavaScript fetches the JSON file from the configs/ folder
   - Parses game metadata (title, description, difficulty, theme)
   - Loads image URLs from the imageUrls object

2. 🖼️ Image Rendering:
   - Both images are displayed side-by-side in the game canvas
   - Images are scaled based on imageWidth and imageHeight values
   - The game maintains aspect ratio for responsive display

3. 🎯 Click Detection:
   - When a player clicks on an image, the game captures x, y coordinates
   - Compares click position against all difference objects in the JSON
   - Each difference has x, y, width, height defining a clickable zone
   - If click falls within any zone, it's marked as a correct find

4. 🎮 Game Mechanics:
   - scoreSystem object determines points awarded/deducted
   - pointsPerDifference: +10 points for each correct find
   - timeLimit: Sets countdown timer (180 seconds)

5. 💡 Hint System:
   - hints object controls hint availability
   - maxHints: Player can use up to 3 hints
   - hintPenalty: Each hint costs -5 points
   - Hints highlight a random unfound difference zone

6. ✅ Win Condition:
   - Game tracks found differences against totalDifferences (7)
   - When all differences are found, level is complete
   - Final score = (correct finds × 10) - (hints used × 5)

🛠️ How This Was Built

🖼️ Image Creation
Images were generated using Perplexity AI and hosted on Imgur for easy access.

📍 Difference Mapping
Used https://www.image-map.net/ to visually map difference coordinates. This tool lets you draw rectangles over images and returns pixel coordinates (x, y, width, height) which were copied directly into the JSON configuration.

📝 JSON Configuration
All level data is stored in JSON files in the configs/ folder. Each difference entry contains coordinates that are interpreted relative to the original image size and scaled at runtime.

💻 Technology Stack

✅ Vanilla JavaScript (no frameworks)
✅ HTML5 Canvas for rendering
✅ CSS3 for styling
✅ JSON for configuration
✅ LocalStorage for progress saving
✅ Web Audio API for sounds

🌐 Browser Support

Chrome 90+
Firefox 88+
Safari 14+
Edge 90+
Mobile browsers


⭐ Credits

Built with vanilla JavaScript, HTML5, and CSS3. No external dependencies required.
