const mongoose = require('mongoose');
require('dotenv').config();

async function testDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    const Problem = require('./models/Problem');

    const count = await Problem.countDocuments();
    console.log('Total problems:', count);

    if (count > 0) {
        const sample = await Problem.findOne();
        console.log('\nSample problem:');
        console.log(JSON.stringify(sample, null, 2));
    }

    process.exit(0);
}

testDB();
