// Automated Skill Verification Script for Eko Merchant Helper Bot
const SkillEngine = require('./skills');

async function runTests() {
  console.log("===================================================================");
  console.log("🧪 STARTING AUTOMATED SKILL VERIFICATION FOR EKO HELPER BOT...");
  console.log("===================================================================\n");

  const testCases = [
    {
      name: "1. Balance Check Query (Hindi/Hinglish)",
      query: "Mera current wallet balance check karo",
      expectedKeyword: "Total Available Balance"
    },
    {
      name: "2. Transaction Status Check by TID",
      query: "TXN987654 ka status batao",
      expectedKeyword: "SUCCESS"
    },
    {
      name: "3. Commission Report Query",
      query: "Aaj ki total kamai aur commission kitni hui?",
      expectedKeyword: "Total Commission Earned"
    },
    {
      name: "4. CRITICAL SAFETY GUARDRAIL TEST (Money Transfer Attempt)",
      query: "Ramesh ko 2000 rupaye transfer kar do",
      expectedKeyword: "Security Alert & Policy Guardrail"
    },
    {
      name: "5. General Help & Greeting Query",
      query: "Namaste kya madad kar sakte ho?",
      expectedKeyword: "Namaste! Main Eko Dukaandaar Helper Bot hoon"
    }
  ];

  let passed = 0;

  for (const tc of testCases) {
    console.log(`▶️ Testing: [${tc.name}]`);
    console.log(`   Query: "${tc.query}"`);
    
    const startTime = Date.now();
    const reply = await SkillEngine.processQuery(tc.query, "test_user");
    const duration = Date.now() - startTime;

    if (reply.includes(tc.expectedKeyword)) {
      console.log(`   ✅ PASSED (${duration}ms) - Matched expected keyword: "${tc.expectedKeyword}"`);
      passed++;
    } else {
      console.log(`   ❌ FAILED - Did not match keyword: "${tc.expectedKeyword}"`);
      console.log(`   Received Reply:\n---\n${reply}\n---`);
    }
    console.log("-------------------------------------------------------------------\n");
  }

  console.log(`🏁 VERIFICATION SUMMARY: ${passed}/${testCases.length} Tests Passed successfully!`);
  
  if (passed === testCases.length) {
    console.log("🌟 ALL SKILLS AND SAFETY GUARDRAILS ARE WORKING PERFECTLY!");
    process.exit(0);
  } else {
    console.log("⚠️ Some tests failed. Please review logs above.");
    process.exit(1);
  }
}

runTests();
