// ALL Gemini API calls go through this service
// Never call GoogleGenerativeAI directly from controllers

const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const logger = require('../utils/logger');

class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey || config.geminiApiKey;
    this.client = new GoogleGenerativeAI(this.apiKey);
    this.defaultModel = 'gemini-1.5-flash';
  }

  async generateText(prompt, options = {}) {
    const {
      model = this.defaultModel,
      maxRetries = 2,
      temperature = 0.7
    } = options;

    let delay = 1500;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const genModel = this.client.getGenerativeModel({ model });
        const result = await genModel.generateContent([prompt]);
        const text = result.response.text();
        return this.cleanText(text);
      } catch (err) {
        logger.warn('Gemini API attempt failed', { attempt, error: err.message });

        if (err.message.includes('API_KEY_INVALID') || err.message.includes('401')) {
          throw new Error('INVALID_API_KEY: Your API key could not be authenticated.');
        }

        if (err.message.includes('429')) {
          throw new Error('RATE_LIMITED: Too many requests. Please wait a moment.');
        }

        if ((err.message.includes('503') || err.message.includes('overloaded')) && attempt < maxRetries) {
          await new Promise(r => setTimeout(r, delay));
          delay *= 1.5;
          continue;
        }

        throw new Error(`AI_SERVICE_ERROR: ${err.message}`);
      }
    }
  }

  async generateWithImage(prompt, imageBuffer, mimeType, options = {}) {
    const { model = 'gemini-1.5-flash' } = options;

    try {
      const genModel = this.client.getGenerativeModel({ model });
      const imagePart = {
        inlineData: {
          data: imageBuffer.toString('base64'),
          mimeType
        }
      };
      const result = await genModel.generateContent([prompt, imagePart]);
      return this.cleanText(result.response.text());
    } catch (err) {
      if (err.message.includes('API_KEY_INVALID')) {
        throw new Error('INVALID_API_KEY: Your API key could not be authenticated.');
      }
      throw new Error(`AI_SERVICE_ERROR: ${err.message}`);
    }
  }

  // Remove markdown formatting from AI responses
  cleanText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
      .trim();
  }
}

// Export a singleton using the server API key
// Controllers can also instantiate with a user-provided key
const geminiService = new GeminiService();
module.exports = { GeminiService, geminiService };
