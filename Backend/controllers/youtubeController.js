// ============================================================
// YouTubeController.js
// Handles all YouTube AI content generation
// Add this to: Backend/controllers/youtubeController.js
// ============================================================

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Uses user-supplied API key OR falls back to server env key
const getGenAI = (apiKey) => {
  const key = apiKey || process.env.NANO_BANANA_API_KEY;
  if (!key) throw new Error('No API key provided. Please enter your Gemini API key in settings.');
  return new GoogleGenerativeAI(key);
};

const callGemini = async (prompt, apiKey, maxRetries = 2) => {
  const genAI = getGenAI(apiKey);
  let delay = 1500;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent([prompt]);
      return result.response.text();
    } catch (error) {
      if ((error.message.includes('503') || error.message.includes('overloaded')) && attempt < maxRetries) {
        await new Promise(r => setTimeout(r, delay));
        delay *= 1.5;
        continue;
      }
      if (error.message.includes('API_KEY_INVALID') || error.message.includes('401')) {
        throw new Error('Your API key is invalid. Please check it in settings and try again.');
      }
      throw new Error(`AI service error: ${error.message}`);
    }
  }
};

const clean = (text) =>
  text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s/g, '')
    .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .trim();

// ── 1. Full YouTube Content Package ─────────────────────────
exports.generateYouTubeContent = async (req, res) => {
  try {
    const { topic, language = 'English', apiKey } = req.body;
    if (!topic) return res.status(400).json({ error: true, message: 'Topic is required.' });

    const prompt = `You are a professional YouTube content strategist. Generate a complete YouTube content package for the following topic: "${topic}" in ${language}.

Return ONLY a valid JSON object (no markdown, no backticks, no extra text) with this exact structure:
{
  "titles": ["title1", "title2", "title3", "title4", "title5"],
  "description": "full YouTube video description here (150-200 words, with line breaks, include call to action)",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10", "tag11", "tag12", "tag13", "tag14", "tag15"],
  "script": "complete 3-5 minute YouTube script with HOOK, INTRO, MAIN CONTENT sections, and OUTRO with call to action",
  "thumbnailIdeas": ["idea1", "idea2", "idea3"],
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]
}

Rules:
- Titles must be catchy, SEO-optimized, under 70 chars each
- Tags must be specific and relevant (mix short and long-tail)
- Script must feel natural and engaging, not robotic
- Thumbnail ideas must be specific visual concepts (colors, text overlay ideas, image concepts)
- All content must be in ${language}`;

    const raw = await callGemini(prompt, apiKey);

    // Extract JSON safely
    let parsed;
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found');
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      // Fallback: return raw as script if JSON parsing fails
      return res.json({
        success: true,
        type: 'youtube-content',
        data: { script: clean(raw) },
        partial: true
      });
    }

    res.json({
      success: true,
      type: 'youtube-content',
      data: parsed
    });

  } catch (error) {
    console.error('YouTube content error:', error.message);
    res.status(500).json({ error: true, message: error.message });
  }
};

// ── 2. YouTube Script Only ───────────────────────────────────
exports.generateScript = async (req, res) => {
  try {
    const { topic, duration = '5', style = 'educational', language = 'English', apiKey } = req.body;
    if (!topic) return res.status(400).json({ error: true, message: 'Topic is required.' });

    const prompt = `Write a complete ${duration}-minute ${style} YouTube script about: "${topic}" in ${language}.

Structure the script with:
HOOK (first 15 seconds - grab attention immediately)
INTRO (introduce yourself and what viewers will learn)
MAIN CONTENT (broken into clear sections with timestamps like [0:30], [1:00], etc.)
OUTRO (summary + subscribe CTA + comment question)

Make it conversational, engaging, and natural. Write it exactly as the creator would say it.
No markdown formatting, no asterisks, just clean flowing text with section labels.`;

    const response = await callGemini(prompt, apiKey);
    res.json({ success: true, type: 'youtube-script', data: clean(response) });

  } catch (error) {
    res.status(500).json({ error: true, message: error.message });
  }
};

