// ============================================================
// Home.jsx — FIXED VERSION
// Replace: frontend/src/pages/Home.jsx
// Key fix: res.data.data (not res.data.response)
// ============================================================

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const features = [
  { icon: '🎨', title: 'Cartoon Studio',       desc: 'Transform your stories into beautiful cartoon narratives.',    link: '/cartoon-studio'    },
  { icon: '📢', title: 'Ad Maker AI',           desc: 'Generate compelling advertisements for any brand in seconds.', link: '/ad-maker'          },
  { icon: '📷', title: 'Time Travel Camera',    desc: 'Transform photos into different eras and art styles.',         link: '/time-travel'       },
  { icon: '▶️',  title: 'YouTube Studio AI',    desc: 'Scripts, titles, SEO tags & thumbnail ideas for YouTube.',     link: '/youtube-studio'    },
  { icon: '🖼️',  title: 'Image Generator',      desc: 'Generate creative image concepts and visual descriptions.',    link: '/generate-image'    },
  { icon: '🎬', title: 'Animation Maker',       desc: 'Create detailed animation concepts and scene descriptions.',    link: '/generate-animation'},
];

export const Home = () => {
  const [messages, setMessages] = useState([
    { from: 'nano', text: 'Hi! I am NanoBanana AI. How can I help you today? 🍌' }
  ]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [shouldScroll, setShouldScroll] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    if (shouldScroll && chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
      setShouldScroll(false);
    }
  }, [shouldScroll, messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { from: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setShouldScroll(true);
    setLoading(true);
    const sentInput = input;
    setInput('');
    try {
      const res = await axios.post(`${API}/api/chat`, { message: sentInput });
      // FIX: backend returns res.data.data, not res.data.response
      const reply = res.data?.data?.content || res.data?.data || 'Sorry, I could not get a response.';
      setMessages(prev => [...prev, { from: 'nano', text: reply }]);
    } catch {
      setMessages(prev => [...prev, { from: 'nano', text: 'Sorry, something went wrong. Please try again.' }]);
    } finally {
      setLoading(false);
      setShouldScroll(true);
    }
  };

  return (
    <main className="page-content">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-4">
          NanoBanana AI 🍌
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Your AI-powered creative studio. Generate content, scripts, ads, and more.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
        {features.map((f) => (
          <a
            key={f.title}
            href={f.link}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-start hover:border-blue-600 hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-200 group"
          >
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="text-base font-semibold text-white mb-1 group-hover:text-blue-400 transition-colors">{f.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
          </a>
        ))}
      </div>

      {/* Chat */}
      <div className="max-w-3xl mx-auto bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col" style={{ height: '480px' }}>
        <div className="px-5 py-4 border-b border-gray-800 bg-gray-950 flex-shrink-0">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">🤖 Chat with NanoBanana</h2>
          <p className="text-xs text-gray-500 mt-0.5">Powered by Gemini AI</p>
        </div>

        <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-900" style={{ maxHeight: '350px' }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-sm lg:max-w-lg px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.from === 'user'
                  ? 'bg-blue-600 text-white rounded-br-sm'
                  : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-800 border border-gray-700 px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                  <span className="text-xs text-gray-500">NanoBanana is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-800 p-3 bg-gray-950 flex-shrink-0">
          <form onSubmit={sendMessage} className="flex items-end gap-2">
            <textarea
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 resize-none transition-colors"
              placeholder="Ask NanoBanana anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }}
              disabled={loading}
              rows="1"
              style={{ minHeight: '42px', maxHeight: '100px' }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default Home;
