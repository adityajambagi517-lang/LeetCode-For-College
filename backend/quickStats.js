const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

async function quickStats() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const total = await Problem.countDocuments();
        const easy = await Problem.countDocuments({ difficulty: 'Easy' });
        const medium = await Problem.countDocuments({ difficulty: 'Medium' });
        const hard = await Problem.countDocuments({ difficulty: 'Hard' });

        const dsa = await Problem.countDocuments({ category: 'DSA' });
        const python = await Problem.countDocuments({ category: 'Python' });
        const java = await Problem.countDocuments({ category: 'Java' });
        const cpp = await Problem.countDocuments({ category: 'C++' });
        const js = await Problem.countDocuments({ category: 'JavaScript' });
        const sql = await Problem.countDocuments({ category: 'SQL' });
        const html = await Problem.countDocuments({ category: 'HTML' });
        const css = await Problem.countDocuments({ category: 'CSS' });

        console.log(`\nTOTAL PROBLEMS: ${total}`);
        console.log(`\nBy Difficulty:`);
        console.log(`  Easy: ${easy}`);
        console.log(`  Medium: ${medium}`);
        console.log(`  Hard: ${hard}`);
        console.log(`\nBy Category:`);
        console.log(`  DSA: ${dsa}`);
        console.log(`  Python: ${python}`);
        console.log(`  Java: ${java}`);
        console.log(`  C++: ${cpp}`);
        console.log(`  JavaScript: ${js}`);
        console.log(`  SQL: ${sql}`);
        console.log(`  HTML: ${html}`);
        console.log(`  CSS: ${css}`);

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

quickStats();
