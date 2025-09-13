
'use client';

import Editor, { type OnChange, type OnMount } from '@monaco-editor/react';
import { Skeleton } from './ui/skeleton';

interface CodeEditorProps {
  value: string;
  onChange?: OnChange;
  language?: string;
  readOnly?: boolean;
  theme?: string;
  formatOnLoad?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language = 'javascript',
  readOnly = false,
  theme,
  formatOnLoad = false,
}) => {
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme('codelens-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [], // Inherit rules from vs-dark
      colors: {
        'editor.background': '#020817', // Match app dark background
      },
    });

    monaco.editor.defineTheme('codelens-light', {
      base: 'vs',
      inherit: true,
      rules: [], // Inherit rules from vs
      colors: {
        'editor.background': '#FFFFFF', // Match app light background
      },
    });

    if (formatOnLoad) {
      setTimeout(() => {
        editor.getAction('editor.action.formatDocument')?.run();
      }, 100);
    }
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={onChange}
      onMount={handleEditorDidMount}
      theme={theme === 'dark' ? 'codelens-dark' : 'codelens-light'}
      options={{
        readOnly,
        minimap: { enabled: true },
        fontSize: 14,
        fontFamily: "'Source Code Pro', monospace",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'off',
      }}
      loading={<Skeleton className="h-full w-full" />}
    />
  );
};

export default CodeEditor;
