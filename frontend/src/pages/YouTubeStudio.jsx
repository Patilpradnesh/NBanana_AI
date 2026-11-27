// ============================================================
// YouTubeStudio.jsx
// Save as: frontend/src/pages/YouTubeStudio.jsx
// ============================================================

import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ── Tab definitions ──────────────────────────────────────────
const TABS = [
  { id: 'all',       icon: '🚀', label: 'Full Package'    },
  { id: 'script',    icon: '📝', label: 'Script'          },
  { id: 'titles',    icon: '🎯', label: 'Titles & Desc'   },
  { id: 'seo',       icon: '🔍', label: 'SEO Tags'        },
  { id: 'thumbnail', icon: '🖼️',  label: 'Thumbnails'     },
  { id: 'ideas',     icon: '💡', label: 'Content Ideas'   },
];

// ── Reusable CopyButton ──────────────────────────────────────
const CopyBtn = ({ text, label = 'Copy' }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="text-xs px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 transition-colors"
    >
      {copied ? '✅ Copied!' : `📋 ${label}`}
    </button>
  );
};

// ── Tag chip ─────────────────────────────────────────────────
const TagChip = ({ tag }) => (
  <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-mono bg-gray-800 text-emerald-400 border border-gray-700">
    {tag}
  </span>
);

// ── Result card wrapper ──────────────────────────────────────
const ResultCard = ({ title, icon, children, copyText }) => (
  <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-4">
    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-950">
      <span className="text-sm font-semibold text-gray-300">{icon} {title}</span>
      {copyText && <CopyBtn text={copyText} />}
    </div>
    <div className="p-4">{children}</div>
  </div>
);

