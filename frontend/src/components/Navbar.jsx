// ============================================================
// Navbar.jsx — Replace: frontend/src/components/Navbar.jsx
// Adds: YouTube Studio menu item
// ============================================================

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const menuItems = [
    { path: '/',                   label: 'Home',               icon: '🏠' },
    { path: '/youtube-studio',     label: 'YouTube Studio',     icon: '▶️'  },   // ← NEW (moved to top)
    { path: '/cartoon-studio',     label: 'Cartoon Studio',     icon: '🎨' },
    { path: '/ad-maker',           label: 'Ad Maker AI',        icon: '📢' },
    { path: '/time-travel',        label: 'Time Travel Camera', icon: '📷' },
    { path: '/generate-image',     label: 'Image Generator',    icon: '🖼️'  },
    { path: '/generate-animation', label: 'Animation Maker',    icon: '🎬' },
    { path: '/about',              label: 'About',              icon: 'ℹ️'  },
  ];

  return (
    <>
      <button
        className={`fixed top-5 left-5 z-50 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-white w-11 h-11 rounded-xl flex flex-col justify-center items-center gap-1 transition-all duration-200 shadow-lg ${isOpen ? 'opacity-0 invisible scale-75' : 'opacity-100 visible scale-100'}`}
        onClick={() => setIsOpen(true)}
      >
        <span className="w-4 h-0.5 bg-white rounded" />
        <span className="w-4 h-0.5 bg-white rounded" />
        <span className="w-4 h-0.5 bg-white rounded" />
      </button>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-200 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <nav className={`fixed top-0 left-0 w-72 h-full bg-gray-950 border-r border-gray-800 z-50 flex flex-col shadow-2xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>

        {/* Close btn */}
        <button
          className="absolute top-4 right-4 w-8 h-8 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-full flex items-center justify-center transition-colors"
          onClick={() => setIsOpen(false)}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="p-5 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🍌</span>
            <h2 className="text-base font-bold text-white">NanoBanana AI</h2>
          </div>
          <p className="text-xs text-gray-500 pl-7">AI-Powered Creative Studio</p>
        </div>

        {/* Menu */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span className="text-base mr-3 w-5 text-center">{item.icon}</span>
                {item.label}
                {item.path === '/youtube-studio' && (
                  <span className="ml-auto text-xs bg-red-600 text-white px-1.5 py-0.5 rounded font-semibold">NEW</span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
          {isAuthenticated && user ? (
            <div className="flex items-center justify-between px-3 py-2 bg-gray-900 rounded-xl border border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center text-white text-sm font-bold">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="max-w-[120px] overflow-hidden text-ellipsis">
                  <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className="text-xs text-red-400 hover:text-red-300 font-semibold transition-colors ml-2"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-3 py-2 bg-gray-900 rounded-xl border border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm">👤</div>
                <div>
                  <p className="text-xs font-semibold text-white">Guest User</p>
                  <p className="text-[10px] text-gray-500">Not signed in</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Link to="/login" onClick={() => setIsOpen(false)} className="text-xs text-blue-400 hover:underline font-semibold">Sign In</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="text-[10px] text-gray-400 hover:underline">Register</Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};
