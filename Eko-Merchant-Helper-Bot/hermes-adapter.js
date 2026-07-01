#!/usr/bin/env node
// CLI Tool Execution Bridge for Hermes Agent & OpenClaw
// Allows external AI agent frameworks to execute Eko skills via terminal commands

const EkoSandboxAPI = require('./eko-api');

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || "help";
  const param = args[1] || "";

  try {
    if (command === "check_wallet_balance" || command === "balance") {
      const res = await EkoSandboxAPI.getBalance();
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    } 
    
    else if (command === "check_transaction_status" || command === "status") {
      if (!param) {
        console.log(JSON.stringify({ success: false, message: "Missing query parameter. Usage: node hermes-adapter.js check_transaction_status <TID_or_phone>" }, null, 2));
        process.exit(1);
      }
      const res = await EkoSandboxAPI.getTransactionStatus(param);
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    } 
    
    else if (command === "get_commission_report" || command === "commission") {
      const timeframe = param || "today";
      const res = await EkoSandboxAPI.getCommissionReport(timeframe);
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    } 
    
    else {
      console.log(JSON.stringify({
        success: false,
        message: "Unknown skill command for Hermes Agent.",
        available_commands: [
          "node hermes-adapter.js check_wallet_balance",
          "node hermes-adapter.js check_transaction_status <TID_or_phone>",
          "node hermes-adapter.js get_commission_report [today|yesterday|month]"
        ]
      }, null, 2));
      process.exit(1);
    }
  } catch (err) {
    console.log(JSON.stringify({ success: false, error: err.message }, null, 2));
    process.exit(1);
  }
}

main();
