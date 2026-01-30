import React, { useRef } from 'react';
import Editor from '@monaco-editor/react';

export default function CodeEditor({
    language,
    value,
    onChange,
    height = '500px',
    theme = 'vs-dark',
    readOnly = false
}) {
    const editorRef = useRef(null);

    // Language mapping for Monaco
    const MONACO_LANGUAGES = {
        'Python': 'python',
        'JavaScript': 'javascript',
        'Java': 'java',
        'C': 'c',
        'C++': 'cpp'
    };

    const handleEditorDidMount = (editor, monaco) => {
        editorRef.current = editor;

        // Custom editor options
        editor.updateOptions({
            fontSize: 14,
            fontFamily: "'Fira Code', 'Consolas', 'Courier New', monospace",
            fontLigatures: true,
            lineHeight: 21,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
            bracketPairColorization: { enabled: true },
            guides: {
                bracketPairs: true,
                indentation: true
            }
        });

        // Set custom theme colors
        monaco.editor.defineTheme('leetcode-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [],
            colors: {
                'editor.background': '#1e1e1e',
                'editor.foreground': '#d4d4d4',
                'editor.lineHighlightBackground': '#2a2a2a',
                'editorLineNumber.foreground': '#6e7681',
                'editorLineNumber.activeForeground': '#c9d1d9',
                'editor.selectionBackground': '#264f78',
                'editor.inactiveSelectionBackground': '#3a3d41'
            }
        });

        monaco.editor.setTheme('leetcode-dark');
    };

    const monacoLanguage = MONACO_LANGUAGES[language] || 'javascript';

    return (
        <div style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            height: height
        }}>
            <Editor
                height={height}
                language={monacoLanguage}
                value={value}
                onChange={onChange}
                onMount={handleEditorDidMount}
                theme={theme === 'dark' ? 'leetcode-dark' : 'vs-light'}
                options={{
                    readOnly: readOnly,
                    selectOnLineNumbers: true,
                    roundedSelection: false,
                    cursorStyle: 'line',
                    automaticLayout: true,
                    glyphMargin: false
                }}
                loading={
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: height,
                        background: '#1e1e1e',
                        color: '#d4d4d4'
                    }}>
                        <div className="spinner"></div>
                        <span style={{ marginLeft: '1rem' }}>Loading editor...</span>
                    </div>
                }
            />
        </div>
    );
}
