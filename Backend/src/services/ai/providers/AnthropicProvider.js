const BaseProvider = require('./BaseProvider');

class AnthropicProvider extends BaseProvider {
  constructor(apiKey = null) {
    super(apiKey);
    this.defaultModel = 'claude-3-5-sonnet-20241022';
  }

  async generateText(prompt, options = {}) {
    throw new Error('Anthropic provider not yet configured. Please provide an Anthropic API key.');
  }

  async generateTextStream(prompt, options = {}) {
    throw new Error('Anthropic provider not yet configured. Please provide an Anthropic API key.');
  }

  async testConnection() {
    if (!this.apiKey && !process.env.ANTHROPIC_API_KEY) {
      return { valid: false, error: 'Anthropic API key not configured' };
    }
    return { valid: true };
  }

  async getModels() {
    return [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', capabilities: ['text', 'vision'] },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', capabilities: ['text', 'vision'] },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', capabilities: ['text', 'vision'] },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', capabilities: ['text', 'vision'] },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', capabilities: ['text', 'vision'] }
    ];
  }

  calculateCost(promptTokens, completionTokens, model) {
    const pricing = {
      'claude-3-5-sonnet-20241022': { input: 3.00, output: 15.00 },
      'claude-3-5-haiku-20241022': { input: 0.80, output: 4.00 },
      'claude-3-opus-20240229': { input: 15.00, output: 75.00 },
      'claude-3-sonnet-20240229': { input: 3.00, output: 15.00 },
      'claude-3-haiku-20240307': { input: 0.25, output: 1.25 }
    };
    
    const rates = pricing[model] || pricing['claude-3-5-sonnet-20241022'];
    return ((promptTokens / 1000000) * rates.input) + ((completionTokens / 1000000) * rates.output);
  }
}

module.exports = AnthropicProvider;