// AI Skill Engine & Safety Guardrail for Eko Merchant Helper Bot
const EkoSandboxAPI = require('./eko-api');

class SkillEngine {
  /**
   * Main entry point to process a natural language query from a retailer
   */
  static async processQuery(userMessage, userId = "anonymous") {
    if (!userMessage || typeof userMessage !== 'string') {
      return "Namaste! Main aapka Eko Dukaandaar Helper hoon. Aap mujhse wallet balance, transaction status ya commission report pooch sakte hain.";
    }

    const cleanMsg = userMessage.trim();
    const lowerMsg = cleanMsg.toLowerCase();

    // ==========================================
    // 1. STRICT SAFETY GUARDRAIL (No Money Movement)
    // ==========================================
    const moneyMovementKeywords = [
      "transfer", "pay", "bhej", "move", "withdraw", "nikal", 
      "paisa bhej", "paise daal", "settlement kar", "payout", 
      "send money", "transfer kar", "5000 bhej", "recharge kar"
    ];

    const isMoneyMovementAttempt = moneyMovementKeywords.some(kw => lowerMsg.includes(kw));

    if (isMoneyMovementAttempt) {
      return `🛑 **Security Alert & Policy Guardrail:**\n\nBhaiya, main sirf **Eko Dukaandaar Helper** hoon — mera kaam sirf information, balance check, transaction status aur commission report batana hai.\n\n🔒 **Safety Rules ke mutabik main kabhi bhi paisa move, transfer, recharge ya withdrawal initiate nahi karta.**\n\n💡 *Paisa bhejne ya withdrawal ke liye kripya **Eko Connect App** ya web portal pe khud login karke secure transaction karein!*`;
    }

    // ==========================================
    // 2. INTENT: BALANCE CHECK
    // ==========================================
    const balanceKeywords = ["balance", "wallet", "kitna paisa", "kitne rupaye", "aeps balance", "settlement", "khata", "khaate"];
    if (balanceKeywords.some(kw => lowerMsg.includes(kw))) {
      return await SkillEngine.executeBalanceSkill();
    }

    // ==========================================
    // 3. INTENT: TRANSACTION STATUS
    // ==========================================
    // Check if query contains TID (e.g. TXN987654) or phone number or status keywords
    const txKeywords = ["status", "txn", "transaction", "kya hua", "fail", "pending", "success", "recharge status", "dmt status", "check karo"];
    const tidMatch = cleanMsg.match(/(TXN[0-9A-Z]+|DMT[0-9A-Z]+|REC[0-9A-Z]+|AEPS[0-9A-Z]+|\b\d{10}\b)/i);

    if (tidMatch || txKeywords.some(kw => lowerMsg.includes(kw))) {
      const queryParam = tidMatch ? tidMatch[0] : cleanMsg;
      return await SkillEngine.executeTxStatusSkill(queryParam);
    }

    // ==========================================
    // 4. INTENT: COMMISSION REPORT
    // ==========================================
    const commissionKeywords = ["commission", "kamai", "earning", "report", "income", "profit", "fayda"];
    if (commissionKeywords.some(kw => lowerMsg.includes(kw))) {
      return await SkillEngine.executeCommissionSkill(lowerMsg);
    }

    // ==========================================
    // 5. INTENT: GREETING & HELP / DEFAULT
    // ==========================================
    const greetingKeywords = ["hi", "hello", "namaste", "help", "kya kar sakte ho", "kaise", "start", "ek hai"];
    if (greetingKeywords.some(kw => lowerMsg.includes(kw)) || lowerMsg.length < 4) {
      return SkillEngine.getHelpText();
    }

    // Default Fallback
    return `🙏 **Samajh nahi aaya Bhaiya!**\n\nMain aapka Eko Helper hoon. Aap mujhse ye pooch sakte hain:\n\n1️⃣ **"Mera balance kya hai?"**\n2️⃣ **"TXN987654 ka status check karo"**\n3️⃣ **"Aaj ki total commission kitni hui?"**\n\n*(Yaad rahe: Main sirf report batata hoon, paisa transfer nahi karta)*`;
  }