// ── Main Component ───────────────────────────────────────────
export const YouTubeStudio = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [topic, setTopic]         = useState('');
  const [niche, setNiche]         = useState('');
  const [apiKey, setApiKey]       = useState(localStorage.getItem('nb_gemini_key') || '');
  const [showKey, setShowKey]     = useState(false);
  const [duration, setDuration]   = useState('5');
  const [style, setStyle]         = useState('educational');
  const [language, setLanguage]   = useState('English');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [result, setResult]       = useState(null);

  const saveKey = () => {
    localStorage.setItem('nb_gemini_key', apiKey);
    alert('API key saved locally!');
  };

  const getPayload = () => {
    const base = { apiKey: apiKey || undefined, language };
    switch (activeTab) {
      case 'all':       return { ...base, topic };
      case 'script':    return { ...base, topic, duration, style };
      case 'titles':    return { ...base, topic };
      case 'seo':       return { ...base, topic };
      case 'thumbnail': return { ...base, topic };
      case 'ideas':     return { ...base, niche };
      default:          return base;
    }
  };

  const getEndpoint = () => {
    const map = {
      all:       '/api/youtube/generate-all',
      script:    '/api/youtube/script',
      titles:    '/api/youtube/titles-descriptions',
      seo:       '/api/youtube/seo-tags',
      thumbnail: '/api/youtube/thumbnail-ideas',
      ideas:     '/api/youtube/content-ideas',
    };
    return map[activeTab];
  };

  const handleGenerate = async () => {
    const inputVal = activeTab === 'ideas' ? niche : topic;
    if (!inputVal.trim()) {
      setError(activeTab === 'ideas' ? 'Please enter your niche.' : 'Please enter a topic.');
      return;
    }
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}${getEndpoint()}`, getPayload());
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Render result based on type ────────────────────────────
  const renderResult = () => {
    if (!result?.data) return null;
    const d = result.data;

    switch (result.type) {
      case 'youtube-content':
        return (
          <div>
            {/* Titles */}
            {d.titles?.length > 0 && (
              <ResultCard title="Video Titles" icon="🎯" copyText={d.titles.join('\n')}>
                <ol className="space-y-2">
                  {d.titles.map((t, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="text-xs font-bold text-red-500 mt-1 w-4 shrink-0">{i + 1}</span>
                      <span className="text-sm text-gray-200">{t}</span>
                    </li>
                  ))}
                </ol>
              </ResultCard>
            )}

            {/* Description */}
            {d.description && (
              <ResultCard title="Video Description" icon="📄" copyText={d.description}>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{d.description}</pre>
              </ResultCard>
            )}

            {/* Script */}
            {d.script && (
              <ResultCard title="Video Script" icon="📝" copyText={d.script}>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed max-h-80 overflow-y-auto">{d.script}</pre>
              </ResultCard>
            )}

            {/* Tags */}
            {d.tags?.length > 0 && (
              <ResultCard title="SEO Tags" icon="🔍" copyText={d.tags.join(', ')}>
                <div className="flex flex-wrap gap-2">
                  {d.tags.map((tag, i) => <TagChip key={i} tag={tag} />)}
                </div>
                {d.hashtags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {d.hashtags.map((h, i) => (
                      <span key={i} className="text-xs text-blue-400 font-medium">{h}</span>
                    ))}
                  </div>
                )}
              </ResultCard>
            )}

            {/* Thumbnail ideas */}
            {d.thumbnailIdeas?.length > 0 && (
              <ResultCard title="Thumbnail Ideas" icon="🖼️" copyText={d.thumbnailIdeas.join('\n')}>
                <ul className="space-y-2">
                  {d.thumbnailIdeas.map((idea, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-yellow-500 mt-0.5">▸</span> {idea}
                    </li>
                  ))}
                </ul>
              </ResultCard>
            )}
          </div>
        );

      case 'youtube-script':
        return (
          <ResultCard title="Your YouTube Script" icon="📝" copyText={d}>
            <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{d}</pre>
          </ResultCard>
        );

      case 'youtube-titles':
        return (
          <div>
            {d.titles?.length > 0 && (
              <ResultCard title="Titles" icon="🎯" copyText={d.titles.join('\n')}>
                <ol className="space-y-2">
                  {d.titles.map((t, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="text-xs font-bold text-red-500 mt-1 w-4 shrink-0">{i + 1}</span>
                      <span className="text-sm text-gray-200">{t}</span>
                    </li>
                  ))}
                </ol>
              </ResultCard>
            )}
            {d.description && (
              <ResultCard title="Description" icon="📄" copyText={d.description}>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{d.description}</pre>
              </ResultCard>
            )}
          </div>
        );

      case 'youtube-seo':
        return (
          <ResultCard title="SEO Tags & Hashtags" icon="🔍" copyText={(d.tags || []).join(', ')}>
            {d.primaryKeyword && (
              <div className="mb-3 pb-3 border-b border-gray-800">
                <span className="text-xs text-gray-500">Primary Keyword</span>
                <p className="text-sm font-semibold text-yellow-400 mt-1">{d.primaryKeyword}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2 mb-4">
              {(d.tags || []).map((tag, i) => <TagChip key={i} tag={tag} />)}
            </div>
            {d.hashtags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-800">
                {d.hashtags.map((h, i) => (
                  <span key={i} className="text-sm text-blue-400 font-medium">{h}</span>
                ))}
              </div>
            )}
          </ResultCard>
        );

      case 'youtube-thumbnails':
        return (
          <div className="space-y-4">
            {(d.thumbnails || []).map((thumb, i) => (
              <ResultCard key={i} title={`Thumbnail ${i + 1}: ${thumb.concept}`} icon="🖼️">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Overlay Text</p>
                    <p className="text-lg font-black text-white">{thumb.overlayText}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Emotion</p>
                    <p className="text-sm text-yellow-400 font-medium">{thumb.emotion}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-1">Visual Concept</p>
                    <p className="text-sm text-gray-300">{thumb.visualDescription}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-1">Color Scheme</p>
                    <p className="text-sm text-emerald-400">{thumb.colorScheme}</p>
                  </div>
                </div>
              </ResultCard>
            ))}
          </div>
        );

      case 'youtube-ideas':
        return (
          <div className="space-y-3">
            {(d.ideas || []).map((idea, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h4 className="text-sm font-semibold text-white">{idea.title}</h4>
                  <div className="flex gap-2 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                      idea.difficulty === 'Easy' ? 'bg-green-900 text-green-400' :
                      idea.difficulty === 'Medium' ? 'bg-yellow-900 text-yellow-400' :
                      'bg-red-900 text-red-400'
                    }`}>{idea.difficulty}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-900 text-blue-400 font-medium">
                      {idea.estimatedViews}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mb-2 italic">Hook: "{idea.hook}"</p>
                <p className="text-xs text-gray-500">{idea.whyItWorks}</p>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <ResultCard title="Generated Content" icon="✨" copyText={JSON.stringify(d)}>
            <pre className="text-sm text-gray-300 whitespace-pre-wrap">{JSON.stringify(d, null, 2)}</pre>
          </ResultCard>
        );
    }
  };

  return (
    <div className="page-content">
      {/* ── Header ── */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-xl">▶</div>
          <div>
            <h1 className="text-3xl font-bold text-white">YouTube Studio AI</h1>
            <p className="text-gray-400 text-sm">Generate scripts, titles, SEO tags, thumbnails & content ideas</p>
          </div>
        </div>
      </div>

      {/* ── API Key Setup ── */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-yellow-400">🔑</span>
          <span className="text-sm font-semibold text-gray-300">Your Gemini API Key</span>
          <span className="text-xs text-gray-500">(optional — uses server key if blank)</span>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key (AIza...)"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 pr-16"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-300"
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
          <button
            onClick={saveKey}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-black text-sm font-semibold rounded-lg transition-colors"
          >
            Save
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2">
          Get your free key at <a href="https://aistudio.google.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">aistudio.google.com</a>
        </p>
      </div>

      {/* ── Tabs ── */}
      <div className="flex overflow-x-auto gap-2 pb-2 mb-6 scrollbar-hide">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setResult(null); setError(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/40'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-600 hover:text-gray-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── Input Area ── */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">

        {/* Topic / Niche input */}
        {activeTab !== 'ideas' ? (
          <div className="mb-4">
            <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
              Video Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              placeholder="e.g. How to make money with AI in 2026, Best Python tips for beginners..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
              Your YouTube Niche
            </label>
            <input
              type="text"
              value={niche}
              onChange={e => setNiche(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              placeholder="e.g. Tech reviews, Personal finance, Fitness for beginners, AI tutorials..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>
        )}

        {/* Extra options for script */}
        {activeTab === 'script' && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Duration (minutes)</label>
              <select
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
              >
                <option value="3">3 minutes</option>
                <option value="5">5 minutes</option>
                <option value="8">8 minutes</option>
                <option value="10">10 minutes</option>
                <option value="15">15 minutes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Style</label>
              <select
                value={style}
                onChange={e => setStyle(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
              >
                <option value="educational">Educational</option>
                <option value="entertaining">Entertaining</option>
                <option value="tutorial">Tutorial / How-To</option>
                <option value="storytelling">Storytelling</option>
                <option value="motivational">Motivational</option>
                <option value="news">News / Commentary</option>
              </select>
            </div>
          </div>
        )}

        {/* Language selector */}
        <div className="mb-4">
          <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Language</label>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500"
          >
            {['English','Hindi','Spanish','French','German','Portuguese','Japanese','Korean','Arabic','Marathi'].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3 mb-4">
            ⚠️ {error}
          </div>
        )}

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating with AI...
            </>
          ) : (
            <>
              <span>✨</span>
              {TABS.find(t => t.id === activeTab)?.label || 'Generate'}
            </>
          )}
        </button>
      </div>

      {/* ── Results ── */}
      {result && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-300">Generated Results</h2>
            <button
              onClick={() => setResult(null)}
              className="text-xs text-gray-600 hover:text-gray-400"
            >
              ✕ Clear
            </button>
          </div>
          {renderResult()}
        </div>
      )}
    </div>
  );
};

export default YouTubeStudio;
