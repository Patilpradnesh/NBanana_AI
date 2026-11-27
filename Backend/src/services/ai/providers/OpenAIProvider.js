const BaseProvider = require('./BaseProvider');

class OpenAIProvider extends BaseProvider {
  constructor(apiKey = null) {
    super(apiKey);
    this.defaultModel = 'gpt-4o-mini';
  }

  async generateText(prompt, options = {}) {
    throw new Error('OpenAI provider not yet configured. Please provide an OpenAI API key.');
  }

  async generateTextStream(prompt, options = {}) {
    throw new Error('OpenAI provider not yet configured. Please provide an OpenAI API key.');
  }

  async testConnection() {
    if (!this.apiKey && !process.env.OPENAI_API_KEY) {
      return { valid: false, error: 'OpenAI API key not configured' };
    }
    return { valid: true };
  }

  async getModels() {
    return [
      { id: 'gpt-4o', name: 'GPT-4o', capabilities: ['text', 'vision'] },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', capabilities: ['text', 'vision'] },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', capabilities: ['text', 'vision'] },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', capabilities: ['text'] }
    ];
  }

  calculateCost(promptTokens, completionTokens, model) {
    const pricing = {
      'gpt-4o': { input: 5.00, output: 15.00 },
      'gpt-4o-mini': { input: 0.15, output: 0.60 },
      'gpt-4-turbo': { input: 10.00, output: 30.00 },
      'gpt-3.5-turbo': { input: 0.50, output: 1.50 }
    };
    
    const rates = pricing[model] || pricing['gpt-4o-mini'];
    return ((promptTokens / 1000000) * rates.input) + ((completionTokens / 1000000) * rates.output);
  }
}

module.exports = OpenAIProvider;