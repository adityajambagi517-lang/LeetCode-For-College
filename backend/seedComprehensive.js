const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');
const { generateVariations } = require('./generateProblems');

async function seedComprehensiveProblems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // DELETE ALL EXISTING PROBLEMS
        console.log('\n🗑️  Deleting all existing problems...');
        const deleteResult = await Problem.deleteMany({});
        console.log(`❌ Deleted ${deleteResult.deletedCount} existing problems`);

        // Generate all problems using the generator
        console.log('\n📝 Generating comprehensive problem set...');
        const allProblems = generateVariations();
        console.log(`✨ Generated ${allProblems.length} problems`);

        // Convert to proper format and add to database
        console.log('\n💾 Inserting problems into database...');
        let insertedCount = 0;
        let categoryStats = {};

        for (const prob of allProblems) {
            try {
                // Determine category based on topic/tags
                let category = "DSA"; // default
                if (prob.topic === "Python" || prob.tags.includes("python")) category = "Python";
                else if (prob.topic === "Java" || prob.tags.includes("java")) category = "Java";
                else if (prob.tags.includes("cpp") || prob.tags.includes("c++")) category = "C++";
                else if (prob.tags.includes("javascript")) category = "JavaScript";
                else if (prob.tags.includes("html")) category = "HTML";
                else if (prob.tags.includes("css")) category = "CSS";
                else if (prob.tags.includes("sql")) category = "SQL";

                const problemData = {
                    title: prob.title,
                    description: prob.description || `Solve the problem: ${prob.title}`,
                    category: category,
                    difficulty: prob.difficulty,
                    language: prob.tags.includes("python") ? "Python" :
                        prob.tags.includes("java") ? "Java" :
                            prob.tags.includes("cpp") ? "C++" :
                                prob.tags.includes("javascript") ? "JavaScript" :
                                    prob.tags.includes("sql") ? "SQL" :
                                        prob.tags.includes("html") || prob.tags.includes("css") ? "HTML" : "Any",
                    topic: prob.topic || "General",
                    tags: prob.tags || [],
                    solution: prob.solution || `// Solution for ${prob.title}\n// To be implemented`,
                    hints: prob.hints || ["Think about the problem step by step", "Consider edge cases"],
                    testCases: prob.testCases || [
                        { input: "sample input", output: "sample output" }
                    ],
                    points: prob.difficulty === "Easy" ? 10 : prob.difficulty === "Medium" ? 20 : 30,
                    reward: prob.difficulty === "Easy" ? 6 : prob.difficulty === "Medium" ? 8 : 12
                };

                await Problem.create(problemData);
                insertedCount++;

                // Track category stats
                if (!categoryStats[category]) {
                    categoryStats[category] = { Easy: 0, Medium: 0, Hard: 0 };
                }
                categoryStats[category][prob.difficulty]++;

                if (insertedCount % 50 === 0) {
                    console.log(`   ✓ Inserted ${insertedCount} problems...`);
                }
            } catch (error) {
                if (error.code === 11000) {
                    console.log(`   ⏭️  Skipped duplicate: ${prob.title}`);
                } else {
                    console.error(`   ❌ Error with ${prob.title}:`, error.message);
                }
            }
        }

        console.log(`\n✅ Successfully inserted ${insertedCount} problems!`);

        // Display statistics
        console.log('\n📊 Category Statistics:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        for (const [category, stats] of Object.entries(categoryStats)) {
            const total = stats.Easy + stats.Medium + stats.Hard;
            console.log(`${category.padEnd(15)} | Total: ${total.toString().padStart(3)} | Easy: ${stats.Easy.toString().padStart(3)} | Medium: ${stats.Medium.toString().padStart(3)} | Hard: ${stats.Hard.toString().padStart(3)}`);
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const totalCount = await Problem.countDocuments();
        console.log(`\n🎉 Total problems in database: ${totalCount}`);

        await mongoose.connection.close();
        console.log('\n✅ Database connection closed');

    } catch (error) {
        console.error('\n❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run the seeder
seedComprehensiveProblems();
