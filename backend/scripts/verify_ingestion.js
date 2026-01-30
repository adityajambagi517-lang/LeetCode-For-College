
const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });
const Problem = require('../models/Problem');

async function verify() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const total = await Problem.countDocuments();
        console.log(`Total Problems: ${total}`);

        const byDifficulty = await Problem.aggregate([
            { $group: { _id: "$difficulty", count: { $sum: 1 } } }
        ]);
        console.log('By Difficulty:', byDifficulty);

        const byCategory = await Problem.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } }
        ]);
        console.log('By Category:', byCategory);

        // Show one example title
        const sample = await Problem.findOne({ category: 'DSA' }).sort({ _id: -1 });
        if (sample) {
            console.log(`Latest Sample: ${sample.title}`);
        }

        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
}

verify();
