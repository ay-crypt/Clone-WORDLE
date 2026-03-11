document.addEventListener("DOMContentLoaded", async () => {
  // placeholder for your Gemini API key and URL
  const GEMINI_API_KEY = 'AIzaSyD6iF62kiEavKzCveBErTQ-3KB3OdUnB5Y';
  //
  // The correct endpoint for the Gemini 2.5 Flash model
  const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  // local fallback list used if the API request fails
  const wordList = [
    "apple",
    "grape",
    "table",
    "chair",
    "plane",
    "train",
    "robot",
    "phone",
    "cable",
    "laugh",
    "spare",
    "about",
    "other",
    "their",
    "there",
    "which",
    "words",
    "could",
    "write",
  ];

  // game state variables (declare before using)
  let guessedWords = [[]];
  let availableSpace = 1;
  let word;
  let guessedWordCount = 0;
  const keys = document.querySelectorAll(".keyboard-row button");
  const messageEl = document.getElementById("message");
  const newGameBtn = document.getElementById("new-game");
  const newGameContainer = document.getElementById("new-game-container");
  let gameOver = false;

  createSquares();
  await getNewWord();

  // helper that sends a prompt to Gemini and returns the plain text output
  // helper that sends a prompt to Gemini and returns the plain text output
  async function callGemini(prompt) {
    if (!GEMINI_API_KEY || !GEMINI_API_KEY.trim()) {
      console.log('callGemini: no API key configured; skipping request');
      return null;
    }

    const url = `${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`;
    console.log('callGemini: sending prompt to', url);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // 1. FIXED: The Gemini API requires this exact nested structure for requests
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        }),
      });
      
      const data = await res.json();
      
      // Handle API-level errors (like an invalid key or bad request)
      if (!res.ok) {
          console.error('Gemini API Error:', data.error?.message || data);
          return null;
      }

      // 2. FIXED: Extracting the text from the correct nested response path
      let text = '';
      if (data.candidates && data.candidates.length > 0) {
        text = data.candidates[0].content.parts[0].text;
      }
      
      text = text.trim();
      console.log('callGemini: extracted text', text);
      return text;
      
    } catch (e) {
      console.error('Gemini request failed', e);
      return null;
    }
  }

  async function getNewWord() {
    // try to get a random 5‑letter word from Gemini (if configured)
    let usedApi = false;
    if (GEMINI_API_KEY && !GEMINI_API_KEY.trim().startsWith('<')) {
      const prompt =
        'Provide a single random, common English word that is exactly five letters long, in lowercase. Reply with only the word.';
      const result = await callGemini(prompt);
      if (result && /^[a-z]{5}$/.test(result)) {
        word = result;
        usedApi = true;
      } else {
        console.log('Gemini returned invalid word:', result);
      }
    }

    // if Gemini didn't supply anything, try a simpler public word API
    if (!usedApi) {
      try {
        const resp = await fetch('https://random-word-api.herokuapp.com/word?length=5');
        if (resp.ok) {
          const arr = await resp.json();
          if (Array.isArray(arr) && arr[0] && /^[a-z]{5}$/.test(arr[0])) {
            word = arr[0];
            usedApi = true;
            console.log('Random-word-api returned', word);
          }
        } else {
          console.log('random-word-api status', resp.status);
        }
      } catch (e) {
        console.log('random-word-api failed', e);
      }
    }

    // final fallback: local list
    if (!usedApi) {
      const randomIndex = Math.floor(Math.random() * wordList.length);
      word = wordList[randomIndex];
    }

    console.log('Selected target word:', word, 'via API?', usedApi);
  }

  function getCurrentWordArr() {
    const numberOfGuessedWords = guessedWords.length;
    return guessedWords[numberOfGuessedWords - 1];
  }

  function updateGuessedWords(letter) {
    const currentWordArr = getCurrentWordArr();

    if (currentWordArr && currentWordArr.length < 5) {
      currentWordArr.push(letter);

      const availableSpaceEl = document.getElementById(String(availableSpace));

      availableSpace = availableSpace + 1;
      availableSpaceEl.textContent = letter;
    }
  }

  function getTileColor(letter, index) {
    const isCorrectLetter = word.includes(letter);

    if (!isCorrectLetter) {
      return "rgb(58, 58, 60)";
    }

    const letterInThatPosition = word.charAt(index);
    const isCorrectPosition = letter === letterInThatPosition;

    if (isCorrectPosition) {
      return "rgb(83, 141, 78)";
    }

    return "rgb(181, 159, 59)";
  }

  // helper to decide whether a guess should be accepted
  async function isValidWord(currentWord) {
    // if we have a valid Gemini key, ask the model; otherwise accept everything
    if (GEMINI_API_KEY && !GEMINI_API_KEY.includes('<YOUR_GEMINI_KEY')) {
      const prompt =
        `Is "${currentWord}" a valid, common 5-letter English word? Answer with only "yes" or "no".`;
      const answer = await callGemini(prompt);
      if (typeof answer === 'string') {
        if (/^yes$/i.test(answer)) return true;
        if (/^no$/i.test(answer)) return false;
        // unexpected answer, fall through and accept
      }
      // null return (network error) -> fall through and accept
    }

    // with no API or after failure, just allow the word
    return true;
  }

  async function handleSubmitWord() {
    const currentWordArr = getCurrentWordArr();
    if (currentWordArr.length !== 5) {
      window.alert("Word must be 5 letters");
      return; // stop if the guess isn't complete
    }

    const currentWord = currentWordArr.join("");
    console.log('Submitting guess', currentWord, 'against target', word);

    const recognised = await isValidWord(currentWord);
    if (!recognised) {
      window.alert("Word is not recognised!");
      return;
    }

    const firstLetterId = guessedWordCount * 5 + 1;
    const interval = 200;
    currentWordArr.forEach((letter, index) => {
      setTimeout(() => {
        const tileColor = getTileColor(letter, index);

        const letterId = firstLetterId + index;
        const letterEl = document.getElementById(letterId);
        letterEl.classList.add("animate__flipInX");
        letterEl.style = `background-color:${tileColor};border-color:${tileColor}`;
      }, interval * index);
    });

    guessedWordCount += 1;

    if (currentWord === word) {
      messageEl.textContent = "Correct!! Good Job";
      gameOver = true;
    }

    // if we have used up all six guesses and didn't win, show wrong message
    if (!gameOver && guessedWords.length === 6) {
      messageEl.textContent = `Wrong!! The word was ${word}`;
      gameOver = true;
    }

    if (gameOver) {
      // reveal new game button when round ends
      newGameContainer.style.display = 'block';
    }

    guessedWords.push([]);
  }

  function createSquares() {
    const gameBoard = document.getElementById("board");

    for (let index = 0; index < 30; index++) {
      let square = document.createElement("div");
      square.classList.add("square");
      square.classList.add("animate__animated");
      square.setAttribute("id", index + 1);
      gameBoard.appendChild(square);
    }
  }

  function handleDeleteLetter() {
    const currentWordArr = getCurrentWordArr();
    const removedLetter = currentWordArr.pop();

    guessedWords[guessedWords.length - 1] = currentWordArr;

    const lastLetterEl = document.getElementById(String(availableSpace - 1));

    lastLetterEl.textContent = "";
    availableSpace = availableSpace - 1;
  }

  // reload when the new game button is clicked
  newGameBtn.onclick = () => {
    window.location.reload();
  };

  for (let i = 0; i < keys.length; i++) {
    keys[i].onclick = async ({ target }) => {
      if (gameOver) return; // ignore input after game ends
      const letter = target.getAttribute("data-key");

      if (letter === "enter") {
        await handleSubmitWord();
        return;
      }

      if (letter === "del") {
        handleDeleteLetter();
        return;
      }

      updateGuessedWords(letter);
    };
  }
});