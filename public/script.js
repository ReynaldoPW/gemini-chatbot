const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const darkModeBtn = document.getElementById('dark-mode-toggle');

// Maintain conversation history
let conversation = [];

// Dark Mode Toggle
function initDarkMode() {
  const savedDarkMode = localStorage.getItem('darkMode') === 'true';
  if (savedDarkMode) {
    document.documentElement.classList.add('dark-mode');
    darkModeBtn.textContent = '☀️';
  }
}

darkModeBtn.addEventListener('click', function () {
  document.documentElement.classList.toggle('dark-mode');
  const isDarkMode = document.documentElement.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDarkMode);
  darkModeBtn.textContent = isDarkMode ? '☀️' : '🌙';
});

// Format AI response: remove Markdown asterisks and clean up text
function formatResponse(text) {
  if (!text) return '';

  // Remove bold markdown (**text**)
  text = text.replace(/\*\*(.*?)\*\*/g, '$1');

  // Remove italic markdown (*text*)
  text = text.replace(/\*(.*?)\*/g, '$1');

  // Clean up extra spaces
  text = text.replace(/\s{2,}/g, ' ').trim();

  return text;
}

// Create loading animation
function createLoadingMessage() {
  const msg = document.createElement('div');
  msg.classList.add('message', 'bot');

  const container = document.createElement('div');
  container.classList.add('loading-container');

  container.innerHTML = '<span>Thinking</span><div class="loading-dots"><div class="loading-dot"></div><div class="loading-dot"></div><div class="loading-dot"></div></div>';

  msg.appendChild(container);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;

  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to conversation
  conversation.push({ role: 'user', text: userMessage });

  // Append user message to chat box
  appendMessage('user', userMessage);
  input.value = '';

  // Create loading message
  const loadingMsg = createLoadingMessage();

  try {
    // Send POST request to /api/chat
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.result) {
      // Format the response
      const formattedResult = formatResponse(data.result);

      // Add AI response to conversation
      conversation.push({ role: 'model', text: data.result });

      // Replace loading message with AI response
      loadingMsg.textContent = '';
      loadingMsg.appendChild(document.createTextNode(formattedResult));
    } else {
      // No result received
      loadingMsg.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    // Replace loading message with error message
    loadingMsg.textContent = 'Failed to get response from server.';
  }

  // Scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// Initialize dark mode on page load
initDarkMode();
