const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const Problem = require('./models/Problem');

    const byCategory = await Problem.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    console.log('\n📊 Problems by category:');
    byCategory.forEach(c => console.log(`   ${c._id}: ${c.count} problems`));

    const dsa = await Problem.findOne({ category: 'DSA' });
    console.log('\n✅ Sample DSA problem:', dsa ? dsa.title : 'None');

    console.log('\n🔍 All categories in DB:');
    const categories = await Problem.distinct('category');
    console.log('   ', categories.join(', '));

    process.exit(0);
});
