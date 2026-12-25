// ChatWidget.jsx
import React, { useState } from 'react';
import { Phone, Info, Paperclip, Send } from 'lucide-react';
import './ChatWidget.css';

const ChatWidget = ({ specialistName, specialistRole, initialMessages }) => {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), sender: 'user', text: input, time: 'الآن' }]);
    setInput('');
  };

  return (
    <section className="chat-widget">
      <div className="chat-widget__header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="chat-widget__avatar">{specialistName.charAt(0)}</div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>{specialistName}</div>
            <div style={{ fontSize: '11px', color: '#059669' }}>{specialistRole}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, color: '#94a3b8' }}>
          <Phone size={16} />
          <Info size={16} />
        </div>
      </div>

      <div className="chat-widget__messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-widget__bubble chat-widget__bubble--${msg.sender}`}>
            <div>{msg.text}</div>
            <div style={{ fontSize: '10px', opacity: 0.7, marginTop: 4 }}>{msg.time}</div>
          </div>
        ))}
      </div>

      <form className="chat-widget__form" onSubmit={handleSend}>
        <Paperclip size={18} color="#94a3b8" />
        <input
          className="chat-widget__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب استفسارك أو أضف ملحوظة للأخصائي..."
        />
        <button type="submit" className="chat-widget__send" aria-label="إرسال">
          <Send size={15} />
        </button>
      </form>
    </section>
  );
};

export default ChatWidget;
