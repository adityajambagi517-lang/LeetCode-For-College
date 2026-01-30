// Simple test script to verify code execution API
const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

// Create a test auth token (you'll need to replace with real token)
const testCodeExecution = async () => {
    try {
        console.log('🧪 Testing Code Execution API...\n');

        // First, get the list of problems to find a valid problem ID
        console.log('1. Fetching problems...');
        let problemsResponse;
        try {
            // Try with a dummy token
            problemsResponse = await axios.get(`${API_URL}/problems`, {
                headers: {
                    'Authorization': 'Bearer dummy-token-for-testing'
                }
            });
        } catch (error) {
            console.log('   ⚠️ Could not fetch problems (auth required)');
            console.log('   Using a known problem ID instead...\n');
        }

        // Use a test problem ID (you may need to adjust this)
        const testProblemId = '678e72ef784e27f4feda6494'; // Replace with actual MongoDB ObjectId

        console.log('2. Testing Python code execution...');

        const pythonCode = `
nums = [2, 7, 11, 15]
target = 9
seen = {}
for i, num in enumerate(nums):
    if target - num in seen:
        print([seen[target - num], i])
        break
    seen[num] = i
`;

        try {
            const response = await axios.post(
                `${API_URL}/problems/${testProblemId}/execute`,
                {
                    code: pythonCode,
                    language: 'Python'
                },
                {
                    headers: {
                        'Authorization': 'Bearer dummy-token-for-testing'
                    }
                }
            );

            console.log('✅ Code execution successful!\n');
            console.log('Response:', JSON.stringify(response.data, null, 2));

            if (response.data.success) {
                const { summary, results } = response.data;
                console.log(`\n📊 Summary: ${summary.passed}/${summary.total} tests passed`);

                results.forEach((result, i) => {
                    const icon = result.passed ? '✅' : '❌';
                    console.log(`${icon} Test ${i + 1}: ${result.passed ? 'PASSED' : 'FAILED'}`);
                    if (!result.passed) {
                        console.log(`   Expected: ${result.expectedOutput}`);
                        console.log(`   Got: ${result.actualOutput}`);
                        if (result.error) console.log(`   Error: ${result.error}`);
                    }
                });
            }
        } catch (error) {
            console.error('❌ Test failed:', error.response?.data || error.message);
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
};

testCodeExecution();
