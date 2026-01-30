const axios = require('axios');

/**
 * Example utility to import problems from an external API or JSON mirror.
 * Use this to scale your platform with thousands of questions.
 */
async function importFromLeetCodeMirror(apiUrl) {
    try {
        console.log(`Fetching problems from ${apiUrl}...`);
        const response = await axios.get(apiUrl);
        const externalProblems = response.data.stat_status_pairs || response.data;

        // Transform external data to match our Schema
        const transformedProblems = externalProblems.slice(0, 10).map(p => ({
            title: p.stat?.question__title || p.title,
            description: "Detailed description missing in mirror. Use GraphQL for full details.",
            category: "DSA",
            difficulty: p.difficulty?.level === 1 ? "Easy" : p.difficulty?.level === 2 ? "Medium" : "Hard",
            topic: "Imported",
            testCases: [{ input: "sample", output: "sample" }], // Mirrors rarely provide full test cases
            reward: 20
        }));

        console.log(`Transformed ${transformedProblems.length} problems.`);
        return transformedProblems;
    } catch (err) {
        console.error("Import failed:", err.message);
        return [];
    }
}

// Usage Example:
// importFromLeetCodeMirror('https://leetcode.com/api/problems/all/')
//    .then(probs => console.log(probs));

module.exports = { importFromLeetCodeMirror };
