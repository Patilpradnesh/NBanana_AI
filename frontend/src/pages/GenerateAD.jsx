import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const GenerateAD = () => {
  const [brand, setBrand] = useState('');
  const [product, setProduct] = useState('');
  const [apiKey, setApiKey] = useState(localStorage.getItem('nb_gemini_key') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adResult, setAdResult] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!product.trim()) {
      setError('Product description is required.');
      return;
    }
    setError('');
    setAdResult('');
    setLoading(true);

    try {
      const { data } = await axios.post(`${API}/api/ad`, {
        brand: brand.trim() || undefined,
        product: product.trim(),
        apiKey: apiKey.trim() || undefined
      });
      // The restructured backend returns: success: true, data: content
      setAdResult(data.data || data.response || 'No campaign generated.');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(adResult);
    alert('Campaign copied to clipboard!');
  };

  return (
    <div className="page-content max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl">📢</div>
          <div>
            <h1 className="text-3xl font-bold text-white">Ad Maker AI</h1>
            <p className="text-gray-400 text-sm">Generate compelling advertisements and marketing campaigns in seconds</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input Form Card */}
        <div className="md:col-span-1 bg-gray-900 border border-gray-800 rounded-2xl p-5 h-fit">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
                Brand Name (Optional)
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Nike, Apple, local bakery..."
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
                Product Description
              </label>
              <textarea
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="e.g. Eco-friendly running shoes made from recycled ocean plastics..."
                rows="4"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-950/40 border border-red-800 rounded-lg p-2.5">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Campaign...
                </>
              ) : (
                <>
                  <span>✨</span> Generate Campaign
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Display Card */}
        <div className="md:col-span-2 flex flex-col min-h-[300px]">
          {adResult ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col flex-1">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 bg-gray-950">
                <span className="text-sm font-semibold text-gray-300">📢 Generated Marketing Campaign</span>
                <button
                  onClick={handleCopy}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 transition-colors"
                >
                  📋 Copy Campaign
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[500px]">
                <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {adResult}
                </pre>
              </div>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center flex-1">
              <span className="text-4xl mb-3">✨</span>
              <h3 className="text-base font-semibold text-gray-300 mb-1">No Campaign Generated</h3>
              <p className="text-sm text-gray-500 max-w-sm">
                Enter your product description and brand name on the left and click "Generate Campaign" to start.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateAD;
