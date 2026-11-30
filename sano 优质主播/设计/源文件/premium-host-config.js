'use strict';
// Confirmed task configuration supplied by the user.
const PREMIUM_HOST_CONFIG=[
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
        "incomeThreshold": 1,
        "hostReward": 150000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000,
        "hostReward": 350000,
        "agentReward": 20000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 500000,
        "hostReward": 120000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000,
        "hostReward": 280000,
        "agentReward": 20000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000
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
        "incomeThreshold": 1,
        "hostReward": 300000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1500000,
        "hostReward": 450000,
        "agentReward": 20000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1000000,
        "hostReward": 280000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 2,
        "totalLiveHours": 18,
        "dailyPeakHours": 2,
        "incomeThreshold": 1500000,
        "hostReward": 450000,
        "agentReward": 20000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000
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
        "incomeThreshold": 1,
        "hostReward": 150000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000,
        "hostReward": 350000,
        "agentReward": 20000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 500000,
        "hostReward": 120000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000,
        "hostReward": 280000,
        "agentReward": 20000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000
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
        "incomeThreshold": 1,
        "hostReward": 300000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1500000,
        "hostReward": 450000,
        "agentReward": 20000
      }
    ],
    "luckyGiftIncomeRules": [
      {
        "level": 1,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1000000,
        "hostReward": 280000,
        "agentReward": 10000
      },
      {
        "level": 2,
        "validDays": 5,
        "validDayHours": 1,
        "totalLiveHours": 18,
        "dailyPeakHours": 0,
        "incomeThreshold": 1500000,
        "hostReward": 450000,
        "agentReward": 20000
      }
    ],
    "shareRewardRule": {
      "validCount": 1,
      "hostReward": 10000
    }
  }
];
