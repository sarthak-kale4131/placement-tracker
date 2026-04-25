import { useState } from 'react';
import useJimmie from './useJimmie';

export default function JimmieAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [textInput, setTextInput] = useState('');
  const {
    isListening, transcript, isProcessing, isSpeaking,
    conversation, error, toggleListening, processQuery, clearConversation
  } = useJimmie();

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim()) {
      processQuery(textInput.trim());
      setTextInput('');
    }
  };

  return (
    <>
      {/* Floating Jimmie Button */}
      <button
        className={`jimmie-btn ${isListening ? 'listening' : ''}`}
        onClick={() => { if (!isOpen) setIsOpen(true); else toggleListening(); }}
        title={isListening ? 'Listening...' : 'Talk to Jimmie'}
      >
        {isListening ? '🎙️' : isSpeaking ? '🔊' : isProcessing ? '⏳' : '🤖'}
      </button>

      {/* Jimmie Panel */}
      {isOpen && (
        <div className="jimmie-panel animate-fade-in">
          {/* Header */}
          <div style={{
            padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: 'var(--gradient-primary)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: '18px'
              }}>🤖</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px' }}>Jimmie</div>
                <div style={{
                  fontSize: '11px',
                  color: isListening ? '#f5576c' : isSpeaking ? '#43e97b' : 'rgba(255,255,255,0.4)'
                }}>
                  {isListening ? '● Listening...' : isSpeaking ? '● Speaking...' : isProcessing ? '● Thinking...' : '● Ready'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={clearConversation} style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer', fontSize: '14px', padding: '4px'
              }} title="Clear">🗑️</button>
              <button onClick={() => setIsOpen(false)} style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer', fontSize: '16px', padding: '4px'
              }}>✕</button>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '12px',
            maxHeight: '300px', minHeight: '200px'
          }}>
            {conversation.length === 0 && (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎤</div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                  Hi! I'm <span className="gradient-text">Jimmie</span>
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                  Ask me about companies, packages, eligibility, recommendations, or rankings.
                  Click the mic button or type below!
                </div>
                <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' }}>
                  {['Which companies are hiring?', 'Am I eligible for Google?', 'Show top students', 'Recommend companies'].map(q => (
                    <button key={q} onClick={() => processQuery(q)} style={{
                      background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                      color: 'rgba(255,255,255,0.6)', padding: '6px 10px', borderRadius: '8px',
                      fontSize: '11px', cursor: 'pointer', transition: 'all 0.2s'
                    }}>{q}</button>
                  ))}
                </div>
              </div>
            )}

            {conversation.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '85%', padding: '10px 14px', borderRadius: '14px',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, #667eea, #764ba2)'
                    : 'rgba(255,255,255,0.06)',
                  fontSize: '13px', lineHeight: 1.5
                }}>
                  {msg.role === 'jimmie' && (
                    <span style={{ fontSize: '10px', color: '#a78bfa', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                      🤖 Jimmie
                    </span>
                  )}
                  {msg.text}
                </div>
              </div>
            ))}

            {isProcessing && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '10px 14px', borderRadius: '14px',
                  background: 'rgba(255,255,255,0.06)', fontSize: '13px'
                }}>
                  <span style={{ animation: 'pulse 1s infinite' }}>🤖 Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Transcript */}
          {isListening && transcript && (
            <div style={{
              padding: '8px 20px', borderTop: '1px solid rgba(255,255,255,0.06)',
              fontSize: '12px', color: '#f5576c', fontStyle: 'italic'
            }}>
              🎙️ {transcript}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              padding: '8px 20px', fontSize: '11px', color: '#f5576c', background: 'rgba(245,87,108,0.1)'
            }}>⚠️ {error}</div>
          )}

          {/* Input Area */}
          <div style={{
            padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', gap: '8px'
          }}>
            <form onSubmit={handleTextSubmit} style={{ flex: 1, display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type or use voice..."
                className="input-field"
                style={{ flex: 1, padding: '10px 14px', fontSize: '13px' }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '10px 16px' }}>
                ➤
              </button>
            </form>
            <button
              onClick={toggleListening}
              style={{
                width: '42px', height: '42px', borderRadius: '50%',
                background: isListening ? 'var(--gradient-danger)' : 'var(--gradient-primary)',
                border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s'
              }}
            >
              {isListening ? '⏹️' : '🎤'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
