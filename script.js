const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const chatWindow = document.querySelector("#chatWindow");
const submitButton = document.querySelector("#submitButton");
const themeToggle = document.querySelector("#themeToggle");
const connectionStatus = document.querySelector("#connectionStatus");

const botAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23111'/%3E%3Ccircle cx='48' cy='34' r='16' fill='%23f3f3f3'/%3E%3Cpath d='M18 84c5-19 17-29 30-29s25 10 30 29z' fill='%23f3f3f3'/%3E%3C/svg%3E";
const userAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23e9eef8'/%3E%3Ccircle cx='48' cy='36' r='17' fill='%23171717'/%3E%3Cpath d='M16 86c6-20 18-31 32-31s26 11 32 31z' fill='%23171717'/%3E%3C/svg%3E";

let conversation = [];
let isSending = false;

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
});

messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto";
  messageInput.style.height = `${messageInput.scrollHeight}px`;
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();

  if (!text || isSending) {
    return;
  }

  appendMessage("user", text);
  conversation.push(toGeminiContent("user", text));
  messageInput.value = "";
  messageInput.style.height = "auto";

  setSending(true);
  const botTextElement = appendMessage("bot", "");
  botTextElement.innerHTML = "<span class=\"typing-line\">Thinking...</span>";

  try {
    const responseText = await askGemini();
    conversation.push(toGeminiContent("model", responseText));
    await typeLineByLine(botTextElement, responseText);
    setStatus("Connected to Gemini");
  } catch (error) {
    const errorText = getFriendlyError(error);
    botTextElement.textContent = errorText;
    setStatus("Gemini request failed");
  } finally {
    setSending(false);
  }
});

async function askGemini() {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: conversation
    })
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.error || "Gemini API returned an error.");
    error.status = response.status;
    throw error;
  }

  return data.text;
}

function appendMessage(role, text) {
  const article = document.createElement("article");
  article.className = `message ${role === "user" ? "user-message" : "bot-message"}`;

  const img = document.createElement("img");
  img.className = "profile-img";
  img.src = role === "user" ? userAvatar : botAvatar;
  img.alt = role === "user" ? "User profile picture" : "Chatbot profile picture";

  const content = document.createElement("div");
  content.className = "message-content";

  const sender = document.createElement("span");
  sender.className = "sender";
  sender.textContent = role === "user" ? "You" : "Gemini";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  content.append(sender, paragraph);
  article.append(img, content);
  chatWindow.appendChild(article);
  scrollToBottom();

  return paragraph;
}

async function typeLineByLine(element, text) {
  element.textContent = "";
  const lines = text.split(/\n/);

  for (const line of lines) {
    const span = document.createElement("span");
    span.className = "typing-line";
    element.appendChild(span);

    for (const char of line) {
      span.textContent += char;
      scrollToBottom();
      await wait(14);
    }
  }
}

function toGeminiContent(role, text) {
  return {
    role,
    parts: [{ text }]
  };
}

function setSending(value) {
  isSending = value;
  submitButton.disabled = value;
  submitButton.textContent = value ? "Sending" : "Send";
}

function setStatus(text) {
  connectionStatus.textContent = text;
}

function scrollToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getFriendlyError(error) {
  if (error.message.includes("GEMINI_API_KEY")) {
    return "The backend is missing GEMINI_API_KEY. Set the environment variable and restart the server.";
  }

  if (error.status === 429 || error.message.toLowerCase().includes("quota")) {
    return "Your Gemini API quota is exhausted or unavailable for this model. Enable billing in Google AI Studio, wait for the retry window, or use an API key from a project with available Gemini quota.";
  }

  return `Gemini error: ${error.message}`;
}
