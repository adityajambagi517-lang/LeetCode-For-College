const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

async function checkAndSeed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const count = await Problem.countDocuments();
        console.log(`📊 Current problems in database: ${count}`);

        if (count === 0) {
            console.log('⚠️  No problems found! Adding sample problems...');

            // Quick add of sample problems
            const sampleProblems = [];

            // Add 100 DSA problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `DSA Problem ${i}`,
                    description: `This is DSA problem number ${i}. Solve this ${diff.toLowerCase()} problem on data structures and algorithms.`,
                    category: 'DSA',
                    difficulty: diff,
                    language: 'Any',
                    topic: i % 3 === 0 ? 'Array' : i % 3 === 1 ? 'Tree' : 'Graph',
                    tags: ['dsa', diff.toLowerCase()],
                    solution: `// Solution for DSA Problem ${i}\nfunction solve() {\n    // Implementation here\n    return result;\n}`,
                    hints: ['Think about the algorithm', 'Consider time complexity'],
                    testCases: [
                        { input: 'sample input', output: 'sample output' }
                    ]
                });
            }

            // Add 100 Python problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `Python Problem ${i}`,
                    description: `Python programming problem ${i}. ${diff} difficulty.`,
                    category: 'Python',
                    difficulty: diff,
                    language: 'Python',
                    topic: 'Python Basics',
                    tags: ['python', diff.toLowerCase()],
                    solution: `# Solution for Python Problem ${i}\ndef solve():\n    # Implementation\n    return result`,
                    hints: ['Use Python features', 'Consider list comprehensions'],
                    testCases: [{ input: 'input', output: 'output' }]
                });
            }

            // Add 100 C problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `C Problem ${i}`,
                    description: `C programming problem ${i}. ${diff} difficulty.`,
                    category: 'C',
                    difficulty: diff,
                    language: 'C',
                    topic: 'C Programming',
                    tags: ['c', diff.toLowerCase()],
                    solution: `// Solution for C Problem ${i}\n#include <stdio.h>\nint main() {\n    // Implementation\n    return 0;\n}`,
                    hints: ['Use pointers carefully', 'Manage memory'],
                    testCases: [{ input: 'input', output: 'output' }]
                });
            }

            // Add 100 Java problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `Java Problem ${i}`,
                    description: `Java problem ${i}. ${diff} difficulty.`,
                    category: 'Java',
                    difficulty: diff,
                    language: 'Java',
                    topic: 'Java Basics',
                    tags: ['java', diff.toLowerCase()],
                    solution: `// Solution for Java Problem ${i}\npublic class Solution {\n    public static void main(String[] args) {\n        // Implementation\n    }\n}`,
                    hints: ['Use OOP concepts', 'Consider collections'],
                    testCases: [{ input: 'input', output: 'output' }]
                });
            }

            // Add 100 JavaScript problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `JavaScript Problem ${i}`,
                    description: `JavaScript problem ${i}. ${diff} difficulty.`,
                    category: 'JavaScript',
                    difficulty: diff,
                    language: 'JavaScript',
                    topic: 'JavaScript',
                    tags: ['javascript', diff.toLowerCase()],
                    solution: `// Solution for JavaScript Problem ${i}\nfunction solve() {\n    // Implementation\n    return result;\n}`,
                    hints: ['Use ES6 features', 'Consider async/await'],
                    testCases: [{ input: 'input', output: 'output' }]
                });
            }

            // Add 100 HTML problems
            for (let i = 1; i <= 100; i++) {
                const diff = i <= 40 ? 'Easy' : i <= 75 ? 'Medium' : 'Hard';
                sampleProblems.push({
                    title: `HTML Problem ${i}`,
                    description: `HTML problem ${i}. ${diff} difficulty.`,
                    category: 'HTML',
                    difficulty: diff,
                    language: 'HTML',
                    topic: 'HTML5',
                    tags: ['html', diff.toLowerCase()],
                    solution: `<!-- Solution for HTML Problem ${i} -->\n<!DOCTYPE html>\n<html>\n<body>\n    <!-- Implementation -->\n</body>\n</html>`,
                    hints: ['Use semantic HTML', 'Consider accessibility'],
                    testCases: [{ input: '', output: 'Valid HTML' }]
                });
            }

            await Problem.insertMany(sampleProblems);
            console.log(`✅ Added ${sampleProblems.length} problems to database!`);
        }

        // Show stats
        const stats = await Problem.aggregate([
            {
                $group: {
                    _id: { category: '$category', difficulty: '$difficulty' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.category': 1, '_id.difficulty': 1 } }
        ]);

        console.log('\n📊 Problem Statistics:');
        stats.forEach(stat => {
            console.log(`   ${stat._id.category} - ${stat._id.difficulty}: ${stat.count} problems`);
        });

        const total = await Problem.countDocuments();
        console.log(`\n🎯 Total: ${total} problems\n`);

        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkAndSeed();
