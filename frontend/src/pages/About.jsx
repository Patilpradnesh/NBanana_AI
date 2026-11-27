import React from 'react';
import { Link } from 'react-router-dom';

export const About = () => {
  return (
    <div className="page-content max-w-4xl mx-auto py-8">
      {/* Hero Header */}
      <div className="text-center mb-12">
        <span className="text-6xl mb-4 inline-block">🍌</span>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-yellow-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-4">
          About NanoBanana AI
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
          NanoBanana AI is a next-generation creative intelligence platform that helps creators, developers, and marketers streamline their workflows and build stunning content using state-of-the-art AI.
        </p>
      </div>

      {/* Main Sections */}
      <div className="space-y-12">
        {/* Core Capabilities */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            🚀 Core Creative Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <span className="text-2xl">▶️</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-1">YouTube Studio AI</h3>
                <p className="text-sm text-gray-400">Generate full video packages including high-quality scripts, tags, titles, description and visual concepts.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-2xl">🎨</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-1">Cartoon Studio</h3>
                <p className="text-sm text-gray-400">Transform your prompts and stories into engaging animated narrative descriptions.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-2xl">📢</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-1">Ad Maker AI</h3>
                <p className="text-sm text-gray-400">Write persuasive marketing campaigns and ad copy tailored for your products or brands.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-2xl">📸</span>
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-1">Time Travel Camera</h3>
                <p className="text-sm text-gray-400">Analyze images with Gemini Vision to produce historical and stylistic visual transformation guides.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack & Open Source */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              🛠️ Technology Stack
            </h2>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="text-blue-400">⚡</span> <strong>Frontend:</strong> React, Axios, CSS / Tailwind
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-400">🟢</span> <strong>Backend:</strong> Node.js, Express, Helmet, Cors
              </li>
              <li className="flex items-center gap-2">
                <span className="text-purple-400">🧠</span> <strong>Artificial Intelligence:</strong> Google Gemini 1.5 Flash
              </li>
            </ul>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                🌐 Open Source
              </h2>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                NanoBanana is open source and developer-friendly. Contributions, bug reports, and suggestions are always welcome. Check out our repository on GitHub!
              </p>
            </div>
            <a 
              href="https://github.com/Patilpradnesh/NBanana_AI" 
              target="_blank" 
              rel="noreferrer" 
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 rounded-xl text-sm font-semibold text-white transition-all w-fit"
            >
              💻 View on GitHub
            </a>
          </div>
        </section>

        {/* Get Started Call to Action */}
        <div className="text-center py-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl text-base transition-all shadow-lg shadow-blue-900/40 hover:scale-105"
          >
            🚀 Get Started Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
