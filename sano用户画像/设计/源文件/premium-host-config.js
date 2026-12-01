'use strict';
// User-supplied premium configuration: monetary fields are integers scaled by 1000.
const PREMIUM_HOST_CONFIG_RAW=[
  {
    "code": "PREMIUM_HOST_15",
    "name": "优质主播15$",
    "type": 1,
    "incomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000,
        "hostReward": 150000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000000,
        "hostReward": 350000000,
        "agentReward": 20000000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 500000000,
        "hostReward": 120000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000000,
        "hostReward": 280000000,
        "agentReward": 20000000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000000
    }
  },
  {
    "code": "PREMIUM_HOST_30",
    "name": "优质主播30$",
    "type": 1,
    "incomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000,
        "hostReward": 300000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1500000000,
        "hostReward": 450000000,
        "agentReward": 20000000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000000,
        "hostReward": 280000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1500000000,
        "hostReward": 450000000,
        "agentReward": 20000000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000000
    }
  },
  {
    "code": "PREMIUM_HOST_15_SPECIAL",
    "name": "优质主播15$特殊",
    "type": 2,
    "incomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000,
        "hostReward": 150000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000000,
        "hostReward": 350000000,
        "agentReward": 20000000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 500000000,
        "hostReward": 120000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000000,
        "hostReward": 280000000,
        "agentReward": 20000000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000000
    }
  },
  {
    "code": "PREMIUM_HOST_30_SPECIAL",
    "name": "优质主播30$特殊",
    "type": 2,
    "incomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000,
        "hostReward": 300000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1500000000,
        "hostReward": 450000000,
        "agentReward": 20000000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000000,
        "hostReward": 280000000,
        "agentReward": 10000000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1500000000,
        "hostReward": 450000000,
        "agentReward": 20000000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000000
    }
  }
];
const PREMIUM_HOST_AMOUNT_SCALE=1000;
const normalizePremiumRule=r=>({...r,incomeThreshold:r.incomeThreshold/PREMIUM_HOST_AMOUNT_SCALE,hostReward:r.hostReward/PREMIUM_HOST_AMOUNT_SCALE,agentReward:r.agentReward/PREMIUM_HOST_AMOUNT_SCALE});
const PREMIUM_HOST_CONFIG=PREMIUM_HOST_CONFIG_RAW.map(c=>({...c,incomeRules:c.incomeRules.map(normalizePremiumRule),luckyGiftIncomeRules:c.luckyGiftIncomeRules.map(normalizePremiumRule),shareRewardRule:{...c.shareRewardRule,hostReward:c.shareRewardRule.hostReward/PREMIUM_HOST_AMOUNT_SCALE}}));
// User screenshot: super-host amounts are business diamonds, without premium scaling.
const SUPER_HOST_CONFIG={
  "code": "SUPER_HOST_100K",
  "name": "superhonst 100K",
  "liveModes": [
    "直播",
    "语音房"
  ],
  "incomeRules": [
    {
      "level": 1,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 100000,
      "hostReward": 19000,
      "agentReward": 10000,
      "validDayHours": 1
    },
    {
      "level": 2,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 300000,
      "hostReward": 70000,
      "agentReward": 10000,
      "validDayHours": 1
    },
    {
      "level": 3,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 500000,
      "hostReward": 100000,
      "agentReward": 10000,
      "validDayHours": 1
    },
    {
      "level": 4,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 900000,
      "hostReward": 200000,
      "agentReward": 15000,
      "validDayHours": 1
    },
    {
      "level": 5,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 1500000,
      "hostReward": 300000,
      "agentReward": 30000,
      "validDayHours": 1
    },
    {
      "level": 6,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 2500000,
      "hostReward": 520000,
      "agentReward": 30000,
      "validDayHours": 1
    },
    {
      "level": 7,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 3500000,
      "hostReward": 700000,
      "agentReward": 40000,
      "validDayHours": 1
    },
    {
      "level": 8,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 5500000,
      "hostReward": 1100000,
      "agentReward": 50000,
      "validDayHours": 1
    },
    {
      "level": 9,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 8000000,
      "hostReward": 1600000,
      "agentReward": 50000,
      "validDayHours": 1
    },
    {
      "level": 10,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 12000000,
      "hostReward": 2400000,
      "agentReward": 100000,
      "validDayHours": 1
    },
    {
      "level": 11,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 20000000,
      "hostReward": 4000000,
      "agentReward": 100000,
      "validDayHours": 1
    },
    {
      "level": 12,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 35000000,
      "hostReward": 6600000,
      "agentReward": 200000,
      "validDayHours": 1
    },
    {
      "level": 13,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 45000000,
      "hostReward": 8500000,
      "agentReward": 300000,
      "validDayHours": 1
    },
    {
      "level": 14,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 60000000,
      "hostReward": 11000000,
      "agentReward": 400000,
      "validDayHours": 1
    },
    {
      "level": 15,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 80000000,
      "hostReward": 15000000,
      "agentReward": 700000,
      "validDayHours": 1
    },
    {
      "level": 16,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 100000000,
      "hostReward": 19000000,
      "agentReward": 900000,
      "validDayHours": 1
    }
  ],
  "luckyGiftIncomeRules": [
    {
      "level": 1,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 100000,
      "hostReward": 40000,
      "agentReward": 10000,
      "validDayHours": 1
    },
    {
      "level": 2,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 300000,
      "hostReward": 140000,
      "agentReward": 10000,
      "validDayHours": 1
    },
    {
      "level": 3,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 500000,
      "hostReward": 230000,
      "agentReward": 20000,
      "validDayHours": 1
    },
    {
      "level": 4,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 900000,
      "hostReward": 420000,
      "agentReward": 30000,
      "validDayHours": 1
    },
    {
      "level": 5,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 1500000,
      "hostReward": 700000,
      "agentReward": 50000,
      "validDayHours": 1
    },
    {
      "level": 6,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 2500000,
      "hostReward": 1190000,
      "agentReward": 60000,
      "validDayHours": 1
    },
    {
      "level": 7,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 3500000,
      "hostReward": 1660000,
      "agentReward": 80000,
      "validDayHours": 1
    },
    {
      "level": 8,
      "validDays": 5,
      "totalLiveHours": 15,
      "dailyPeakHours": 0,
      "incomeThreshold": 5500000,
      "hostReward": 2650000,
      "agentReward": 100000,
      "validDayHours": 1
    },
    {
      "level": 9,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 8000000,
      "hostReward": 3700000,
      "agentReward": 300000,
      "validDayHours": 1
    },
    {
      "level": 10,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 12000000,
      "hostReward": 5500000,
      "agentReward": 500000,
      "validDayHours": 1
    },
    {
      "level": 11,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 20000000,
      "hostReward": 9200000,
      "agentReward": 800000,
      "validDayHours": 1
    },
    {
      "level": 12,
      "validDays": 4,
      "totalLiveHours": 12,
      "dailyPeakHours": 0,
      "incomeThreshold": 35000000,
      "hostReward": 16500000,
      "agentReward": 1000000,
      "validDayHours": 1
    },
    {
      "level": 13,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 45000000,
      "hostReward": 20500000,
      "agentReward": 2000000,
      "validDayHours": 1
    },
    {
      "level": 14,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 60000000,
      "hostReward": 27000000,
      "agentReward": 3000000,
      "validDayHours": 1
    },
    {
      "level": 15,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 80000000,
      "hostReward": 36000000,
      "agentReward": 4000000,
      "validDayHours": 1
    },
    {
      "level": 16,
      "validDays": 4,
      "totalLiveHours": 10,
      "dailyPeakHours": 0,
      "incomeThreshold": 100000000,
      "hostReward": 44000000,
      "agentReward": 10000000,
      "validDayHours": 1
    }
  ]
};