// ── 3. YouTube Titles & Descriptions ────────────────────────
exports.generateTitlesAndDescriptions = async (req, res) => {
  try {
    const { topic, count = 5, language = 'English', apiKey } = req.body;
    if (!topic) return res.status(400).json({ error: true, message: 'Topic is required.' });

    const prompt = `Generate ${count} YouTube video titles and 1 optimized video description for: "${topic}" in ${language}.

Return ONLY valid JSON (no markdown, no backticks):
{
  "titles": ["title1", "title2", "title3", "title4", "title5"],
  "description": "YouTube video description (150-200 words). Start with a hook sentence. Include what viewers will learn. Add 3-5 relevant hashtags at the end."
}

Title rules: SEO-optimized, under 70 characters, mix of curiosity/how-to/list formats, no clickbait.`;

    const raw = await callGemini(prompt, apiKey);
    let parsed;
    try {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match[0]);
    } catch {
      parsed = { titles: [], description: clean(raw) };
    }

    res.json({ success: true, type: 'youtube-titles', data: parsed });

  } catch (error) {
    res.status(500).json({ error: true, message: error.message });
  }
};

// ── 4. SEO Tags ──────────────────────────────────────────────
exports.generateSEOTags = async (req, res) => {
  try {
    const { topic, count = 20, language = 'English', apiKey } = req.body;
    if (!topic) return res.status(400).json({ error: true, message: 'Topic is required.' });

    const prompt = `Generate ${count} highly optimized YouTube SEO tags for a video about: "${topic}" in ${language}.

Return ONLY valid JSON (no markdown, no backticks):
{
  "tags": ["tag1", "tag2", ...],
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "primaryKeyword": "the single most important keyword for this topic"
}

Tag rules:
- Mix short (1-2 word) and long-tail (3-5 word) tags
- Include exact topic keywords, related terms, and synonyms
- Include popular search terms people actually use
- No spaces in hashtags, capitalize each word`;

    const raw = await callGemini(prompt, apiKey);
    let parsed;
    try {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match[0]);
    } catch {
      parsed = { tags: clean(raw).split(',').map(t => t.trim()), hashtags: [], primaryKeyword: topic };
    }

    res.json({ success: true, type: 'youtube-seo', data: parsed });

  } catch (error) {
    res.status(500).json({ error: true, message: error.message });
  }
};

// ── 5. Thumbnail Text Ideas ──────────────────────────────────
exports.generateThumbnailIdeas = async (req, res) => {
  try {
    const { topic, apiKey } = req.body;
    if (!topic) return res.status(400).json({ error: true, message: 'Topic is required.' });

    const prompt = `Generate 5 detailed YouTube thumbnail ideas for a video about: "${topic}".

Return ONLY valid JSON (no markdown, no backticks):
{
  "thumbnails": [
    {
      "concept": "brief concept name",
      "overlayText": "SHORT TEXT FOR THUMBNAIL (max 5 words, high contrast)",
      "visualDescription": "what the background image/scene should show",
      "colorScheme": "recommended colors (e.g. red + white, dark + yellow)",
      "emotion": "the emotion this thumbnail evokes (curiosity, shock, excitement, etc.)"
    }
  ]
}

Make thumbnail ideas bold, click-worthy, and visually specific. Think like a top YouTuber.`;

    const raw = await callGemini(prompt, apiKey);
    let parsed;
    try {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match[0]);
    } catch {
      parsed = { thumbnails: [{ concept: 'Generated Ideas', overlayText: topic, visualDescription: clean(raw), colorScheme: 'Red + White', emotion: 'Curiosity' }] };
    }

    res.json({ success: true, type: 'youtube-thumbnails', data: parsed });

  } catch (error) {
    res.status(500).json({ error: true, message: error.message });
  }
};

// ── 6. YouTube Content Search (Topic Ideas) ──────────────────
exports.searchContentIdeas = async (req, res) => {
  try {
    const { niche, count = 10, apiKey } = req.body;
    if (!niche) return res.status(400).json({ error: true, message: 'Niche is required.' });

    const prompt = `You are a YouTube growth expert. Generate ${count} high-potential YouTube video ideas for the niche: "${niche}".

Return ONLY valid JSON (no markdown, no backticks):
{
  "ideas": [
    {
      "title": "suggested video title",
      "hook": "opening hook sentence for this video",
      "whyItWorks": "one sentence on why this topic performs well",
      "difficulty": "Easy/Medium/Hard",
      "estimatedViews": "potential reach (e.g. 10K-100K, 100K-1M)"
    }
  ]
}

Focus on topics that are: trending, searchable, not over-saturated, good for the niche audience.`;

    const raw = await callGemini(prompt, apiKey);
    let parsed;
    try {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match[0]);
    } catch {
      parsed = { ideas: [{ title: 'Content Ideas', hook: clean(raw), whyItWorks: 'Generated by AI', difficulty: 'Medium', estimatedViews: '10K+' }] };
    }

    res.json({ success: true, type: 'youtube-ideas', data: parsed });

  } catch (error) {
    res.status(500).json({ error: true, message: error.message });
  }
};
