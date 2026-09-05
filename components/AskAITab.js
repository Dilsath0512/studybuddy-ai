/**
 * components/AskAITab.js
 * Ask Your Notes — AI Tutor with document-grounded answers and source references.
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  FileText,
  AlertCircle,
  RotateCw,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

const SUGGESTIONS = [
  'Explain the main topic',
  'What should I remember for an exam?',
  'Explain this in simple terms',
  'Create an example',
  'Summarize the most difficult concepts',
];

export default function AskAITab({ sessionData, onUpdateSession, autoFocus = false }) {
  const [messages, setMessages] = useState(() => {
    return Array.isArray(sessionData?.chatHistory) ? sessionData.chatHistory : [];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedQuestion, setLastFailedQuestion] = useState(null);

  const chatScrollContainerRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      const timer = setTimeout(() => {
        textareaRef.current?.focus({ preventScroll: true });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [autoFocus]);

  const scrollToLatest = (instant = false) => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTo({
        top: chatScrollContainerRef.current.scrollHeight,
        behavior: instant ? 'auto' : 'smooth',
      });
    }
  };

  useEffect(() => {
    // Smooth scroll inside the chat container when messages or loading state change
    const timer = setTimeout(() => {
      scrollToLatest();
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // Sync messages back to parent session and storage
  const updateChatMessages = (newMessages) => {
    setMessages(newMessages);

    try {
      const updated = { ...sessionData, chatHistory: newMessages };
      sessionStorage.setItem('studyResult', JSON.stringify(updated));

      // Also sync to localStorage history entry if matching
      const storedHistory = JSON.parse(localStorage.getItem('studybuddy-history') || '[]');
      const targetIndex = storedHistory.findIndex(
        (item) => item.id === sessionData.id || item.filename === sessionData.filename
      );
      if (targetIndex !== -1) {
        storedHistory[targetIndex].chatHistory = newMessages;
        localStorage.setItem('studybuddy-history', JSON.stringify(storedHistory));
      }

      if (typeof onUpdateSession === 'function') {
        onUpdateSession(updated);
      }
    } catch (_) {}
  };

  const handleSendMessage = async (textToSend) => {
    const question = (textToSend || input).trim();
    if (!question || isLoading) return;

    setErrorMsg('');
    setLastFailedQuestion(null);
    setInput('');

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const studentMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: question,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, studentMessage];
    updateChatMessages(nextMessages);
    setIsLoading(true);

    try {
      // Send last 6 messages as recent history for contextual follow-up
      const recentHistory = nextMessages.slice(-7, -1).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          history: recentHistory,
          documentText: sessionData?.documentText || '',
          pages: sessionData?.pages || [],
          summary: sessionData?.summary || '',
          keyPoints: sessionData?.keyPoints || [],
          filename: sessionData?.filename || '',
          fileType: sessionData?.fileType || '',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "StudyBuddy couldn't answer that right now. Please try again.");
      }

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: data.answer,
        sources: data.sources || [],
        isFoundInDocument: data.isFoundInDocument ?? true,
        timestamp: new Date().toISOString(),
      };

      updateChatMessages([...nextMessages, aiMessage]);
    } catch (err) {
      console.error('Ask AI error:', err);
      setErrorMsg(err.message || "StudyBuddy couldn't answer that right now. Please try again.");
      setLastFailedQuestion(question);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputResize = (e) => {
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
    setInput(target.value);
  };

  /**
   * Cleans raw LaTeX math and symbol formatting into human-readable Unicode symbols.
   * e.g. "Input $\rightarrow$ Process" => "Input → Process"
   */
  const cleanMathAndLatex = (raw) => {
    if (!raw) return '';

    let text = raw;

    // Formatting wrappers \text{...} -> ...
    text = text.replace(/\\(?:text|mathrm|mathbf|mathit|textbf|textit)\{([^}]+)\}/g, '$1');

    // Fractions \frac{a}{b} -> (a / b)
    text = text.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');

    // Square roots \sqrt{x} -> √(x)
    text = text.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
    text = text.replace(/\\sqrt\s+([a-zA-Z0-9]+)/g, '√$1');

    // Standard math and logic symbols
    const symbols = [
      // Arrows
      [/\\?(?:long)?rightarrow|\\to/gi, '→'],
      [/\\?(?:long)?leftarrow/gi, '←'],
      [/\\?(?:long)?leftrightarrow/gi, '↔'],
      [/\\?(?:Long)?rightarrow|\\implies/g, '⇒'],
      [/\\?(?:Long)?leftarrow|\\impliedby/g, '⇐'],
      [/\\?(?:Long)?leftrightarrow|\\iff/g, '⇔'],
      [/\\uparrow/gi, '↑'],
      [/\\downarrow/gi, '↓'],

      // Comparison & Relations
      [/\\(?:le|leq)(?![a-zA-Z])/gi, '≤'],
      [/\\(?:ge|geq)(?![a-zA-Z])/gi, '≥'],
      [/\\(?:ne|neq)(?![a-zA-Z])/gi, '≠'],
      [/\\approx(?![a-zA-Z])/gi, '≈'],
      [/\\equiv(?![a-zA-Z])/gi, '≡'],
      [/\\propto(?![a-zA-Z])/gi, '∝'],

      // Arithmetic & Operators
      [/\\times(?![a-zA-Z])/gi, '×'],
      [/\\div(?![a-zA-Z])/gi, '÷'],
      [/\\pm(?![a-zA-Z])/gi, '±'],
      [/\\mp(?![a-zA-Z])/gi, '∓'],
      [/\\cdot(?![a-zA-Z])/gi, '·'],
      [/\\circ(?![a-zA-Z])/gi, '°'],
      [/\\degree(?![a-zA-Z])/gi, '°'],
      [/\\infty(?![a-zA-Z])/gi, '∞'],

      // Greek letters
      [/\\alpha(?![a-zA-Z])/gi, 'α'],
      [/\\beta(?![a-zA-Z])/gi, 'β'],
      [/\\gamma(?![a-zA-Z])/gi, 'γ'],
      [/\\Gamma(?![a-zA-Z])/gi, 'Γ'],
      [/\\delta(?![a-zA-Z])/gi, 'δ'],
      [/\\Delta(?![a-zA-Z])/gi, 'Δ'],
      [/\\epsilon(?![a-zA-Z])/gi, 'ε'],
      [/\\theta(?![a-zA-Z])/gi, 'θ'],
      [/\\Theta(?![a-zA-Z])/gi, 'Θ'],
      [/\\lambda(?![a-zA-Z])/gi, 'λ'],
      [/\\Lambda(?![a-zA-Z])/gi, 'Λ'],
      [/\\mu(?![a-zA-Z])/gi, 'μ'],
      [/\\pi(?![a-zA-Z])/gi, 'π'],
      [/\\Pi(?![a-zA-Z])/gi, 'Π'],
      [/\\rho(?![a-zA-Z])/gi, 'ρ'],
      [/\\sigma(?![a-zA-Z])/gi, 'σ'],
      [/\\Sigma(?![a-zA-Z])/gi, 'Σ'],
      [/\\phi(?![a-zA-Z])/gi, 'φ'],
      [/\\Phi(?![a-zA-Z])/gi, 'Φ'],
      [/\\omega(?![a-zA-Z])/gi, 'ω'],
      [/\\Omega(?![a-zA-Z])/gi, 'Ω'],

      // Sets & Operators
      [/\\sum(?![a-zA-Z])/gi, '∑'],
      [/\\prod(?![a-zA-Z])/gi, '∏'],
      [/\\int(?![a-zA-Z])/gi, '∫'],
      [/\\partial(?![a-zA-Z])/gi, '∂'],
      [/\\in(?![a-zA-Z])/gi, '∈'],
      [/\\notin(?![a-zA-Z])/gi, '∉'],
      [/\\subset(?![a-zA-Z])/gi, '⊂'],
      [/\\subseteq(?![a-zA-Z])/gi, '⊆'],
    ];

    for (const [regex, replacement] of symbols) {
      text = text.replace(regex, replacement);
    }

    // Strip unescaped math delimiters $$...$$ and $...$ (preserving currency like $10 or $5.50)
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    text = text.replace(/\$([^\$\n]+?)\$/g, (match, inner) => {
      if (/^\d+(?:\.\d+)?$/.test(inner.trim())) {
        return match;
      }
      return inner;
    });

    return text;
  };

  // Helper to render markdown-like text cleanly without external packages
  const renderFormattedText = (rawText) => {
    if (!rawText) return null;

    const sanitized = cleanMathAndLatex(rawText);
    const lines = sanitized.split('\n');

    return lines.map((line, idx) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={idx} style={{ height: '8px' }} />;
      }

      // Headers (### or ##)
      if (trimmed.startsWith('### ')) {
        return (
          <h4 key={idx} style={{ fontSize: '13px', fontWeight: 700, margin: '8px 0 4px', color: 'var(--text)' }}>
            {formatInline(trimmed.replace('### ', ''))}
          </h4>
        );
      }
      if (trimmed.startsWith('## ')) {
        return (
          <h3 key={idx} style={{ fontSize: '14px', fontWeight: 700, margin: '10px 0 4px', color: 'var(--text)' }}>
            {formatInline(trimmed.replace('## ', ''))}
          </h3>
        );
      }

      // Bullet points
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const bulletText = trimmed.replace(/^[-*]\s+/, '');
        return (
          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', margin: '3px 0' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '14px', lineHeight: 1.2 }}>•</span>
            <span style={{ fontSize: '13px', lineHeight: 1.55 }}>{formatInline(bulletText)}</span>
          </div>
        );
      }

      // Numbered items (1. , 2. )
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        return (
          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', margin: '3px 0' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '12px', minWidth: '16px' }}>
              {numMatch[1]}.
            </span>
            <span style={{ fontSize: '13px', lineHeight: 1.55 }}>{formatInline(numMatch[2])}</span>
          </div>
        );
      }

      // Normal paragraph
      return (
        <p key={idx} style={{ margin: '0 0 6px', fontSize: '13px', lineHeight: 1.6 }}>
          {formatInline(line)}
        </p>
      );
    });
  };

  // Inline formatter for **bold** and `code`
  const formatInline = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} style={{ fontWeight: 700, color: 'var(--text)' }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              padding: '1px 5px',
              borderRadius: '4px',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '620px',
        maxHeight: 'calc(100vh - 230px)',
        minHeight: '480px',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* ── Tab Header (Pinned at top) ── */}
      <div
        style={{
          flexShrink: 0,
          paddingBottom: '12px',
          marginBottom: '12px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
              Ask Your Notes
            </h2>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: 'rgba(255, 107, 44, 0.1)',
                color: 'var(--accent)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              AI Tutor
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
            Ask questions about this study material and get explanations based on your document.
          </p>
        </div>

        {sessionData?.filename && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '6px',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
              fontSize: '11px',
              color: 'var(--text-subtle)',
              maxWidth: '220px',
            }}
          >
            <FileText size={12} color="var(--accent)" />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {sessionData.filename}
            </span>
          </div>
        )}
      </div>

      {/* ── Chat Messages Container (Independent Clean Scroll) ── */}
      <div
        ref={chatScrollContainerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          paddingRight: '6px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          marginBottom: '10px',
          overscrollBehavior: 'contain',
        }}
      >
        {/* Empty State with Quick Questions */}
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 12px 16px', margin: 'auto 0' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '10px',
              }}
            >
              <HelpCircle size={20} color="var(--accent)" strokeWidth={2} />
            </div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>
              How can I help you study?
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 16px' }}>
              Click a suggested question below or type your own question to clarify definitions, formulas, or concepts.
            </p>

            {/* Suggestion Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', maxWidth: '540px', margin: '0 auto' }}>
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSendMessage(suggestion)}
                  disabled={isLoading}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                    e.currentTarget.style.backgroundColor = 'var(--surface-2)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.backgroundColor = 'var(--surface)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                gap: '10px',
                width: '100%',
              }}
            >
              {!isUser && (
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '7px',
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  <Sparkles size={14} color="var(--accent)" />
                </div>
              )}

              <div
                style={{
                  maxWidth: isUser ? '82%' : '88%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isUser ? 'flex-end' : 'flex-start',
                }}
              >
                {/* Bubble */}
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    backgroundColor: isUser ? 'var(--accent)' : 'var(--surface)',
                    color: isUser ? '#FFFFFF' : 'var(--text)',
                    border: isUser ? 'none' : '1px solid var(--border)',
                    boxShadow: isUser ? '0 2px 8px rgba(255, 107, 44, 0.25)' : 'none',
                    wordBreak: 'break-word',
                  }}
                >
                  {isUser ? (
                    <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                      {msg.text}
                    </p>
                  ) : (
                    <div>{renderFormattedText(msg.text)}</div>
                  )}

                  {/* Source Citations */}
                  {!isUser && msg.sources && msg.sources.length > 0 && (
                    <div
                      style={{
                        marginTop: '10px',
                        paddingTop: '8px',
                        borderTop: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          color: 'var(--text-subtle)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {msg.sources.length === 1 && msg.sources[0].toLowerCase().includes('page') ? 'Source:' : 'Sources:'}
                      </span>
                      {msg.sources.map((src, i) => (
                        <span
                          key={i}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '1px 7px',
                            borderRadius: '5px',
                            backgroundColor: 'var(--surface-2)',
                            border: '1px solid var(--border)',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: 'var(--accent)',
                          }}
                        >
                          <FileText size={10} />
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '7px',
                backgroundColor: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <RotateCw size={13} color="var(--accent)" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
            </div>
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '14px 14px 14px 2px',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                fontSize: '12px',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>Thinking about your notes...</span>
            </div>
          </div>
        )}

        {/* Error notification & Retry */}
        {errorMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={14} color="var(--danger)" />
              <span style={{ fontSize: '12px', color: 'var(--danger)', fontWeight: 500 }}>
                {errorMsg}
              </span>
            </div>
            {lastFailedQuestion && (
              <button
                onClick={() => handleSendMessage(lastFailedQuestion)}
                style={{
                  padding: '3px 8px',
                  borderRadius: '5px',
                  border: '1px solid var(--danger)',
                  backgroundColor: 'transparent',
                  color: 'var(--danger)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Input Box & Controls (Sticky at bottom) ── */}
      <div
        style={{
          flexShrink: 0,
          position: 'sticky',
          bottom: 0,
          backgroundColor: 'var(--surface)',
          paddingTop: '10px',
          borderTop: '1px solid var(--border)',
          zIndex: 10,
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '8px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '6px 8px 6px 12px',
            transition: 'border-color 0.15s ease',
          }}
          onFocusCapture={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
          onBlurCapture={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleInputResize}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Ask something about your notes..."
            aria-label="Ask something about your notes"
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              outline: 'none',
              fontSize: '13px',
              color: 'var(--text)',
              resize: 'none',
              lineHeight: 1.4,
              maxHeight: '120px',
              padding: '6px 0',
              fontFamily: 'inherit',
            }}
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send question"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: input.trim() && !isLoading ? 'var(--accent)' : 'var(--surface-2)',
              color: input.trim() && !isLoading ? '#FFFFFF' : 'var(--text-subtle)',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background-color 0.15s ease, transform 0.15s ease',
            }}
          >
            <Send size={15} />
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', padding: '0 4px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
            Press Enter to send, Shift + Enter for new line
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
            Grounded in your notes
          </span>
        </div>
      </div>
    </div>
  );
}
