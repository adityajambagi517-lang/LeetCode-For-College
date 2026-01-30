/**
 * Reward Calculator Service
 * Calculates rewards based on problem difficulty and time taken
 */

/**
 * Calculate reward with time-based penalties
 * @param {string} difficulty - Problem difficulty (Easy, Medium, Hard)
 * @param {number} timeTakenMinutes - Time taken to solve in minutes
 * @returns {object} - Reward breakdown { baseReward, penalty, finalReward, penaltyReason }
 */
function calculateReward(difficulty, timeTakenMinutes) {
    let baseReward;
    let penaltyThresholds = [];

    // Set base reward and penalty thresholds based on difficulty
    switch (difficulty) {
        case 'Easy':
            baseReward = 6;
            penaltyThresholds = [
                { time: 8, penalty: 1 },   // -1₹ at 8 min
                { time: 16, penalty: 2 },  // -2₹ at 16 min (total)
                { time: 32, penalty: 3 },  // -3₹ at 32 min (total)
                { time: 64, penalty: 4 },  // -4₹ at 64 min (total)
                { time: 128, penalty: 5 }  // -5₹ at 128 min (total)
            ];
            break;

        case 'Medium':
            baseReward = 8;
            penaltyThresholds = [
                { time: 10, penalty: 1 },  // -1₹ at 10 min
                { time: 20, penalty: 2 },  // -2₹ at 20 min (total)
                { time: 27, penalty: 3 },  // -3₹ at 27 min (total)
                { time: 35, penalty: 4 },  // -4₹ at 35 min (total)
                { time: 45, penalty: 5 }   // -5₹ at 45 min (total)
            ];
            break;

        case 'Hard':
            baseReward = 12;
            penaltyThresholds = [
                { time: 15, penalty: 1 },  // -1₹ at 15 min
                { time: 25, penalty: 2 },  // -2₹ at 25 min (total)
                { time: 33, penalty: 3 },  // -3₹ at 33 min (total)
                { time: 45, penalty: 4 },  // -4₹ at 45 min (total)
                { time: 60, penalty: 5 }   // -5₹ at 60 min (total)
            ];
            break;

        default:
            return {
                baseReward: 0,
                penalty: 0,
                finalReward: 0,
                penaltyReason: 'Invalid difficulty level'
            };
    }

    // Calculate penalty based on time taken
    let penalty = 0;
    let penaltyReason = '';

    for (let i = penaltyThresholds.length - 1; i >= 0; i--) {
        if (timeTakenMinutes >= penaltyThresholds[i].time) {
            penalty = penaltyThresholds[i].penalty;
            penaltyReason = `Time exceeded ${penaltyThresholds[i].time} minutes`;
            break;
        }
    }

    const finalReward = Math.max(0, baseReward - penalty);

    return {
        baseReward,
        penalty,
        finalReward,
        penaltyReason: penalty > 0 ? penaltyReason : 'No time penalty',
        timeTaken: timeTakenMinutes
    };
}

/**
 * Get penalty thresholds for a difficulty level
 * @param {string} difficulty - Problem difficulty
 * @returns {array} - Array of threshold objects
 */
function getPenaltyThresholds(difficulty) {
    const thresholds = {
        Easy: [
            { time: 8, penalty: 1 },
            { time: 16, penalty: 2 },
            { time: 32, penalty: 3 },
            { time: 64, penalty: 4 },
            { time: 128, penalty: 5 }
        ],
        Medium: [
            { time: 10, penalty: 1 },
            { time: 20, penalty: 2 },
            { time: 27, penalty: 3 },
            { time: 35, penalty: 4 },
            { time: 45, penalty: 5 }
        ],
        Hard: [
            { time: 15, penalty: 1 },
            { time: 25, penalty: 2 },
            { time: 33, penalty: 3 },
            { time: 45, penalty: 4 },
            { time: 60, penalty: 5 }
        ]
    };

    return thresholds[difficulty] || [];
}

module.exports = {
    calculateReward,
    getPenaltyThresholds
};
