const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const ProblemProgress = require('../models/ProblemProgress');
const User = require('../models/User');
const axios = require('axios');

// Language mapping for Piston API
const LANGUAGE_MAP = {
    'Python': 'python',
    'JavaScript': 'javascript',
    'Java': 'java',
    'C': 'c',
    'C++': 'cpp',
    'Any': 'python' // Default to Python for 'Any' language
};

// Piston API endpoint
const PISTON_API = 'https://emkc.org/api/v2/piston/execute';

/**
 * Run code against SAMPLE test cases only (for testing)
 * POST /:problemId/run
 */
exports.runCode = async (req, res) => {
    try {
        const { problemId } = req.params;
        const { code, language } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'Code and language are required'
            });
        }

        // Fetch the problem with test cases
        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).json({
                success: false,
                message: 'Problem not found'
            });
        }

        // Get only SAMPLE test cases (not hidden)
        const sampleTestCases = problem.testCases.filter(tc => !tc.isHidden);

        if (sampleTestCases.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No sample test cases available for this problem'
            });
        }

        // Execute code against sample test cases
        const results = await executeTestCases(code, language, sampleTestCases);

        // Calculate statistics
        const passedCount = results.filter(r => r.passed).length;
        const totalCount = results.length;

        res.json({
            success: true,
            mode: 'run',
            results: results,
            summary: {
                total: totalCount,
                passed: passedCount,
                failed: totalCount - passedCount,
                allPassed: passedCount === totalCount
            }
        });

    } catch (error) {
        console.error('Run code error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to run code',
            error: error.message
        });
    }
};

/**
 * Submit code against ALL test cases (sample + hidden)
 * POST /:problemId/submit
 */
exports.submitCode = async (req, res) => {
    try {
        const { problemId } = req.params;
        const { code, language } = req.body;
        const userId = req.userId; // From auth middleware

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'Code and language are required'
            });
        }

        // Fetch the problem with ALL test cases
        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).json({
                success: false,
                message: 'Problem not found'
            });
        }

        if (!problem.testCases || problem.testCases.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No test cases available for this problem'
            });
        }

        const startTime = Date.now();

        // Execute code against ALL test cases (sample + hidden)
        const results = await executeTestCases(code, language, problem.testCases);

        const executionTime = Date.now() - startTime;

        // Calculate statistics
        const passedCount = results.filter(r => r.passed).length;
        const totalCount = results.length;
        const allPassed = passedCount === totalCount;

        // Determine status
        let status = 'Wrong Answer';
        if (allPassed) {
            status = 'Accepted';
        } else if (results.some(r => r.type === 'compile_error')) {
            status = 'Compilation Error';
        } else if (results.some(r => r.type === 'runtime_error')) {
            status = 'Runtime Error';
        } else if (results.some(r => r.type === 'time_limit_exceeded')) {
            status = 'Time Limit Exceeded';
        }

        // Fetch user info
        const user = await User.findById(userId);

        // Create submission record
        const submission = new Submission({
            user: userId,
            userEmail: user.email,
            problem: problemId,
            problemTitle: problem.title,
            language: language,
            code: code,
            status: status,
            executionTime: executionTime,
            testCasesPassed: passedCount,
            totalTestCases: totalCount,
            rewardEarned: allPassed ? problem.reward || 0 : 0
        });

        await submission.save();

        // If all tests passed, award rewards and update solve count
        if (allPassed) {
            if (user) {
                // Check if user has already solved this problem to avoid duplicate rewards
                const alreadySolved = user.solvedProblems && user.solvedProblems.find(
                    p => p.problemId && p.problemId.toString() === problemId
                );

                if (!alreadySolved) {
                    // Update wallet balance
                    user.walletBalance = (user.walletBalance || 0) + (problem.reward || 0);

                    // Add to solved problems
                    user.solvedProblems.push({
                        problemId: problemId,
                        earnedReward: problem.reward || 0,
                        solvedAt: new Date()
                    });

                    await user.save();

                    // Update problem solve count only for unique solves
                    problem.solveCount = (problem.solveCount || 0) + 1;
                    await problem.save();
                }
            }
        }

        res.json({
            success: true,
            mode: 'submit',
            status: status,
            accepted: allPassed,
            submissionId: submission._id,
            results: results,
            summary: {
                total: totalCount,
                passed: passedCount,
                failed: totalCount - passedCount,
                allPassed: allPassed,
                executionTime: executionTime,
                status: status,
                reward: allPassed ? problem.reward : 0
            }
        });

    } catch (error) {
        console.error('Submit code error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit code',
            error: error.message
        });
    }
};

