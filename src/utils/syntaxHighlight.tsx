import React from 'react';
import type { CodeLanguage } from '../types/docs';

export type HighlightLanguage = CodeLanguage | 'json';

interface Token {
  type:
    | 'plain'
    | 'comment'
    | 'string'
    | 'number'
    | 'keyword'
    | 'property'
    | 'punctuation'
    | 'operator'
    | 'method';
  value: string;
}

const TOKEN_STYLE: Record<Token['type'], React.CSSProperties> = {
  plain: { color: 'var(--syn-text)' },
  comment: { color: 'var(--syn-comment)', fontStyle: 'italic' },
  string: { color: 'var(--syn-string)' },
  number: { color: 'var(--syn-number)' },
  keyword: { color: 'var(--syn-keyword)', fontWeight: 500 },
  property: { color: 'var(--syn-property)' },
  punctuation: { color: 'var(--syn-punctuation)' },
  operator: { color: 'var(--syn-operator)' },
  method: { color: 'var(--syn-method)', fontWeight: 600 },
};

const JS_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'await',
  'async',
  'function',
  'return',
  'import',
  'from',
  'export',
  'true',
  'false',
  'null',
  'new',
  'if',
  'else',
]);

const PY_KEYWORDS = new Set([
  'import',
  'from',
  'def',
  'return',
  'True',
  'False',
  'None',
  'if',
  'else',
  'for',
  'in',
  'as',
  'print',
]);

function tokenizeLine(line: string, lang: HighlightLanguage): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const pushPlain = (char: string) => {
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === 'plain') {
      prev.value += char;
    } else {
      tokens.push({ type: 'plain', value: char });
    }
  };

  while (i < line.length) {
    const ch = line[i];

    // Comments
    if (
      ((lang === 'curl' || lang === 'python') && ch === '#') ||
      (lang === 'javascript' && line.slice(i, i + 2) === '//')
    ) {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // Strings ("..." or '...' or `...`)
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      const rawStr = line.slice(i, j);
      // In JSON, check if string is followed by ':' -> property key
      if (lang === 'json') {
        let k = j;
        while (k < line.length && line[k] === ' ') k++;
        if (line[k] === ':') {
          tokens.push({ type: 'property', value: rawStr });
        } else {
          tokens.push({ type: 'string', value: rawStr });
        }
      } else {
        tokens.push({ type: 'string', value: rawStr });
      }
      i = j;
      continue;
    }

    // cURL flags like -X, -H, -d, --header
    if (lang === 'curl' && ch === '-' && (i === 0 || line[i - 1] === ' ')) {
      const match = line.slice(i).match(/^--?[A-Za-z0-9-]+/);
      if (match) {
        tokens.push({ type: 'keyword', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^\d+(\.\d+)?/);
      if (match) {
        tokens.push({ type: 'number', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Identifiers / keywords / HTTP verbs
    if (/[A-Za-z_]/.test(ch)) {
      const match = line.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (match) {
        const word = match[0];
        if (lang === 'json' && (word === 'true' || word === 'false' || word === 'null')) {
          tokens.push({ type: 'keyword', value: word });
        } else if (lang === 'javascript' && JS_KEYWORDS.has(word)) {
          tokens.push({ type: 'keyword', value: word });
        } else if (lang === 'python' && PY_KEYWORDS.has(word)) {
          tokens.push({ type: 'keyword', value: word });
        } else if (lang === 'curl' && (word === 'curl' || /^(GET|POST|PUT|DELETE)$/.test(word))) {
          tokens.push({ type: 'method', value: word });
        } else if (
          (lang === 'javascript' || lang === 'python') &&
          line[i + word.length] === '('
        ) {
          tokens.push({ type: 'method', value: word });
        } else {
          tokens.push({ type: 'plain', value: word });
        }
        i += word.length;
        continue;
      }
    }

    // Punctuation & operators
    if ('{}[]():,'.includes(ch)) {
      tokens.push({ type: 'punctuation', value: ch });
      i += 1;
      continue;
    }

    if ('=<>!&|+\\'.includes(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    pushPlain(ch);
    i += 1;
  }

  return tokens;
}

export function HighlightedCode({
  code,
  language,
  showLineNumbers = false,
}: {
  code: string;
  language: HighlightLanguage;
  showLineNumbers?: boolean;
}) {
  const lines = code.split('\n');

  return (
    <pre
      className="font-mono text-[12.5px] leading-[1.65] overflow-x-auto thin-scrollbar p-4 m-0"
      style={{ backgroundColor: 'var(--syn-bg)', color: 'var(--syn-text)' }}
    >
      <code>
        {lines.map((line, idx) => {
          const tokens = tokenizeLine(line, language);
          return (
            <div key={idx} className="table-row">
              {showLineNumbers && (
                <span
                  className="table-cell select-none pr-4 text-right text-[11px] opacity-45"
                  style={{ color: 'var(--syn-comment)' }}
                >
                  {idx + 1}
                </span>
              )}
              <span className="table-cell whitespace-pre">
                {tokens.length === 0
                  ? '\u200B'
                  : tokens.map((tok, tIdx) => (
                      <span key={tIdx} style={TOKEN_STYLE[tok.type]}>
                        {tok.value}
                      </span>
                    ))}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