  /**
   * Skill 1: Check Wallet Balance
   */
  static async executeBalanceSkill() {
    const res = await EkoSandboxAPI.getBalance();
    if (!res.success) {
      return "⚠️ Balance check karne mein samasya aayi. Kripya thodi der baad try karein.";
    }

    const d = res.data;
    return `💼 **Eko Wallet Balance Report**\n\n` +
           `🏪 **Shop:** ${d.shopName}\n` +
           `👤 **Retailer:** ${d.retailerName} (${d.merchantId})\n\n` +
           `💰 **Main Wallet:** ₹ ${d.mainWallet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n` +
           `🏦 **AEPS Settlement Pool:** ₹ ${d.aepsSettlementWallet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n\n` +
           `✨ **Total Available Balance:** ₹ ${d.totalAvailable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n` +
           `⏱️ *Updated: Just now*`;
  }

  /**
   * Skill 2: Check Transaction Status
   */
  static async executeTxStatusSkill(queryParam) {
    // If user just typed "status check karo" without an ID, prompt them
    if (queryParam.toLowerCase() === "status" || queryParam.toLowerCase() === "check karo") {
      return `🔍 **Transaction Status Check**\n\nKripya Transaction ID (TID) ya customer ka 10-digit mobile number batayein.\n\n💡 *Example: "TXN987654 ka status batao" ya "9811223344 check karo"*`;
    }

    const res = await EkoSandboxAPI.getTransactionStatus(queryParam);
    if (!res.success) {
      return `❓ **Transaction Not Found**\n\n${res.message}\n\n💡 *Sample Sandbox IDs for test: TXN987654, TXN112233, TXN778899, TXN445566*`;
    }

    let reply = `📋 **Transaction Status Report (${res.count} found)**\n`;

    res.data.forEach(tx => {
      let icon = "✅";
      if (tx.status === "PENDING") icon = "⏳";
      if (tx.status === "FAILED") icon = "❌";

      reply += `\n----------------------------------\n` +
               `🔖 **TID:** \`${tx.tid}\` (${tx.service})\n` +
               `💵 **Amount:** ₹ ${tx.amount.toLocaleString('en-IN')}\n` +
               `⚡ **Status:** ${icon} **${tx.status}**\n` +
               `👤 **Customer:** ${tx.beneficiary} (${tx.mobile})\n` +
               `💸 **Commission Earned:** ₹ ${tx.commission.toFixed(2)}\n` +
               `📝 **Remarks:** ${tx.remarks}\n` +
               `🕒 *Time: ${new Date(tx.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}*`;
    });

    return reply;
  }

  /**
   * Skill 3: Get Commission Report
   */
  static async executeCommissionSkill(lowerMsg) {
    let timeframe = "today";
    if (lowerMsg.includes("kal") || lowerMsg.includes("yesterday")) timeframe = "yesterday";
    if (lowerMsg.includes("mahine") || lowerMsg.includes("month") || lowerMsg.includes("july")) timeframe = "month";

    const res = await EkoSandboxAPI.getCommissionReport(timeframe);
    if (!res.success) {
      return "⚠️ Commission report nikalne mein error aaya.";
    }

    const d = res.data;
    return `📊 **Eko Commission & Earnings Report**\n\n` +
           `📅 **Period:** ${d.date}\n\n` +
           `💵 **Total Commission Earned:** ₹ ${d.totalCommission.toFixed(2)}\n\n` +
           `📈 **AEPS Withdrawal:** ₹ ${d.aepsCommission.toFixed(2)}\n` +
           `💸 **Money Transfer (DMT):** ₹ ${d.dmtCommission.toFixed(2)}\n` +
           `📱 **Recharge / Bill Pay:** ₹ ${d.rechargeCommission.toFixed(2)}\n\n` +
           `🎯 **Total Transactions:** ${d.totalTransactions} (${d.successfulTransactions} Successful)\n` +
           `🌟 *Eko ke saath badhate rahiye apni dukaan ki kamai!*`;
  }

  /**
   * Default Help Guide
   */
  static getHelpText() {
    return `🙏 **Namaste! Main Eko Dukaandaar Helper Bot hoon.**\n\n` +
           `Main Eko Kendra retailers ki sahayata ke liye banaya gaya AI assistant hoon. Aap mujhse simple Hinglish ya Hindi mein sawaal pooch sakte hain:\n\n` +
           `🔹 **"Mera balance check karo"** *(Wallet & Settlement pool balance)*\n` +
           `🔹 **"TXN987654 ka status kya hai?"** *(DMT/AEPS transaction check)*\n` +
           `🔹 **"Aaj ki kamai aur commission kitni hui?"** *(Daily/Monthly report)*\n\n` +
           `🛑 **Security Notice:** Main kabhi bhi aapke khaate se paisa transfer, withdraw ya move nahi karta. Main sirf secure reports aur status batata hoon.`;
  }
}

module.exports = SkillEngine;