/**
 * Helper function to execute code against test cases
 */
async function executeTestCases(code, language, testCases) {
    const pistonLanguage = LANGUAGE_MAP[language] || language.toLowerCase();
    const results = [];

    for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];

        try {
            // Call Piston API
            const response = await axios.post(PISTON_API, {
                language: pistonLanguage,
                version: '*',
                files: [
                    {
                        name: getFileName(language),
                        content: code
                    }
                ],
                stdin: testCase.input || '',
                compile_timeout: 10000,
                run_timeout: 3000,
                compile_memory_limit: -1,
                run_memory_limit: -1
            });

            const { run, compile } = response.data;

            // Check for compilation errors
            if (compile && compile.code !== 0) {
                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: testCase.output,
                    actualOutput: '',
                    passed: false,
                    error: compile.stderr || compile.output || 'Compilation error',
                    type: 'compile_error',
                    isHidden: testCase.isHidden || false
                });
                continue;
            }

            // Check for runtime errors
            if (run.code !== 0) {
                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: testCase.output,
                    actualOutput: run.stdout || '',
                    passed: false,
                    error: run.stderr || 'Runtime error',
                    type: 'runtime_error',
                    isHidden: testCase.isHidden || false
                });
                continue;
            }

            // Compare output
            const actualOutput = (run.stdout || '').trim();
            const expectedOutput = (testCase.output || '').trim();
            const passed = compareOutputs(actualOutput, expectedOutput);

            results.push({
                testCase: i + 1,
                input: testCase.input,
                expectedOutput: expectedOutput,
                actualOutput: actualOutput,
                passed: passed,
                error: null,
                type: 'success',
                isHidden: testCase.isHidden || false
            });

        } catch (error) {
            console.error(`Error executing test case ${i + 1}:`, error.message);
            results.push({
                testCase: i + 1,
                input: testCase.input,
                expectedOutput: testCase.output,
                actualOutput: '',
                passed: false,
                error: `Execution error: ${error.message}`,
                type: 'execution_error',
                isHidden: testCase.isHidden || false
            });
        }
    }

    return results;
}
exports.executeCode = async (req, res) => {
    try {
        const { problemId } = req.params;
        const { code, language } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'Code and language are required'
            });
        }

        // Fetch the problem with test cases
        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).json({
                success: false,
                message: 'Problem not found'
            });
        }

        if (!problem.testCases || problem.testCases.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No test cases available for this problem'
            });
        }

        // Map language to Piston format
        const pistonLanguage = LANGUAGE_MAP[language] || language.toLowerCase();

        // Execute code for each test case
        const results = [];

        for (let i = 0; i < problem.testCases.length; i++) {
            const testCase = problem.testCases[i];

            try {
                // Prepare code with input injection for simpler problems
                const codeWithInput = injectInput(code, testCase.input, language);

                // Call Piston API
                const response = await axios.post(PISTON_API, {
                    language: pistonLanguage,
                    version: '*', // Use latest version
                    files: [
                        {
                            name: getFileName(language),
                            content: codeWithInput
                        }
                    ],
                    stdin: testCase.input || '',
                    compile_timeout: 10000,
                    run_timeout: 3000,
                    compile_memory_limit: -1,
                    run_memory_limit: -1
                });

                const { run, compile } = response.data;

                // Check for compilation errors
                if (compile && compile.code !== 0) {
                    results.push({
                        testCase: i + 1,
                        input: testCase.input,
                        expectedOutput: testCase.output,
                        actualOutput: '',
                        passed: false,
                        error: compile.stderr || compile.output || 'Compilation error',
                        type: 'compile_error'
                    });
                    continue;
                }

                // Check for runtime errors
                if (run.code !== 0) {
                    results.push({
                        testCase: i + 1,
                        input: testCase.input,
                        expectedOutput: testCase.output,
                        actualOutput: run.stdout || '',
                        passed: false,
                        error: run.stderr || 'Runtime error',
                        type: 'runtime_error'
                    });
                    continue;
                }

                // Compare output
                const actualOutput = (run.stdout || '').trim();
                const expectedOutput = (testCase.output || '').trim();
                const passed = compareOutputs(actualOutput, expectedOutput);

                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: expectedOutput,
                    actualOutput: actualOutput,
                    passed: passed,
                    error: null,
                    type: 'success'
                });

            } catch (error) {
                console.error(`Error executing test case ${i + 1}:`, error.message);
                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: testCase.output,
                    actualOutput: '',
                    passed: false,
                    error: `Execution error: ${error.message}`,
                    type: 'execution_error'
                });
            }
        }

        // Calculate statistics
        const passedCount = results.filter(r => r.passed).length;
        const totalCount = results.length;
        const allPassed = passedCount === totalCount;

        res.json({
            success: true,
            results: results,
            summary: {
                total: totalCount,
                passed: passedCount,
                failed: totalCount - passedCount,
                allPassed: allPassed
            }
        });

    } catch (error) {
        console.error('Execute code error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to execute code',
            error: error.message
        });
    }
};

