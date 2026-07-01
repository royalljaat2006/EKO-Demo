// Eko Sandbox API Adapter & Database Simulator
// Simulates Eko AEPS, DMT (Domestic Money Transfer), and Recharge retailer APIs

const MERCHANT_DATA = {
  merchantId: "EKO_DEV_101",
  shopName: "Sharma Cyber Cafe & Eko Kendra",
  retailerName: "Ramesh Sharma",
  mobile: "9876543210",
  balances: {
    mainWallet: 14520.50,
    aepsSettlementWallet: 38450.00,
    currency: "INR"
  }
};

const TRANSACTIONS_DATA = [
  {
    tid: "TXN987654",
    clientRef: "DMT2026070101",
    service: "Domestic Money Transfer (DMT)",
    amount: 5000,
    status: "SUCCESS",
    beneficiary: "Suresh Kumar (SBI A/c **4589)",
    mobile: "9811223344",
    timestamp: "2026-07-01T10:15:00+05:30",
    commission: 25.00,
    remarks: "Transfer completed successfully via IMPS."
  },
  {
    tid: "TXN112233",
    clientRef: "AEPS2026070102",
    service: "AEPS Cash Withdrawal",
    amount: 3000,
    status: "SUCCESS",
    beneficiary: "Customer Aadhaar (**8910) - PNB",
    mobile: "9722334455",
    timestamp: "2026-07-01T11:30:00+05:30",
    commission: 11.50,
    remarks: "Aadhaar authentication successful. Cash dispensed."
  },
  {
    tid: "TXN445566",
    clientRef: "REC2026070103",
    service: "Mobile Recharge (Jio Prepaid)",
    amount: 299,
    status: "FAILED",
    beneficiary: "Jio Mobile 9988776655",
    mobile: "9988776655",
    timestamp: "2026-07-01T12:05:00+05:30",
    commission: 0.00,
    remarks: "Operator server timeout. ₹299 instantly refunded to Main Wallet."
  },
  {
    tid: "TXN778899",
    clientRef: "DMT2026070104",
    service: "Domestic Money Transfer (DMT)",
    amount: 10000,
    status: "PENDING",
    beneficiary: "Amit Verma (HDFC A/c **9012)",
    mobile: "9833445566",
    timestamp: "2026-07-01T13:20:00+05:30",
    commission: 0.00,
    remarks: "Bank verification in progress. Expected settlement in 15 minutes."
  },
  {
    tid: "TXN334455",
    clientRef: "AEPS2026063001",
    service: "AEPS Cash Withdrawal",
    amount: 5000,
    status: "SUCCESS",
    beneficiary: "Customer Aadhaar (**4321) - SBI",
    mobile: "9611223344",
    timestamp: "2026-06-30T16:45:00+05:30",
    commission: 15.00,
    remarks: "Aadhaar authentication successful."
  }
];

const COMMISSION_REPORTS = {
  today: {
    date: "1 July 2026 (Today)",
    totalCommission: 36.50,
    aepsCommission: 11.50,
    dmtCommission: 25.00,
    rechargeCommission: 0.00,
    totalTransactions: 4,
    successfulTransactions: 2
  },
  yesterday: {
    date: "30 June 2026 (Yesterday)",
    totalCommission: 84.00,
    aepsCommission: 45.00,
    dmtCommission: 30.00,
    rechargeCommission: 9.00,
    totalTransactions: 11,
    successfulTransactions: 10
  },
  month: {
    date: "July 2026 (Monthly Total)",
    totalCommission: 3420.00,
    aepsCommission: 1880.00,
    dmtCommission: 1190.00,
    rechargeCommission: 350.00,
    totalTransactions: 380,
    successfulTransactions: 365
  }
};

class EkoSandboxAPI {
  /**
   * Get Retailer Wallet Balances
   */
  static async getBalance(merchantId = MERCHANT_DATA.merchantId) {
    // Simulate slight network delay for realism
    await new Promise(r => setTimeout(r, 150));
    
    return {
      status: 200,
      success: true,
      data: {
        shopName: MERCHANT_DATA.shopName,
        retailerName: MERCHANT_DATA.retailerName,
        merchantId: MERCHANT_DATA.merchantId,
        mainWallet: MERCHANT_DATA.balances.mainWallet,
        aepsSettlementWallet: MERCHANT_DATA.balances.aepsSettlementWallet,
        totalAvailable: MERCHANT_DATA.balances.mainWallet + MERCHANT_DATA.balances.aepsSettlementWallet,
        currency: "INR",
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Search Transaction Status by TID, Client Reference, or Mobile
   */
  static async getTransactionStatus(query) {
    await new Promise(r => setTimeout(r, 200));

    if (!query || typeof query !== 'string') {
      return {
        status: 400,
        success: false,
        message: "Please provide a valid Eko TID (e.g. TXN987654) or Mobile Number."
      };
    }

    const cleanQuery = query.trim().toUpperCase();

    // Search in sandbox database
    const results = TRANSACTIONS_DATA.filter(tx => 
      tx.tid.toUpperCase() === cleanQuery ||
      tx.clientRef.toUpperCase() === cleanQuery ||
      tx.mobile === cleanQuery ||
      tx.beneficiary.toUpperCase().includes(cleanQuery) ||
      cleanQuery.includes(tx.tid.toUpperCase())
    );

    if (results.length === 0) {
      return {
        status: 404,
        success: false,
        message: `Koi transaction nahi mila ID ya Phone '${query}' ke saath. Kripya TID ya phone number verify karein (Sample: TXN987654, TXN112233, TXN778899).`
      };
    }

    return {
      status: 200,
      success: true,
      count: results.length,
      data: results
    };
  }

  /**
   * Get Commission Report
   */
  static async getCommissionReport(timeframe = "today") {
    await new Promise(r => setTimeout(r, 150));

    const key = timeframe.toLowerCase().includes("month") ? "month" : 
                timeframe.toLowerCase().includes("yesterday") || timeframe.toLowerCase().includes("kal") ? "yesterday" : "today";

    const report = COMMISSION_REPORTS[key];

    return {
      status: 200,
      success: true,
      data: report
    };
  }

  /**
   * Get recent transactions list for dashboard
   */
  static async getRecentTransactions(limit = 10) {
    await new Promise(r => setTimeout(r, 100));
    return {
      status: 200,
      success: true,
      data: TRANSACTIONS_DATA.slice(0, limit)
    };
  }
}

module.exports = EkoSandboxAPI;
