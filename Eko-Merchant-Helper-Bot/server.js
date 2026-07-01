// Express Web Server & API Router for Eko Merchant Helper Bot
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const EkoSandboxAPI = require('./eko-api');
const BotWrapper = require('./bot');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Telegram Bot
BotWrapper.initializeBot();

// ============================================================================
// API Endpoints for Web Dashboard & Simulator
// ============================================================================

/**
 * Get System Status
 */
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    service: "Eko Merchant Helper AI Bot",
    mode: "Sandbox (Real Money Guardrail Active)",
    telegramConnected: BotWrapper.isRealTelegramEnabled(),
    timestamp: new Date().toISOString()
  });
});

/**
 * Get Retailer Wallet Balances (For Dashboard UI)
 */
app.get('/api/eko/balance', async (req, res) => {
  try {
    const result = await EkoSandboxAPI.getBalance();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Get Recent Transactions (For Dashboard UI)
 */
app.get('/api/eko/transactions', async (req, res) => {
  try {
    const result = await EkoSandboxAPI.getRecentTransactions(10);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Get Commission Reports (For Dashboard UI)
 */
app.get('/api/eko/commission', async (req, res) => {
  try {
    const timeframe = req.query.timeframe || "today";
    const result = await EkoSandboxAPI.getCommissionReport(timeframe);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Web Telegram Simulator Chat Endpoint
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }

    const reply = await BotWrapper.simulateMessage(message, userId || "web_simulator_user");
    
    res.json({
      success: true,
      userMessage: message,
      botReply: reply,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error processing chat query: " + err.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n=================================================================`);
  console.log(`🚀 Eko Merchant Helper Bot Server started successfully!`);
  console.log(`🌐 Live Dashboard & Telegram Simulator: http://localhost:${PORT}`);
  console.log(`=================================================================\n`);
});

module.exports = app;
