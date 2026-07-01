// Client-side Javascript for Eko Dashboard & Telegram Simulator

const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const txContainer = document.getElementById('tx-container');

// Stats elements
const valMainWallet = document.getElementById('val-main-wallet');
const valAepsWallet = document.getElementById('val-aeps-wallet');
const valTodayComm = document.getElementById('val-today-comm');
const valTotalWallet = document.getElementById('val-total-wallet');

// Format Currency
function formatINR(amount) {
  return "₹ " + Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Format Time
function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// Basic Markdown to HTML converter for chat replies
function parseMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background: rgba(0,0,0,0.3); padding: 0.15rem 0.4rem; border-radius: 4px; font-family: monospace; font-size: 0.85em;">$1</code>')
    .replace(/\n/g, '<br>');
}

/**
 * Load Dashboard Data from Server
 */
async function loadDashboardData() {
  try {
    // 1. Fetch Balances
    const balRes = await fetch('/api/eko/balance');
    const balData = await balRes.json();
    if (balData.success) {
      valMainWallet.textContent = formatINR(balData.data.mainWallet);
      valAepsWallet.textContent = formatINR(balData.data.aepsSettlementWallet);
      valTotalWallet.textContent = formatINR(balData.data.totalAvailable);
    }

    // 2. Fetch Commission
    const commRes = await fetch('/api/eko/commission?timeframe=today');
    const commData = await commRes.json();
    if (commData.success) {
      valTodayComm.textContent = formatINR(commData.data.totalCommission);
    }

    // 3. Fetch Transactions
    const txRes = await fetch('/api/eko/transactions');
    const txData = await txRes.json();
    if (txData.success && txData.data) {
      renderTransactions(txData.data);
    }
  } catch (err) {
    console.error("Failed to load Eko dashboard data:", err);
  }
}

/**
 * Render Transactions List
 */
function renderTransactions(transactions) {
  txContainer.innerHTML = '';
  
  transactions.forEach(tx => {
    let badgeClass = "badge-success";
    if (tx.status === "PENDING") badgeClass = "badge-pending";
    if (tx.status === "FAILED") badgeClass = "badge-failed";

    const item = document.createElement('div');
    item.className = "tx-item";
    item.innerHTML = `
      <div class="tx-info">
        <h4>🔖 ${tx.tid} • <span style="font-weight: 500; font-size: 0.8em; color: var(--text-secondary);">${tx.service}</span></h4>
        <p>👤 ${tx.beneficiary} (${tx.mobile})</p>
      </div>
      <div class="tx-meta">
        <span class="tx-amount">${formatINR(tx.amount)}</span>
        <div><span class="badge ${badgeClass}">${tx.status}</span></div>
      </div>
    `;
    txContainer.appendChild(item);
  });
}

/**
 * Append Chat Bubble
 */
function appendMessage(sender, text, isTyping = false) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  if (isTyping) bubble.id = "typing-bubble";
  
  const formattedText = sender === 'bot' && !isTyping ? parseMarkdown(text) : text;
  const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  bubble.innerHTML = `
    <div>${formattedText}</div>
    <span class="bubble-time">${isTyping ? '' : timeStr}</span>
  `;

  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

/**
 * Send Message to AI Bot Engine
 */
async function sendChatMessage(messageText) {
  if (!messageText.trim()) return;

  // 1. Show User Bubble
  appendMessage('user', messageText);
  chatInput.value = '';

  // 2. Show Typing Indicator
  const typingBubble = appendMessage('bot', '🤖 <em>Eko Helper Bot is typing...</em>', true);

  try {
    // 3. Call Server Endpoint
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: messageText, userId: "web_simulator_retailer" })
    });

    const data = await res.json();
    
    // Remove typing indicator
    if (typingBubble) typingBubble.remove();

    if (data.success) {
      appendMessage('bot', data.botReply);
    } else {
      appendMessage('bot', '⚠️ Error: Could not get response from Eko Helper Bot.');
    }
  } catch (err) {
    if (typingBubble) typingBubble.remove();
    appendMessage('bot', '❌ Network Error: Could not connect to bot server.');
  }
}

// Bind Form Submit
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendChatMessage(chatInput.value);
});

// Bind Quick Prompt Pills
document.querySelectorAll('.prompt-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const promptText = pill.getAttribute('data-prompt');
    if (promptText) {
      sendChatMessage(promptText);
    }
  });
});

// Initial Load
window.addEventListener('DOMContentLoaded', () => {
  loadDashboardData();
});
