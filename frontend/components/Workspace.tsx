'use client';

import React, { useState } from 'react';

interface WorkspaceProps {
  question: string;
  setQuestion: (q: string) => void;
  generatedSql: string | null;
  loading: boolean;
  onGenerate: () => void;
  isFallback?: boolean;
}

export default function Workspace({
  question,
  setQuestion,
  generatedSql,
  loading,
  onGenerate,
  isFallback,
}: WorkspaceProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!generatedSql) return;
    navigator.clipboard.writeText(generatedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !loading) {
      onGenerate();
    }
  };

  const highlightSql = (sql: string) => {
    if (!sql) return null;
    
    // Regex splits by: spaces, standard SQL keywords, strings in quotes, digits, or other words
    const parts = sql.split(
      /(\s+|\bSELECT\b|\bFROM\b|\bJOIN\b|\bON\b|\bWHERE\b|\bAND\b|\bOR\b|\bGROUP\s+BY\b|\bORDER\s+BY\b|\bLIMIT\b|\bHAVING\b|\bAS\b|\bLEFT\b|\bRIGHT\b|\bINNER\b|\bOUTER\b|\bCOUNT\b|\bSUM\b|\bAVG\b|\bMAX\b|\bMIN\b|'[^']*'|\b\d+\b)/gi
    );

    return parts.map((part, i) => {
      const upperPart = part.toUpperCase();
      if (
        [
          'SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'AND', 'OR', 
          'GROUP BY', 'ORDER BY', 'LIMIT', 'HAVING', 'AS', 
          'LEFT', 'RIGHT', 'INNER', 'OUTER'
        ].includes(upperPart) || 
        /^GROUP\s+BY$/i.test(part) || /^ORDER\s+BY$/i.test(part)
      ) {
        return (
          <span key={i} className="text-[#ff7b72] font-semibold">
            {part}
          </span>
        );
      }
      if (['COUNT', 'SUM', 'AVG', 'MAX', 'MIN'].includes(upperPart)) {
        return (
          <span key={i} className="text-[#d2a8ff] font-semibold">
            {part}
          </span>
        );
      }
      if (part.startsWith("'") && part.endsWith("'")) {
        return (
          <span key={i} className="text-[#a5d6ff]">
            {part}
          </span>
        );
      }
      if (/^\d+$/.test(part)) {
        return (
          <span key={i} className="text-[#79c0ff]">
            {part}
          </span>
        );
      }
      return <span key={i} className="text-zinc-200">{part}</span>;
    });
  };

  return (
    <main className="flex flex-1 flex-col bg-[#080b11] p-8">
      {/* Ask a Question Section */}
      <div className="mb-8">
        <label className="mb-3.5 block text-xxs font-semibold tracking-wider text-zinc-500 uppercase select-none">
          Ask a Question
        </label>
        
        <div className="flex w-full items-center gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="e.g. list students enrolled in Database Systems with their grades"
              className="h-12 w-full rounded-md border border-zinc-800/80 bg-[#121822] px-4 py-3 text-sm font-medium text-zinc-200 placeholder-zinc-500 outline-none transition-all duration-200 hover:border-zinc-700 focus:border-[#e2ad42] focus:ring-1 focus:ring-[#e2ad42] disabled:opacity-50"
            />
          </div>

          <button
            onClick={onGenerate}
            disabled={loading || !question.trim()}
            className="flex h-12 items-center justify-center rounded-md bg-[#ebb456] px-6 text-sm font-bold text-black shadow-lg shadow-[#ebb456]/5 transition-all duration-200 hover:bg-[#d8a143] active:scale-[0.98] disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-40 select-none shrink-0"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin text-black"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Generating...
              </span>
            ) : (
              'Generate SQL'
            )}
          </button>
        </div>
      </div>

      {/* Generated SQL Section */}
      <div className="flex flex-1 flex-col">
        <div className="mb-3.5 flex items-center justify-between">
          <label className="text-xxs font-semibold tracking-wider text-zinc-500 uppercase select-none">
            Generated SQL
          </label>
          {isFallback && generatedSql && (
            <span className="rounded bg-zinc-800/60 px-2 py-0.5 text-[10px] font-medium text-zinc-400 select-none border border-zinc-700/30">
              Offline Mock Mode
            </span>
          )}
        </div>

        <div className="relative flex flex-1 flex-col rounded-md border border-zinc-800/80 bg-[#121822] p-6 shadow-sm overflow-hidden">
          {generatedSql ? (
            <>
              {/* Copy SQL Button */}
              <button
                onClick={handleCopy}
                className="absolute right-4 top-4 flex items-center gap-1.5 rounded-md border border-zinc-800 bg-[#161f30] px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-all active:scale-[0.97]"
              >
                {copied ? (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2.5"
                      stroke="currentColor"
                      className="h-3.5 w-3.5 text-green-500"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    <span className="text-green-500">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      stroke="currentColor"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.244c0-1.11.808-2.06 1.907-2.185a48.507 48.507 0 0 1 1.927-.184"
                      />
                    </svg>
                    <span>Copy</span>
                  </>
                )}
              </button>

              {/* SQL Display */}
              <div className="flex-1 overflow-auto pr-16 select-text">
                <pre className="font-mono text-sm leading-6 whitespace-pre-wrap">
                  <code>{highlightSql(generatedSql)}</code>
                </pre>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-center">
              <span className="italic text-zinc-500 font-medium select-none">
                Nothing generated yet &mdash; ask a question above.
              </span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
