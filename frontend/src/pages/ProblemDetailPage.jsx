import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import CodeEditor from '../components/CodeEditor';
import TestCasePanel from '../components/TestCasePanel';
import ChatInterface from '../components/ChatInterface';

export default function ProblemDetailPage() {
    const navigate = useNavigate();
    const { problemId } = useParams();

    // Problem data
    const [problem, setProblem] = useState(null);
    const [loading, setLoading] = useState(true);

    // Editor state
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('Python');

    // Execution state
    const [running, setRunning] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [results, setResults] = useState(null);
    const [activeTestTab, setActiveTestTab] = useState(0);

    // UI state
    const [activeBottomTab, setActiveBottomTab] = useState('testcases'); // testcases, results, console
    const [consoleOutput, setConsoleOutput] = useState('');
    const [fontSize, setFontSize] = useState(14);
    const [showSettings, setShowSettings] = useState(false);

    // Timer
    const [timer, setTimer] = useState(0);
    const [timerInterval, setTimerInterval] = useState(null);
    const [lastSyncTime, setLastSyncTime] = useState(Date.now());

    // Chat
    const [showChat, setShowChat] = useState(false);
    const [chatRoomId, setChatRoomId] = useState(null);
    const [initializingChat, setInitializingChat] = useState(false);

    useEffect(() => {
        fetchProblem();
        loadTimer();

        // Start timer
        const interval = setInterval(() => {
            setTimer(prev => {
                const newTime = prev + 1;
                // Save to localStorage every second
                localStorage.setItem(`timer_${problemId}`, newTime.toString());
                localStorage.setItem(`timer_${problemId}_lastUpdate`, Date.now().toString());
                return newTime;
            });
        }, 1000);
        setTimerInterval(interval);

        // Sync to backend every 30 seconds
        const syncInterval = setInterval(() => {
            syncTimerToBackend();
        }, 30000);

        // Save timer on page unload
        const handleBeforeUnload = () => {
            syncTimerToBackend();
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            if (interval) clearInterval(interval);
            if (syncInterval) clearInterval(syncInterval);
            window.removeEventListener('beforeunload', handleBeforeUnload);
            syncTimerToBackend();
        };
    }, [problemId]);

    // Auto-save code to localStorage whenever it changes
    useEffect(() => {
        if (code && problemId && language) {
            const saveKey = `code_${problemId}_${language}`;
            localStorage.setItem(saveKey, code);
        }
    }, [code, problemId, language]);

    // Update code when language changes
    useEffect(() => {
        if (problem && problem.codeTemplates) {
            // Try to load saved code from localStorage first
            const saveKey = `code_${problemId}_${language}`;
            const savedCode = localStorage.getItem(saveKey);

            if (savedCode) {
                // Load saved code
                setCode(savedCode);
            } else {
                // Load template if no saved code
                const template = problem.codeTemplates[language] || `// Write your ${language} code here\n\n`;
                setCode(template);
            }
        }
    }, [language, problem, problemId]);

    const loadTimer = async () => {
        try {
            // Load from localStorage first (instant)
            const localTime = parseInt(localStorage.getItem(`timer_${problemId}`)) || 0;

            // Load from backend (for cross-device sync)
            const response = await api.get(`/problems/${problemId}/progress`);
            const backendTime = response.data?.progress?.elapsedTime || 0;

            // Use the maximum time (in case user worked on different devices)
            const maxTime = Math.max(localTime, backendTime);
            setTimer(maxTime);

            console.log('Loaded timer:', { localTime, backendTime, using: maxTime });
        } catch (error) {
            console.error('Error loading timer:', error);
            // Fallback to localStorage only
            const localTime = parseInt(localStorage.getItem(`timer_${problemId}`)) || 0;
            setTimer(localTime);
        }
    };

    const syncTimerToBackend = async () => {
        try {
            await api.post(`/problems/${problemId}/progress`, {
                elapsedTime: timer,
                code: code,
                language: language
            });
            console.log('Synced timer to backend:', timer);
        } catch (error) {
            console.error('Error syncing timer:', error);
        }
    };

    const fetchProblem = async () => {
        try {
            const response = await api.get(`/problems/${problemId}`);
            const prob = response.data.problem;
            setProblem(prob);

            // Set initial code template
            const initialLang = prob.language !== 'Any' ? prob.language : 'Python';
            setLanguage(initialLang);

            // Try to load saved code from localStorage
            const saveKey = `code_${problemId}_${initialLang}`;
            const savedCode = localStorage.getItem(saveKey);

            if (savedCode) {
                // Restore previously saved code
                setCode(savedCode);
            } else {
                // Load template if no saved code
                const template = prob.codeTemplates?.[initialLang] || `// Write your ${initialLang} code here\n\n`;
                setCode(template);
            }
        } catch (error) {
            console.error('Error fetching problem:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRunCode = async () => {
        setRunning(true);
        setConsoleOutput('🔄 Running code against sample test cases...\n');
        setActiveBottomTab('console');
        setResults(null);

        try {
            const response = await api.post(`/problems/${problemId}/run`, {
                code: code,
                language: language
            });

            if (response.data.success) {
                setResults(response.data);
                setActiveBottomTab('results');
                const { summary } = response.data;
                setConsoleOutput(
                    `✅ Run completed!\n` +
                    `Passed: ${summary.passed}/${summary.total} test cases\n` +
                    `Status: ${summary.allPassed ? 'All Passed ✓' : 'Some Failed ✗'}`
                );
            } else {
                setConsoleOutput(`❌ Error: ${response.data.message}`);
            }
        } catch (error) {
            console.error('Error running code:', error);
            setConsoleOutput(`❌ Error: ${error.response?.data?.message || error.message}`);
        } finally {
            setRunning(false);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setConsoleOutput('📤 Submitting code against all test cases...\n');
        setActiveBottomTab('console');
        setResults(null);

        // Stop timer
        if (timerInterval) clearInterval(timerInterval);

        try {
            const response = await api.post(`/problems/${problemId}/submit`, {
                code: code,
                language: language
            });

            if (response.data.success) {
                setResults(response.data);
                setActiveBottomTab('results');
                const { summary, status, accepted } = response.data;

                if (accepted) {
                    setConsoleOutput(
                        `🎉 ACCEPTED!\n\n` +
                        `Status: ${status}\n` +
                        `Test Cases: ${summary.passed}/${summary.total} passed\n` +
                        `Execution Time: ${summary.executionTime}ms\n` +
                        `Reward: ₹${summary.reward}\n\n` +
                        `Congratulations! Your solution has been accepted.`
                    );

                    // Refresh user data in localStorage
                    try {
                        const userRes = await api.get('/auth/me');
                        localStorage.setItem('user', JSON.stringify(userRes.data.user));
                    } catch (e) {
                        console.error('Failed to refresh user data:', e);
                    }
                } else {
                    setConsoleOutput(
                        `❌ ${status}\n\n` +
                        `Test Cases: ${summary.passed}/${summary.total} passed\n` +
                        `Execution Time: ${summary.executionTime}ms\n\n` +
                        `Please review the failed test cases and try again.`
                    );
                }
            } else {
                setConsoleOutput(`❌ Error: ${response.data.message}`);
            }
        } catch (error) {
            console.error('Error submitting code:', error);
            setConsoleOutput(`❌ Error: ${error.response?.data?.message || error.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const resetCode = () => {
        if (confirm('Are you sure you want to reset your code to the template? Your current code will be deleted.')) {
            const saveKey = `code_${problemId}_${language}`;
            localStorage.removeItem(saveKey);

            const template = problem.codeTemplates?.[language] || `// Write your ${language} code here\n\n`;
            setCode(template);
        }
    };

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
        if (mins > 0) return `${mins}m ${secs}s`;
        return `${secs}s`;
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'Easy': return 'var(--success)';
            case 'Medium': return '#ffa116';
            case 'Hard': return 'var(--danger)';
            default: return 'var(--text-secondary)';
        }
    };

    const handleHelpClick = async () => {
        try {
            setInitializingChat(true);
            const response = await api.post('/chat/create', {
                problemId: problemId,
                initialMessage: `I need help with this problem: ${problem.title}\n\nCurrent language: ${language}`
            });

            if (response.data.chatRoom) {
                setChatRoomId(response.data.chatRoom._id);
                setShowChat(true);
            }
        } catch (error) {
            console.error('Error starting chat:', error);
            alert(error.response?.data?.error || 'Failed to start chat session. Please try again.');
        } finally {
            setInitializingChat(false);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!problem) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <h2>Problem not found</h2>
                    <button onClick={() => navigate('/student/problems')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        ← Back to Problems
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
            {/* Top Navbar */}
            <nav style={{
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border)',
                padding: '0.75rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 10
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate('/student/problems')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                        ← Problems
                    </button>
                    <h1 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>
                        {problem.title}
                    </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{
                        color: getDifficultyColor(problem.difficulty),
                        fontWeight: '600',
                        fontSize: '0.875rem'
                    }}>
                        {problem.difficulty}
                    </span>
                    <span style={{ color: 'var(--success)', fontWeight: '600', fontSize: '0.875rem' }}>
                        ₹{problem.reward || 10}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        ⏱️ {formatTime(timer)}
                    </span>
                </div>
            </nav>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* Left Panel - Problem Description */}
                <div style={{
                    width: '40%',
                    borderRight: '1px solid var(--border)',
                    overflowY: 'auto',
                    background: 'var(--bg-secondary)'
                }}>
                    <div style={{ padding: '1.5rem' }}>
                        {/* Description */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                                Description
                            </h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.9rem' }}>
                                {problem.description}
                            </p>
                        </div>

                        {/* Examples */}
                        {problem.examples && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                                    Examples
                                </h3>
                                <pre style={{
                                    background: 'var(--bg-tertiary)',
                                    padding: '1rem',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '0.85rem',
                                    color: 'var(--text-secondary)',
                                    whiteSpace: 'pre-wrap',
                                    lineHeight: '1.5'
                                }}>
                                    {problem.examples}
                                </pre>
                            </div>
                        )}

                        {/* Constraints */}
                        {problem.constraints && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                                    Constraints
                                </h3>
                                <pre style={{
                                    background: 'var(--bg-tertiary)',
                                    padding: '1rem',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '0.85rem',
                                    color: 'var(--text-secondary)',
                                    whiteSpace: 'pre-wrap',
                                    lineHeight: '1.5'
                                }}>
                                    {problem.constraints}
                                </pre>
                            </div>
                        )}

                        {/* Hints */}
                        {problem.hints && problem.hints.length > 0 && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                                    💡 Hints
                                </h3>
                                {problem.hints.map((hint, i) => (
                                    <details key={i} style={{
                                        marginBottom: '0.5rem',
                                        background: 'var(--bg-tertiary)',
                                        padding: '0.75rem',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer'
                                    }}>
                                        <summary style={{ fontWeight: '600', color: 'var(--primary-light)', fontSize: '0.85rem' }}>
                                            Hint {i + 1}
                                        </summary>
                                        <p style={{
                                            marginTop: '0.5rem',
                                            color: 'var(--text-secondary)',
                                            fontSize: '0.85rem',
                                            lineHeight: '1.5'
                                        }}>
                                            {hint}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        )}

                        {/* Tags */}
                        {problem.tags && problem.tags.length > 0 && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                                    Tags
                                </h3>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    {problem.tags.map((tag, i) => (
                                        <span key={i} style={{
                                            background: 'var(--bg-tertiary)',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            color: 'var(--primary-light)'
                                        }}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel - Code Editor & Results */}
                <div style={{ width: '60%', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
                    {/* Editor Header */}
                    <div style={{
                        padding: '0.75rem 1.5rem',
                        borderBottom: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-secondary)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Code</span>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                style={{
                                    padding: '0.5rem 0.75rem',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'var(--bg-tertiary)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.875rem',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="Python">Python</option>
                                <option value="JavaScript">JavaScript</option>
                                <option value="Java">Java</option>
                                <option value="C">C</option>
                                <option value="C++">C++</option>
                            </select>
                            <span style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                            }}>
                                💾 Auto-saved
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={resetCode}
                                className="btn btn-secondary"
                                style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
                                title="Reset code to template"
                            >
                                🔄 Reset
                            </button>
                            <div style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setShowSettings(!showSettings)}
                                    className="btn btn-secondary"
                                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
                                >
                                    ⚙️ Settings
                                </button>
                                {showSettings && (
                                    <div style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: '100%',
                                        marginTop: '0.5rem',
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border)',
                                        borderRadius: 'var(--radius-md)',
                                        padding: '1rem',
                                        minWidth: '200px',
                                        zIndex: 100
                                    }}>
                                        <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600' }}>
                                            Font Size
                                        </div>
                                        <input
                                            type="range"
                                            min="12"
                                            max="20"
                                            value={fontSize}
                                            onChange={(e) => setFontSize(parseInt(e.target.value))}
                                            style={{ width: '100%' }}
                                        />
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                            {fontSize}px
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Monaco Editor */}
                    <div style={{ flex: 1, minHeight: 0 }}>
                        <CodeEditor
                            language={language}
                            value={code}
                            onChange={(value) => setCode(value || '')}
                            height="100%"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div style={{
                        padding: '0.75rem 1.5rem',
                        borderTop: '1px solid var(--border)',
                        borderBottom: '1px solid var(--border)',
                        display: 'flex',
                        gap: '0.75rem',
                        background: 'var(--bg-secondary)'
                    }}>
                        <button
                            onClick={handleRunCode}
                            disabled={running || submitting}
                            className="btn btn-secondary"
                            style={{ flex: 1 }}
                        >
                            {running ? '⏳ Running...' : '▶️ Run Code'}
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={running || submitting}
                            className="btn btn-success"
                            style={{ flex: 1 }}
                        >
                            {submitting ? '⏳ Submitting...' : '✓ Submit'}
                        </button>
                        <button
                            onClick={handleHelpClick}
                            disabled={initializingChat}
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            {initializingChat ? '⏳ Loading...' : '❓ Help'}
                        </button>
                    </div>

                    {/* Bottom Panel - Tabs */}
                    <div style={{ height: '300px', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
                        {/* Tab Headers */}
                        <div style={{
                            display: 'flex',
                            borderBottom: '1px solid var(--border)'
                        }}>
                            {['testcases', 'results', 'console'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveBottomTab(tab)}
                                    style={{
                                        padding: '0.75rem 1.5rem',
                                        border: 'none',
                                        background: activeBottomTab === tab ? 'var(--bg-primary)' : 'transparent',
                                        color: activeBottomTab === tab ? 'var(--text-primary)' : 'var(--text-secondary)',
                                        borderBottom: activeBottomTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                                        cursor: 'pointer',
                                        fontWeight: activeBottomTab === tab ? '600' : '400',
                                        fontSize: '0.875rem',
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {tab === 'testcases' ? '📋 Test Cases' : tab === 'results' ? '📊 Results' : '💬 Console'}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
                            {activeBottomTab === 'testcases' && (
                                <TestCasePanel
                                    testCases={problem.testCases}
                                    results={results}
                                    activeTab={activeTestTab}
                                    setActiveTab={setActiveTestTab}
                                />
                            )}

                            {activeBottomTab === 'results' && (
                                <div>
                                    {results ? (
                                        <div>
                                            <div style={{
                                                padding: '1rem',
                                                background: results.summary.allPassed ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                borderRadius: 'var(--radius-md)',
                                                marginBottom: '1rem',
                                                border: `1px solid ${results.summary.allPassed ? 'var(--success)' : 'var(--danger)'}`
                                            }}>
                                                <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                                    {results.summary.allPassed ? '✅ All Tests Passed!' : '❌ Some Tests Failed'}
                                                </div>
                                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                    {results.summary.passed}/{results.summary.total} test cases passed
                                                </div>
                                                {results.summary.executionTime && (
                                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                                        Execution time: {results.summary.executionTime}ms
                                                    </div>
                                                )}
                                            </div>

                                            {/* Individual test results */}
                                            {results.results.map((result, i) => (
                                                <details key={i} style={{
                                                    marginBottom: '0.5rem',
                                                    background: 'var(--bg-tertiary)',
                                                    borderRadius: 'var(--radius-md)',
                                                    border: `1px solid ${result.passed ? 'var(--success)' : 'var(--danger)'}`
                                                }}>
                                                    <summary style={{
                                                        padding: '0.75rem 1rem',
                                                        cursor: 'pointer',
                                                        fontWeight: '600',
                                                        color: result.passed ? 'var(--success)' : 'var(--danger)',
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        {result.passed ? '✅' : '❌'} Test Case {result.testCase}
                                                        {result.isHidden && <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>(hidden)</span>}
                                                    </summary>
                                                    {!result.isHidden && (
                                                        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', fontSize: '0.85rem' }}>
                                                            <div style={{ marginBottom: '0.5rem' }}>
                                                                <strong>Input:</strong> <code>{result.input || '(empty)'}</code>
                                                            </div>
                                                            <div style={{ marginBottom: '0.5rem' }}>
                                                                <strong>Expected:</strong> <code style={{ color: 'var(--success)' }}>{result.expectedOutput}</code>
                                                            </div>
                                                            <div style={{ marginBottom: '0.5rem' }}>
                                                                <strong>Your Output:</strong> <code style={{ color: result.passed ? 'var(--success)' : 'var(--danger)' }}>{result.actualOutput}</code>
                                                            </div>
                                                            {result.error && (
                                                                <div style={{
                                                                    marginTop: '0.75rem',
                                                                    padding: '0.75rem',
                                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                                    borderRadius: 'var(--radius-sm)',
                                                                    borderLeft: '3px solid var(--danger)'
                                                                }}>
                                                                    <strong style={{ color: 'var(--danger)' }}>Error:</strong>
                                                                    <pre style={{ marginTop: '0.5rem', fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                                                                        {result.error}
                                                                    </pre>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </details>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                            Run or submit your code to see results
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeBottomTab === 'console' && (
                                <pre style={{
                                    background: 'var(--bg-tertiary)',
                                    padding: '1rem',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '0.875rem',
                                    color: 'var(--text-secondary)',
                                    whiteSpace: 'pre-wrap',
                                    fontFamily: 'monospace',
                                    minHeight: '100px'
                                }}>
                                    {consoleOutput || 'Console output will appear here...'}
                                </pre>
                            )}
                        </div>
                    </div>
                </div>
            </div>


            {/* Chat Interface */}
            {showChat && chatRoomId && (
                <ChatInterface
                    chatRoomId={chatRoomId}
                    onClose={() => setShowChat(false)}
                />
            )}
        </div>
    );
}


