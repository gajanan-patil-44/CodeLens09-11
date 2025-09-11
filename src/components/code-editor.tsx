'use client';

import Editor, { type OnChange, type OnMount } from '@monaco-editor/react';
import { useTheme } from 'next-themes';
import { Skeleton } from './ui/skeleton';

interface CodeEditorProps {
  value: string;
  onChange?: OnChange;
  language?: string;
  readOnly?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language = 'javascript',
  readOnly = false,
}) => {
  const { resolvedTheme } = useTheme();

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme('codelens-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#020817',
      },
    });

    monaco.editor.defineTheme('codelens-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#FFFFFF',
      },
    });
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={onChange}
      onMount={handleEditorDidMount}
      theme={resolvedTheme === 'dark' ? 'codelens-dark' : 'codelens-light'}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: "'Source Code Pro', monospace",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'on',
      }}
      loading={<Skeleton className="h-full w-full" />}
    />
  );
};

export default CodeEditor;
