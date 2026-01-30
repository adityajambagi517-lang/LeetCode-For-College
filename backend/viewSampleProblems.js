const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

async function viewSampleProblems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Get sample problems from each category
        const categories = ['DSA', 'C', 'Python', 'Java', 'JavaScript'];

        for (const category of categories) {
            console.log(`\n${'='.repeat(60)}`);
            console.log(`${category} - Sample Easy Problem`);
            console.log('='.repeat(60));

            const problem = await Problem.findOne({ category, difficulty: 'Easy' });
            if (problem) {
                console.log(`\nTitle: ${problem.title}`);
                console.log(`\nDescription:\n${problem.description}`);
                console.log(`\nTest Cases:`);
                problem.testCases.forEach((tc, idx) => {
                    console.log(`  ${idx + 1}. Input: ${tc.input}`);
                    console.log(`     Output: ${tc.output}`);
                });
                console.log(`\nHints: ${problem.hints.join(', ')}`);
            }
        }

        console.log(`\n${'='.repeat(60)}\n`);

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

viewSampleProblems();
