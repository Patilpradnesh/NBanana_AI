import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ERAS = [
  'Victorian Era',
  '1920s Glamour',
  'Medieval',
  '1950s Retro',
  '1980s Pop',
  'Futuristic',
  'Renaissance',
  'Wild West'
];

const STYLES = [
  'Vintage',
  'Sepia',
  'Artistic',
  'Cinematic',
  'Oil Painting',
  'Watercolor'
];

export const TransformPhoto = () => {
  const [description, setDescription] = useState('');
  const [era, setEra] = useState(ERAS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [apiKey, setApiKey] = useState(localStorage.getItem('nb_gemini_key') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTransform = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      let response;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('description', description);
        formData.append('era', era);
        formData.append('style', style);
        if (apiKey) formData.append('apiKey', apiKey);

        response = await axios.post(`${API}/api/transform`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await axios.post(`${API}/api/transform`, {
          description,
          era,
          style,
          apiKey: apiKey || undefined
        });
      }

      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'Error occurred during transformation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-xl">📸</div>
          <div>
            <h1 className="text-3xl font-bold text-white">Time Travel Camera</h1>
            <p className="text-gray-400 text-sm">Transform your photos and descriptions into different historical eras and visual styles</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Card */}
        <div className="lg:col-span-5 bg-gray-900 border border-gray-800 rounded-2xl p-5 h-fit space-y-4">
          <form onSubmit={handleTransform} className="space-y-4">
            
            {/* Image Uploader */}
            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
                Upload Photo (Optional)
              </label>
              
              {previewUrl ? (
                <div className="relative bg-gray-950 border border-gray-800 rounded-xl p-3 flex flex-col items-center">
                  <img src={previewUrl} alt="Preview" className="max-h-48 object-contain rounded-lg mb-2" />
                  <button
                    type="button"
                    onClick={removeFile}
                    className="text-xs px-3 py-1 bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-800 rounded-lg transition-colors"
                  >
                    ✕ Remove Image
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-800 hover:border-indigo-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors group bg-gray-950"
                >
                  <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📎</span>
                  <span className="text-sm font-semibold text-gray-400 group-hover:text-indigo-400 transition-colors">Click to Upload Image</span>
                  <span className="text-xs text-gray-600 mt-1">Supports PNG, JPG (Max 10MB)</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {/* Prompt description */}
            <div>
              <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">
                Transformation Instructions
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how you want to transform yourself or the photo... e.g. A portrait of a man, A landscape view..."
                rows="3"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>

            {/* Era & Style Dropdowns */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Era</label>
                <select
                  value={era}
                  onChange={(e) => setEra(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  {ERAS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-950/40 border border-red-800 rounded-lg p-2.5">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/30"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Time Traveling...
                </>
              ) : (
                <>
                  <span>⏳</span> Travel Through Time
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Display Card */}
        <div className="lg:col-span-7 flex flex-col min-h-[350px]">
          {result ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col flex-1">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 bg-gray-950">
                <span className="text-sm font-semibold text-gray-300">⏳ Transformation Analysis</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-900 text-indigo-300 rounded-md">
                  {era} • {style}
                </span>
              </div>
              <div className="p-6 overflow-y-auto max-h-[550px] space-y-4">
                <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {result.message || result.transformationGuide || result}
                </pre>
              </div>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center flex-1">
              <span className="text-4xl mb-3">⏳</span>
              <h3 className="text-base font-semibold text-gray-300 mb-1">Time Travel Guide</h3>
              <p className="text-sm text-gray-500 max-w-sm">
                Upload a photo (or describe a scene), select a historical era and artistic style on the left, then trigger the transformation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransformPhoto;