const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

const allProblems = [
    // --- DSA ---
    {
        title: "Two Sum",
        category: "DSA",
        difficulty: "Easy",
        topic: "Array",
        language: "Any",
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
        testCases: [{ input: "[2,7,11,15], 9", output: "[0,1]" }, { input: "[3,2,4], 6", output: "[1,2]" }],
        hints: ["Try using a hash map to store seen values."],
        solution: "function twoSum(nums, target) { const map = new Map(); for (let i = 0; i < nums.length; i++) { const comp = target - nums[i]; if (map.has(comp)) return [map.get(comp), i]; map.set(nums[i], i); } }",
        reward: 10
    },
    {
        title: "Valid Parentheses",
        category: "DSA",
        difficulty: "Easy",
        topic: "Stack",
        language: "Any",
        description: "Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
        testCases: [{ input: "'()'", output: "true" }, { input: "'(]'", output: "false" }],
        hints: ["Use a stack to match brackets."],
        solution: "function isValid(s) { const stack = []; const pairs = {')':'(', '}':'{', ']':'['}; for (let c of s) { if (['(','{','['].includes(c)) stack.push(c); else if (stack.pop() !== pairs[c]) return false; } return stack.length === 0; }",
        reward: 10
    },
    {
        title: "Merge Two Sorted Lists",
        category: "DSA",
        difficulty: "Easy",
        topic: "LinkedList",
        language: "Any",
        description: "Merge two sorted linked lists and return it as a sorted list.",
        testCases: [{ input: "[1,2,4], [1,3,4]", output: "[1,1,2,3,4,4]" }],
        hints: ["Recursion or iterative comparison."],
        reward: 15
    },
    {
        title: "Maximum Subarray (Kadane's)",
        category: "DSA",
        difficulty: "Medium",
        topic: "Dynamic Programming",
        language: "Any",
        description: "Find the contiguous subarray with the largest sum.",
        testCases: [{ input: "[-2,1,-3,4,-1,2,1,-5,4]", output: "6" }],
        reward: 25
    },
    {
        title: "3Sum",
        category: "DSA",
        difficulty: "Medium",
        topic: "Array",
        language: "Any",
        description: "Find all unique triplets in the array which gives the sum of zero.",
        testCases: [{ input: "[-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" }],
        reward: 30
    },

    // --- Python ---
    {
        title: "Python: List Comprehension",
        category: "Python",
        difficulty: "Easy",
        topic: "Basics",
        language: "Python",
        description: "Generate a list of squares for numbers from 1 to n using list comprehension.",
        testCases: [{ input: "5", output: "[1, 4, 9, 16, 25]" }],
        reward: 5
    },
    {
        title: "Python: Dictionary Merging",
        category: "Python",
        difficulty: "Easy",
        topic: "Data Structures",
        language: "Python",
        description: "Merge two dictionaries d1 and d2. In case of duplicate keys, d2 should overwrite d1.",
        testCases: [{ input: "{'a': 1}, {'b': 2}", output: "{'a': 1, 'b': 2}" }],
        reward: 8
    },

    // --- Java ---
    {
        title: "Java: Reverse a String",
        category: "Java",
        difficulty: "Easy",
        topic: "Strings",
        language: "Java",
        description: "Reverse a string without using built-in reverse functions.",
        testCases: [{ input: "'hello'", output: "'olleh'" }],
        reward: 5
    },
    {
        title: "Java: Check for Palindrome",
        category: "Java",
        difficulty: "Easy",
        topic: "Math",
        language: "Java",
        description: "Check if a given number is a palindrome.",
        testCases: [{ input: "121", output: "true" }, { input: "123", output: "false" }],
        reward: 8
    },

    // --- JavaScript ---
    {
        title: "JS: Array Map and Filter",
        category: "JavaScript",
        difficulty: "Easy",
        topic: "Arrays",
        language: "JavaScript",
        description: "Multiply each element by 2 and filter out results less than 10.",
        testCases: [{ input: "[1, 5, 8]", output: "[10, 16]" }],
        reward: 10
    },

    // --- C Focus ---
    {
        title: "C: Manual String Length",
        category: "C",
        difficulty: "Easy",
        topic: "Strings",
        language: "C",
        description: "Implement strlen() without using any library functions.",
        testCases: [{ input: "'code'", output: "4" }],
        reward: 5
    },

    // --- HTML Focus ---
    {
        title: "HTML: Simple Heading",
        category: "HTML",
        difficulty: "Easy",
        topic: "Basics",
        language: "HTML",
        description: "Create an h1 tag with the text 'Welcome'.",
        testCases: [{ input: "", output: "<h1>Welcome</h1>" }],
        reward: 5
    }
];

// Add more to hit 50
for (let i = 1; i <= 40; i++) {
    const cats = ["DSA", "C", "Python", "Java", "JavaScript", "HTML"];
    const cat = cats[i % cats.length];
    const diffs = ["Easy", "Medium", "Hard"];
    const diff = diffs[i % diffs.length];

    allProblems.push({
        title: `Expanded Challenge #${i}`,
        category: cat,
        difficulty: diff,
        topic: "General",
        language: cat === "DSA" ? "Any" : cat,
        description: `Expand your knowledge in ${cat} with this ${diff} challenge. (Generated #${i})`,
        testCases: [{ input: "test", output: "test" }],
        reward: diff === 'Easy' ? 10 : diff === 'Medium' ? 25 : 50
    });
}

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");
        await Problem.deleteMany({});
        console.log("Cleared existing problems");
        await Problem.insertMany(allProblems);
        console.log(`Successfully seeded ${allProblems.length} problems!`);
        mongoose.connection.close();
    } catch (err) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
}

seed();
