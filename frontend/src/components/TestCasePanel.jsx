import React, { useState } from 'react';

export default function TestCasePanel({ testCases, results, activeTab, setActiveTab }) {
    const [customInput, setCustomInput] = useState('');
    const [customOutput, setCustomOutput] = useState('');

    // Filter for sample (visible) test cases
    const sampleTestCases = testCases?.filter(tc => !tc.isHidden) || [];

    const tabs = [
        ...sampleTestCases.map((_, i) => `Case ${i + 1}`),
        'Custom'
    ];

    const getResultForCase = (index) => {
        if (!results || !results.results) return null;
        return results.results[index];
    };

    return (
        <div style={{
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            overflow: 'hidden'
        }}>
            {/* Tab Headers */}
            <div style={{
                display: 'flex',
                borderBottom: '1px solid var(--border)',
                background: 'var(--bg-tertiary)',
                overflowX: 'auto'
            }}>
                {tabs.map((tab, i) => (
                    <button
                        key={i}
                        onClick={() => setActiveTab(i)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            border: 'none',
                            background: activeTab === i ? 'var(--bg-secondary)' : 'transparent',
                            color: activeTab === i ? 'var(--text-primary)' : 'var(--text-secondary)',
                            borderBottom: activeTab === i ? '2px solid var(--primary)' : '2px solid transparent',
                            cursor: 'pointer',
                            fontWeight: activeTab === i ? '600' : '400',
                            fontSize: '0.875rem',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s'
                        }}
                    >
                        {tab}
                        {i < sampleTestCases.length && results && (
                            <span style={{ marginLeft: '0.5rem' }}>
                                {getResultForCase(i)?.passed ? '✅' : getResultForCase(i) ? '❌' : ''}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div style={{ padding: '1rem' }}>
                {activeTab < sampleTestCases.length ? (
                    // Sample test case view
                    <div>
                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                marginBottom: '0.5rem',
                                textTransform: 'uppercase',
                                fontWeight: '600'
                            }}>
                                Input
                            </div>
                            <pre style={{
                                background: 'var(--bg-tertiary)',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.875rem',
                                color: 'var(--text-primary)',
                                margin: 0,
                                whiteSpace: 'pre-wrap',
                                fontFamily: 'monospace'
                            }}>
                                {sampleTestCases[activeTab]?.input || '(empty)'}
                            </pre>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                marginBottom: '0.5rem',
                                textTransform: 'uppercase',
                                fontWeight: '600'
                            }}>
                                Expected Output
                            </div>
                            <pre style={{
                                background: 'var(--bg-tertiary)',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.875rem',
                                color: 'var(--success)',
                                margin: 0,
                                whiteSpace: 'pre-wrap',
                                fontFamily: 'monospace'
                            }}>
                                {sampleTestCases[activeTab]?.output || '(empty)'}
                            </pre>
                        </div>

                        {/* Show actual output if test was run */}
                        {getResultForCase(activeTab) && (
                            <div>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--text-muted)',
                                    marginBottom: '0.5rem',
                                    textTransform: 'uppercase',
                                    fontWeight: '600'
                                }}>
                                    Your Output
                                </div>
                                <pre style={{
                                    background: 'var(--bg-tertiary)',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius-sm)',
                                    fontSize: '0.875rem',
                                    color: getResultForCase(activeTab).passed ? 'var(--success)' : 'var(--danger)',
                                    margin: 0,
                                    whiteSpace: 'pre-wrap',
                                    fontFamily: 'monospace',
                                    border: `1px solid ${getResultForCase(activeTab).passed ? 'var(--success)' : 'var(--danger)'}`
                                }}>
                                    {getResultForCase(activeTab).actualOutput || '(empty)'}
                                </pre>

                                {getResultForCase(activeTab).error && (
                                    <div style={{
                                        marginTop: '1rem',
                                        padding: '0.75rem',
                                        background: 'rgba(239, 68, 68, 0.1)',
                                        borderLeft: '3px solid var(--danger)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}>
                                        <div style={{
                                            fontSize: '0.75rem',
                                            color: 'var(--danger)',
                                            marginBottom: '0.5rem',
                                            fontWeight: '600'
                                        }}>
                                            ERROR
                                        </div>
                                        <pre style={{
                                            fontSize: '0.8rem',
                                            color: 'var(--text-secondary)',
                                            margin: 0,
                                            whiteSpace: 'pre-wrap',
                                            fontFamily: 'monospace'
                                        }}>
                                            {getResultForCase(activeTab).error}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    // Custom test case
                    <div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{
                                display: 'block',
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                marginBottom: '0.5rem',
                                textTransform: 'uppercase',
                                fontWeight: '600'
                            }}>
                                Input
                            </label>
                            <textarea
                                value={customInput}
                                onChange={(e) => setCustomInput(e.target.value)}
                                placeholder="Enter your custom input..."
                                style={{
                                    width: '100%',
                                    minHeight: '100px',
                                    background: 'var(--bg-tertiary)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    padding: '0.75rem',
                                    fontSize: '0.875rem',
                                    color: 'var(--text-primary)',
                                    fontFamily: 'monospace',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{
                                display: 'block',
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)',
                                marginBottom: '0.5rem',
                                textTransform: 'uppercase',
                                fontWeight: '600'
                            }}>
                                Expected Output (Optional)
                            </label>
                            <textarea
                                value={customOutput}
                                onChange={(e) => setCustomOutput(e.target.value)}
                                placeholder="Enter expected output (optional)..."
                                style={{
                                    width: '100%',
                                    minHeight: '80px',
                                    background: 'var(--bg-tertiary)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    padding: '0.75rem',
                                    fontSize: '0.875rem',
                                    color: 'var(--text-primary)',
                                    fontFamily: 'monospace',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <div style={{
                            marginTop: '1rem',
                            padding: '0.75rem',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)'
                        }}>
                            💡 Tip: Add your own test cases to debug your solution
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
