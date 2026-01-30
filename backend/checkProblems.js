const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

async function checkProblems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const total = await Problem.countDocuments();
        console.log(`\n✅ Total problems: ${total}\n`);

        const stats = await Problem.aggregate([
            {
                $group: {
                    _id: { category: '$category', difficulty: '$difficulty' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.category': 1, '_id.difficulty': 1 } }
        ]);

        console.log('📊 Breakdown by Category and Difficulty:');
        console.log('═'.repeat(50));

        const categories = {};
        stats.forEach(stat => {
            if (!categories[stat._id.category]) {
                categories[stat._id.category] = {};
            }
            categories[stat._id.category][stat._id.difficulty] = stat.count;
        });

        Object.keys(categories).sort().forEach(cat => {
            console.log(`\n${cat}:`);
            console.log(`  Easy:   ${categories[cat].Easy || 0}`);
            console.log(`  Medium: ${categories[cat].Medium || 0}`);
            console.log(`  Hard:   ${categories[cat].Hard || 0}`);
            console.log(`  Total:  ${(categories[cat].Easy || 0) + (categories[cat].Medium || 0) + (categories[cat].Hard || 0)}`);
        });

        console.log('\n' + '═'.repeat(50));
        console.log(`✅ All ${total} problems loaded successfully!`);

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkProblems();
