const mongoose = require('mongoose');
require('dotenv').config();
const Problem = require('./models/Problem');

const realProblems = [
    {
        title: "Two Sum",
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nYou can return the answer in any order.",
        category: "DSA",
        difficulty: "Easy",
        language: "Any",
        topic: "Array",
        tags: ["array", "hash-table"],
        solution: `// Javascript Solution
function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
        hints: [
            "A really brute force way would be to search for all possible pairs of numbers but that would be slow.",
            "Can you use a Hash Map to store numbers you've already seen?"
        ],
        testCases: [
            { input: "nums = [2,7,11,15], target = 9", output: "[0,1]" },
            { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
            { input: "nums = [3,3], target = 6", output: "[0,1]" }
        ]
    },
    {
        title: "Valid Parentheses",
        description: "Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.",
        category: "DSA",
        difficulty: "Easy",
        language: "Any",
        topic: "Stack",
        tags: ["string", "stack"],
        solution: `function isValid(s) {
    const stack = [];
    const map = {
        '(': ')',
        '{': '}',
        '[': ']'
    };
    
    for (let char of s) {
        if (map[char]) {
            stack.push(char);
        } else {
            if (stack.length === 0) return false;
            const last = stack.pop();
            if (map[last] !== char) return false;
        }
    }
    
    return stack.length === 0;
}`,
        hints: [
            "Use a stack to keep track of opening brackets.",
            "When you see a closing bracket, check if it matches the last opening bracket."
        ],
        testCases: [
            { input: "s = \"()\"", output: "true" },
            { input: "s = \"()[]{}\"", output: "true" },
            { input: "s = \"(]\"", output: "false" }
        ]
    },
    {
        title: "Best Time to Buy and Sell Stock",
        description: "You are given an array `prices` where `prices[i]` is the price of a given stock on the `ith` day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.",
        category: "DSA",
        difficulty: "Easy",
        language: "Any",
        topic: "Array",
        tags: ["array", "dynamic-programming"],
        solution: `function maxProfit(prices) {
    let minPrice = Infinity;
    let maxProfit = 0;
    
    for (let price of prices) {
        if (price < minPrice) {
            minPrice = price;
        } else if (price - minPrice > maxProfit) {
            maxProfit = price - minPrice;
        }
    }
    
    return maxProfit;
}`,
        hints: [
            "You need to find the smallest price and the largest price after that.",
            "Keep track of the minimum price seen so far."
        ],
        testCases: [
            { input: "prices = [7,1,5,3,6,4]", output: "5" },
            { input: "prices = [7,6,4,3,1]", output: "0" }
        ]
    },
    {
        title: "Reverse Linked List",
        description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
        category: "DSA",
        difficulty: "Easy",
        language: "Any",
        topic: "LinkedList",
        tags: ["linked-list", "recursion"],
        solution: `/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
function reverseList(head) {
    let prev = null;
    let curr = head;
    
    while(curr !== null) {
        const nextTemp = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nextTemp;
    }
    
    return prev;
}`,
        hints: [
            "Iterate through the list and change the next pointer of each node to point to the previous node."
        ],
        testCases: [
            { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
            { input: "head = [1,2]", output: "[2,1]" }
        ]
    },
    {
        title: "Climbing Stairs",
        description: "You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
        category: "DSA",
        difficulty: "Easy",
        language: "Any",
        topic: "Dynamic Programming",
        tags: ["dp", "math"],
        solution: `function climbStairs(n) {
    if (n <= 2) return n;
    let a = 1, b = 2;
    for (let i = 3; i <= n; i++) {
        const temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}`,
        hints: [
            "This is similar to the Fibonacci sequence.",
            "To reach step n, you could have come from step n-1 or n-2."
        ],
        testCases: [
            { input: "n = 2", output: "2" },
            { input: "n = 3", output: "3" }
        ]
    },
    {
        title: "Introduction to Python: Hello World",
        description: "Write a function that returns the string \"Hello, World!\". This is your first step into Python programming.",
        category: "Python",
        difficulty: "Easy",
        language: "Python",
        topic: "Basics",
        tags: ["python", "basics"],
        solution: `def hello_world():
    return "Hello, World!"`,
        hints: [
            "Just return the specific string."
        ],
        testCases: [
            { input: "()", output: "\"Hello, World!\"" }
        ]
    },
    {
        title: "Python Lists: Filter Even Numbers",
        description: "Write a Python function `filter_even(nums)` that takes a list of integers and returns a new list containing only the even numbers.",
        category: "Python",
        difficulty: "Easy",
        language: "Python",
        topic: "Lists",
        tags: ["python", "lists"],
        solution: `def filter_even(nums):
    return [x for x in nums if x % 2 == 0]`,
        hints: [
            "You can use a list comprehension.",
            "The modulo operator % is useful here."
        ],
        testCases: [
            { input: "nums = [1, 2, 3, 4, 5, 6]", output: "[2, 4, 6]" },
            { input: "nums = [1, 3, 5]", output: "[]" }
        ]
    },
    {
        title: "Java: Class & Object",
        description: "Create a simple class `Person` with a constructor taking `name` and `age`, and a method `toString()` that returns \"Name: [name], Age: [age]\".",
        category: "Java",
        difficulty: "Easy",
        language: "Java",
        topic: "OOP",
        tags: ["java", "oop"],
        solution: `class Person {
    private String name;
    private int age;
    
    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }
    
    public String toString() {
        return "Name: " + name + ", Age: " + age;
    }
}`,
        hints: [
            "Use 'this' keyword to assign instance variables."
        ],
        testCases: [
            { input: "new Person(\"Alice\", 25).toString()", output: "\"Name: Alice, Age: 25\"" }
        ]
    },
    {
        title: "HTML: Simple Button",
        description: "Create a button element with the text 'Click Me' and the class 'btn-primary'.",
        category: "HTML",
        difficulty: "Easy",
        language: "HTML",
        topic: "Elements",
        tags: ["html", "elements"],
        solution: `<button class="btn-primary">Click Me</button>`,
        hints: [
            "Use the <button> tag."
        ],
        testCases: [
            { input: "", output: "Button with class btn-primary" }
        ]
    },
    {
        title: "Product of Array Except Self",
        description: "Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.\n\nThe product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer.\n\nYou must write an algorithm that runs in O(n) time and without using the division operation.",
        category: "DSA",
        difficulty: "Medium",
        language: "Any",
        topic: "Array",
        tags: ["array", "math"],
        solution: `function productExceptSelf(nums) {
    const n = nums.length;
    const ans = new Array(n).fill(1);
    
    let left = 1;
    for (let i = 0; i < n; i++) {
        ans[i] = left;
        left *= nums[i];
    }
    
    let right = 1;
    for (let i = n - 1; i >= 0; i--) {
        ans[i] *= right;
        right *= nums[i];
    }
    
    return ans;
}`,
        hints: [
            "Think about calculating prefix products and suffix products.",
            "Can you do it in two passes?"
        ],
        testCases: [
            { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
            { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" }
        ]
    }
];

async function seedRealProblems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing problems? Optional. Let's keep them and just add these if they don't exist.
        // Actually, for a clean "best API" feel, let's remove the dummy ones if they look like "DSA Problem X".

        const deleteRes = await Problem.deleteMany({ title: { $regex: /DSA Problem \d+/ } });
        await Problem.deleteMany({ title: { $regex: /Python Problem \d+/ } });
        await Problem.deleteMany({ title: { $regex: /C Problem \d+/ } });
        await Problem.deleteMany({ title: { $regex: /Java Problem \d+/ } });
        await Problem.deleteMany({ title: { $regex: /JavaScript Problem \d+/ } });
        await Problem.deleteMany({ title: { $regex: /HTML Problem \d+/ } });

        console.log(`🧹 Cleared ${deleteRes.deletedCount} dummy problems (and others)`);

        for (const prob of realProblems) {
            // Check if exists
            const exists = await Problem.findOne({ title: prob.title });
            if (!exists) {
                await Problem.create(prob);
                console.log(`➕ Added: ${prob.title}`);
            } else {
                console.log(`⏭️  Skipped: ${prob.title} (already exists)`);
            }
        }

        console.log('✨ Database seeded with real content!');

        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error seeding:', error);
        process.exit(1);
    }
}

seedRealProblems();
