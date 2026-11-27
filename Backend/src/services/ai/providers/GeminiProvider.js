const BaseProvider = require('./BaseProvider');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../../../utils/logger');

class GeminiProvider extends BaseProvider {
  constructor(apiKey = null) {
    super(apiKey);
    this.client = new GoogleGenerativeAI(this.apiKey || process.env.NANO_BANANA_API_KEY);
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
        
        const usage = {
          promptTokens: this.estimateTokens(prompt),
          completionTokens: this.estimateTokens(text),
          totalTokens: this.estimateTokens(prompt) + this.estimateTokens(text)
        };

        return {
          text: this.cleanText(text),
          usage
        };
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
      const text = result.response.text();
      
      const usage = {
        promptTokens: this.estimateTokens(prompt),
        completionTokens: this.estimateTokens(text),
        totalTokens: this.estimateTokens(prompt) + this.estimateTokens(text)
      };

      return {
        text: this.cleanText(text),
        usage
      };
    } catch (err) {
      if (err.message.includes('API_KEY_INVALID')) {
        throw new Error('INVALID_API_KEY: Your API key could not be authenticated.');
      }
      throw new Error(`AI_SERVICE_ERROR: ${err.message}`);
    }
  }

  async *generateTextStream(prompt, options = {}) {
    const { model = this.defaultModel } = options;
    const genModel = this.client.getGenerativeModel({ model });
    
    const result = await genModel.generateContentStream([prompt]);
    
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        yield this.cleanText(text);
      }
    }
  }

  async testConnection() {
    try {
      const genModel = this.client.getGenerativeModel({ model: this.defaultModel });
      await genModel.generateContent(['Test connection']);
      return { valid: true };
    } catch (err) {
      if (err.message.includes('API_KEY_INVALID') || err.message.includes('401')) {
        return { valid: false, error: 'Invalid API key' };
      }
      return { valid: false, error: err.message };
    }
  }

  async getModels() {
    return [
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', capabilities: ['text', 'vision'] },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', capabilities: ['text', 'vision'] },
      { id: 'gemini-1.0-pro', name: 'Gemini 1.0 Pro', capabilities: ['text'] }
    ];
  }

  calculateCost(promptTokens, completionTokens, model) {
    const pricing = {
      'gemini-1.5-flash': { input: 0.075, output: 0.30 },
      'gemini-1.5-pro': { input: 3.50, output: 10.50 },
      'gemini-1.0-pro': { input: 0.50, output: 1.50 }
    };
    
    const rates = pricing[model] || pricing['gemini-1.5-flash'];
    return ((promptTokens / 1000000) * rates.input) + ((completionTokens / 1000000) * rates.output);
  }

  cleanText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
      .trim();
  }
}

module.exports = GeminiProvider;