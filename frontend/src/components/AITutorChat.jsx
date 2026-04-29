import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, X, Bot, User, Loader2 } from 'lucide-react';

const AITutorChat = ({ courseId, lectureId, videoId, onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hi! I am your AI Tutor. Ask me any question about this lecture, and I will help you out!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Get current video timestamp
      let timestamp = 0;
      const videoElement = document.getElementById(videoId);
      if (videoElement) {
        timestamp = videoElement.currentTime;
      }

      // We use withCredentials in axios globally usually, but if not we can add it or just rely on default setup
      const res = await axios.post(`/api/ai-tutor/courses/${courseId}/lectures/${lectureId}/ask`, {
        question: userMessage,
        timestamp
      });

      setMessages(prev => [...prev, { role: 'ai', content: res.data.answer }]);
    } catch (error) {
      console.error('AI Tutor error:', error);
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: 'Sorry, I am having trouble connecting to my brain right now. Please check if the GEMINI_API_KEY is configured in the backend.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mt-4 bg-white border border-indigo-200 rounded-lg shadow-md overflow-hidden flex flex-col h-80">
      {/* Header */}
      <div className="bg-indigo-600 text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot size={18} />
          <span className="font-medium text-sm">AI Tutor</span>
        </div>
        <button onClick={onClose} className="text-white hover:text-indigo-200 transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
            }`}>
              <div className="flex items-center gap-2 mb-1 opacity-80 text-xs">
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                <span>{msg.role === 'user' ? 'You' : 'AI Tutor'}</span>
              </div>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg p-3 rounded-bl-none shadow-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-indigo-600" />
              <span className="text-sm text-gray-500">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-200 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Ask a question about this timestamp..."
          className="flex-1 max-h-24 min-h-[40px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
          rows={1}
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default AITutorChat;