/**
 * Helper function to inject input into code for testing
 */
function injectInput(code, input, language) {
    // For simple testing, we'll just return the code as-is
    // and rely on stdin for input
    return code;
}

/**
 * Helper function to get appropriate file name based on language
 */
function getFileName(language) {
    const fileNames = {
        'Python': 'main.py',
        'JavaScript': 'main.js',
        'Java': 'Main.java',
        'C': 'main.c',
        'C++': 'main.cpp'
    };
    return fileNames[language] || 'main.txt';
}

/**
 * Helper function to compare outputs (handles different formats)
 */
function compareOutputs(actual, expected) {
    // Normalize whitespace and compare
    const normalizedActual = actual.replace(/\s+/g, ' ').trim();
    const normalizedExpected = expected.replace(/\s+/g, ' ').trim();

    // Try exact match first
    if (normalizedActual === normalizedExpected) {
        return true;
    }

    // Try comparing as arrays (for array outputs like [1,2,3])
    try {
        const actualParsed = JSON.parse(normalizedActual);
        const expectedParsed = JSON.parse(normalizedExpected);
        return JSON.stringify(actualParsed) === JSON.stringify(expectedParsed);
    } catch (e) {
        // Not JSON, continue with other comparisons
    }

    // Try line-by-line comparison
    const actualLines = actual.split('\n').map(l => l.trim()).filter(l => l);
    const expectedLines = expected.split('\n').map(l => l.trim()).filter(l => l);

    if (actualLines.length !== expectedLines.length) {
        return false;
    }

    return actualLines.every((line, i) => line === expectedLines[i]);
}

/**
 * Update problem progress (timer and code)
 * POST /:problemId/progress
 */
exports.updateProgress = async (req, res) => {
    try {
        const { problemId } = req.params;
        const { elapsedTime, code, language } = req.body;
        const userId = req.userId;

        if (elapsedTime === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Elapsed time is required'
            });
        }

        // Find or create progress record
        let progress = await ProblemProgress.findOne({
            student: userId,
            problem: problemId
        });

        if (progress) {
            // Update existing progress
            progress.elapsedTime = Math.max(progress.elapsedTime, elapsedTime);
            progress.lastUpdated = new Date();
            if (code) progress.code = code;
            if (language) progress.language = language;
        } else {
            // Create new progress record
            progress = new ProblemProgress({
                student: userId,
                problem: problemId,
                elapsedTime,
                code: code || '',
                language: language || 'Python',
                lastUpdated: new Date()
            });
        }

        await progress.save();

        res.json({
            success: true,
            progress: {
                elapsedTime: progress.elapsedTime,
                lastUpdated: progress.lastUpdated
            }
        });

    } catch (error) {
        console.error('Update progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update progress',
            error: error.message
        });
    }
};

/**
 * Get problem progress (timer and code)
 * GET /:problemId/progress
 */
exports.getProgress = async (req, res) => {
    try {
        const { problemId } = req.params;
        const userId = req.userId;

        const progress = await ProblemProgress.findOne({
            student: userId,
            problem: problemId
        });

        if (!progress) {
            return res.json({
                success: true,
                progress: {
                    elapsedTime: 0,
                    code: '',
                    language: 'Python',
                    lastUpdated: null
                }
            });
        }

        res.json({
            success: true,
            progress: {
                elapsedTime: progress.elapsedTime,
                code: progress.code,
                language: progress.language,
                lastUpdated: progress.lastUpdated
            }
        });

    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get progress',
            error: error.message
        });
    }
};

