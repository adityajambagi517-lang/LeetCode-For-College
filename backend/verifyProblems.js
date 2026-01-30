const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

async function verifyProblems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        const totalCount = await Problem.countDocuments();
        console.log(`📊 Total problems: ${totalCount}\n`);

        // Count by category
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📁 Problems by Category:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const categories = await Problem.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        for (const cat of categories) {
            console.log(`${(cat._id || 'Unknown').padEnd(15)} : ${cat.count}`);
        }

        // Count by difficulty
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('⚡ Problems by Difficulty:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const difficulties = await Problem.aggregate([
            {
                $group: {
                    _id: '$difficulty',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        for (const diff of difficulties) {
            console.log(`${(diff._id || 'Unknown').padEnd(15)} : ${diff.count}`);
        }

        // Category + Difficulty breakdown
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📈 Detailed Category x Difficulty:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const breakdown = await Problem.aggregate([
            {
                $group: {
                    _id: { category: '$category', difficulty: '$difficulty' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.category': 1, '_id.difficulty': 1 } }
        ]);

        let currentCategory = '';
        for (const item of breakdown) {
            const category = item._id.category || 'Unknown';
            const difficulty = item._id.difficulty || 'Unknown';

            if (category !== currentCategory) {
                console.log(`\n${category}:`);
                currentCategory = category;
            }
            console.log(`  ${difficulty.padEnd(10)} : ${item.count}`);
        }

        // Sample problems
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📝 Sample Problems (first 10):');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const sampleProblems = await Problem.find().limit(10).select('title difficulty category topic');

        for (const prob of sampleProblems) {
            console.log(`${prob.title.padEnd(40)} | ${prob.difficulty.padEnd(8)} | ${prob.category.padEnd(12)} | ${prob.topic}`);
        }

        console.log('\n✅ Verification complete!\n');

        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

verifyProblems();
