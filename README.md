# 🟩🟨⬜ AI-Powered Wordle Clone

A custom Wordle game built with pure HTML, CSS, and JavaScript. This project uses the **Google Gemini API (Gemini 2.5 Flash)** to dynamically generate the target word and validate player guesses.

## ✨ Features
* **Classic Wordle Gameplay:** 6 guesses to find the 5-letter word.
* **Color-Coded Feedback:** Green for correct, Yellow for right letter/wrong place, Gray for incorrect.
* **AI Integration:** Uses Google's Gemini API to fetch words and check if guesses are valid English words.
* **Secure API Key Handling:** Uses a local configuration file to keep API credentials out of the public source code.

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **API:** Google Gemini API (Generative Language API)
* **Version Control:** Git & GitHub

## 🚀 How to Run Locally

If you want to download and play this game on your own computer, follow these steps:

### 1. Clone the repository
Open your terminal and run:
\`\`\`bash
git clone https://github.com/yourusername/your-repo-name.git
cd your-repo-name
\`\`\`

### 2. Get a Gemini API Key
You will need a free API key from Google to make the game work.
* Visit [Google AI Studio](https://aistudio.google.com/) and sign in.
* Click **Get API key** and generate a new key.

### 3. Set up your config file
For security reasons, the API key is not included in this repository. You must create your own config file:
1. In the root folder of the project, create a new file named `config.js`.
2. Add the following line to the file, replacing the placeholder with your actual key:
\`\`\`javascript
const GEMINI_API_KEY = "YOUR_ACTUAL_API_KEY_HERE";
\`\`\`

### 4. Play the game!
Because this is a vanilla web project, you don't need a complex server. Simply open the `wordle.html` file in any modern web browser (Chrome, Firefox, Safari) to start playing.

## ⚠️ Important Security Note
If you are modifying this code, **never commit your `config.js` file or paste your API key directly into `wordle.js`.** This repository uses a `.gitignore` file to ensure `config.js` remains hidden and secure on your local machine.