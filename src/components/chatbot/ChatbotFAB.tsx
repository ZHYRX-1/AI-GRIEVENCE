import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Mic, Image, Volume2, Maximize2, Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

const QUICK_SUGGESTIONS = [
  '📋 How to file a complaint?',
  '📍 Track my complaint',
  '🔥 What are emergency procedures?',
  '🏢 Department contact info',
  '⭐ How to rate resolution?',
];

const BOT_RESPONSES: Record<string, string> = {
  'how to file': 'To file a complaint:\n1. Click "Report Complaint" in the menu\n2. Select the issue category (Road, Garbage, Water, etc.)\n3. Upload photos if available\n4. Allow GPS or enter location manually\n5. Submit! AI will auto-classify and route it. 🚀',
  'track': 'To track your complaint:\n1. Go to "My Complaints" in the sidebar\n2. Click on any complaint to see the live timeline\n3. Use the QR code for instant status check\n4. You\'ll get SMS/email updates automatically. 📱',
  'emergency': '🚨 **Emergency Procedures:**\n- If life is at risk, call **112** immediately\n- For infrastructure emergencies, mark complaint as "Critical"\n- Emergency complaints are routed to senior officers instantly\n- 24/7 response for Critical priority complaints',
  'department': '🏢 **Department Contacts:**\n- Public Works: 0487-2360001\n- Sanitation: 0487-2360002\n- Water Authority: 0487-2360003\n- Electricity: 0487-2360004\n- Traffic Police: 0487-2360005',
  'default': 'I understand your query. Our AI system is designed to help with:\n\n📋 Complaint registration\n📍 Status tracking\n🏢 Department info\n🚨 Emergency guidance\n📊 Analytics\n\nHow can I assist you further?',
};

function getBotResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('file') || lower.includes('submit') || lower.includes('complaint') || lower.includes('report')) return BOT_RESPONSES['how to file'];
  if (lower.includes('track') || lower.includes('status') || lower.includes('where')) return BOT_RESPONSES['track'];
  if (lower.includes('emergency') || lower.includes('urgent') || lower.includes('danger')) return BOT_RESPONSES['emergency'];
  if (lower.includes('department') || lower.includes('contact') || lower.includes('phone')) return BOT_RESPONSES['department'];
  return BOT_RESPONSES['default'];
}

export default function ChatbotFAB() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'bot',
      content: '👋 Hello! I\'m AFRO Assistant. I can help you with:\n\n• Filing complaints\n• Tracking complaint status\n• Department information\n• Emergency guidance\n\nHow can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string = input) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: String(Date.now()),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = getBotResponse(text);
      const botMsg: Message = {
        id: String(Date.now() + 1),
        role: 'bot',
        content: botResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      {/* FAB Button */}
      <motion.button
        className="fab-button"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'var(--gradient-primary)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(79,70,229,0.4)',
          zIndex: 1000,
        }}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              position: 'fixed',
              bottom: 96,
              right: 28,
              width: 380,
              maxWidth: 'calc(100vw - 32px)',
              height: 520,
              maxHeight: 'calc(100vh - 120px)',
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(20px)',
              border: 'var(--glass-border)',
              borderRadius: 24,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              zIndex: 1000,
            }}
          >
            {/* Chat Header */}
            <div
              style={{
                padding: '16px 20px',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                }}
              >
                🤖
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>AFRO Assistant</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                  Online • Replies instantly
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    borderRadius: 8,
                    color: 'white',
                    fontSize: '0.75rem',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-primary)',
                  }}
                >
                  <option value="en">🇬🇧 EN</option>
                  <option value="ml">🇮🇳 ML</option>
                  <option value="hi">🇮🇳 HI</option>
                </select>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    border: 'none',
                    borderRadius: 8,
                    padding: '4px 8px',
                    cursor: 'pointer',
                    color: 'white',
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    gap: 8,
                  }}
                >
                  {msg.role === 'bot' && (
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        flexShrink: 0,
                        background: 'var(--gradient-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                      }}
                    >
                      🤖
                    </div>
                  )}
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: '10px 14px',
                      borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--bg-tertiary)',
                      color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                      fontSize: '0.85rem',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: 'var(--gradient-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                    }}
                  >
                    🤖
                  </div>
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '18px 18px 18px 4px',
                      background: 'var(--bg-tertiary)',
                      color: 'var(--text-tertiary)',
                      fontSize: '0.85rem',
                    }}
                  >
                    Typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            <div
              style={{
                padding: '8px 12px',
                display: 'flex',
                gap: 6,
                overflowX: 'auto',
                borderTop: 'var(--glass-border)',
              }}
            >
              {QUICK_SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s.replace(/^[^\s]+\s/, ''))}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 12,
                    background: 'var(--bg-tertiary)',
                    border: 'var(--glass-border)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.72rem',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-primary)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Chat Input */}
            <div
              style={{
                padding: '12px 16px',
                borderTop: 'var(--glass-border)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Ask AFRO AI..."
                style={{
                  flex: 1,
                  background: 'var(--bg-tertiary)',
                  border: 'var(--glass-border)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'var(--font-primary)',
                  outline: 'none',
                }}
              />
              <button
                onClick={() => sendMessage()}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--gradient-primary)',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
