// Telegram Bot API Wrapper for Eko Merchant Helper (Powered by Hermes Agent)
const TelegramBot = require('node-telegram-bot-api');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const SkillEngine = require('./skills');
require('dotenv').config();

let bot = null;
let isRealTelegramEnabled = false;

/**
 * Route message to real Hermes CLI (Nemotron model via OpenRouter) or fallback to local engine
 */
async function getBotResponse(userMessage, userId = "anonymous") {
  const useHermes = process.env.USE_HERMES_CLI !== "false";

  if (useHermes && userMessage && userMessage.trim()) {
    try {
      console.log(`🤖 [Hermes Agent] Executing one-shot inference for: "${userMessage}"...`);
      // Escape double quotes and backslashes for shell
      const cleanMsg = userMessage.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      
      const { stdout } = await execPromise(`hermes -z "${cleanMsg}"`, {
        cwd: __dirname,
        timeout: 30000 // 30 seconds timeout for LLM inference
      });

      if (stdout && stdout.trim()) {
        console.log(`✨ [Hermes Agent] Response generated successfully.`);
        return stdout.trim();
      }
    } catch (err) {
      console.error(`⚠️ [Hermes Agent Error]: ${err.message}. Falling back to local built-in engine...`);
    }
  }

  // Fallback to local deterministic skill engine
  console.log(`⚡ [Local SkillEngine] Processing query...`);
  return await SkillEngine.processQuery(userMessage, userId);
}

function initializeBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (token && token.trim() !== "") {
    try {
      bot = new TelegramBot(token, { polling: true });
      isRealTelegramEnabled = true;
      console.log("✅ Live Telegram Bot connected successfully! Powered by local Hermes AI Agent.");

      // Listen for all messages
      bot.on('message', async (msg) => {
        const chatId = msg.chat.id;
        const text = msg.text || "";
        const senderName = msg.from ? (msg.from.first_name || "Merchant") : "Merchant";

        console.log(`\n[Telegram] Message from ${senderName} (${chatId}): "${text}"`);

        // Send typing action for realism
        bot.sendChatAction(chatId, 'typing');

        // Process query through Hermes Agent or local fallback
        const reply = await getBotResponse(text, chatId);

        // Reply to user (using Markdown formatting if possible)
        bot.sendMessage(chatId, reply, { parse_mode: 'Markdown' }).catch(err => {
          // Fallback without markdown if formatting fails
          bot.sendMessage(chatId, reply);
        });
      });

      // Handle polling errors gracefully
      bot.on('polling_error', (error) => {
        console.error("⚠️ [Telegram Polling Error]:", error.message);
      });

    } catch (err) {
      console.error("❌ Failed to initialize Telegram Bot:", err.message);
      isRealTelegramEnabled = false;
    }
  } else {
    console.log("ℹ️ TELEGRAM_BOT_TOKEN not set in .env. Running in Web Simulator Mode.");
    console.log("💡 Tip: You can test all bot queries directly in the local web dashboard!");
  }
}

/**
 * Simulate a message (used by Web Dashboard Simulator)
 */
async function simulateMessage(userMessage, userId = "web_user") {
  console.log(`\n[Web Simulator] Message: "${userMessage}"`);
  return await getBotResponse(userMessage, userId);
}

module.exports = {
  initializeBot,
  simulateMessage,
  isRealTelegramEnabled: () => isRealTelegramEnabled
};
