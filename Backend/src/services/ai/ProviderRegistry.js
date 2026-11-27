const BaseProvider = require('./providers/BaseProvider');
const GeminiProvider = require('./providers/GeminiProvider');
const OpenAIProvider = require('./providers/OpenAIProvider');
const AnthropicProvider = require('./providers/AnthropicProvider');

class ProviderRegistry {
  constructor() {
    this.providers = new Map();
    this.defaultProvider = 'gemini';
    this._initialized = false;
  }

  initialize(serverApiKeys = {}) {
    if (this._initialized) return;

    // Initialize server-side providers with server API keys
    if (serverApiKeys.gemini || process.env.NANO_BANANA_API_KEY) {
      this.providers.set('gemini', new GeminiProvider(serverApiKeys.gemini || process.env.NANO_BANANA_API_KEY));
    }
    if (serverApiKeys.openai || process.env.OPENAI_API_KEY) {
      this.providers.set('openai', new OpenAIProvider(serverApiKeys.openai || process.env.OPENAI_API_KEY));
    }
    if (serverApiKeys.anthropic || process.env.ANTHROPIC_API_KEY) {
      this.providers.set('anthropic', new AnthropicProvider(serverApiKeys.anthropic || process.env.ANTHROPIC_API_KEY));
    }

    this._initialized = true;
  }

  getProvider(name, userApiKey = null) {
    const providerName = name || this.defaultProvider;
    
    if (userApiKey) {
      return this.createProvider(providerName, userApiKey);
    }

    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Provider "${providerName}" not available. Available: ${Array.from(this.providers.keys()).join(', ')}`);
    }
    return provider;
  }

  createProvider(name, apiKey) {
    switch (name) {
      case 'gemini':
        return new GeminiProvider(apiKey);
      case 'openai':
        return new OpenAIProvider(apiKey);
      case 'anthropic':
        return new AnthropicProvider(apiKey);
      default:
        throw new Error(`Unknown provider: ${name}`);
    }
  }

  async getAvailableProviders() {
    const available = [];
    for (const [name, provider] of this.providers) {
      const test = await provider.testConnection();
      const models = await provider.getModels();
      available.push({
        id: name,
        name: this.formatProviderName(name),
        available: test.valid,
        error: test.error,
        models
      });
    }
    return available;
  }

  async getAllModels() {
    const models = [];
    for (const [name, provider] of this.providers) {
      const test = await provider.testConnection();
      if (test.valid) {
        const providerModels = await provider.getModels();
        providerModels.forEach(m => models.push({ ...m, provider: name }));
      }
    }
    return models;
  }

  formatProviderName(name) {
    const names = {
      'gemini': 'Google Gemini',
      'openai': 'OpenAI',
      'anthropic': 'Anthropic (Claude)'
    };
    return names[name] || name;
  }

  setDefaultProvider(name) {
    if (this.providers.has(name)) {
      this.defaultProvider = name;
    }
  }

  getDefaultProvider() {
    return this.defaultProvider;
  }
}

module.exports = new ProviderRegistry();