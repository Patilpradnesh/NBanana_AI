class BaseProvider {
  constructor(apiKey = null) {
    if (new.target === BaseProvider) {
      throw new Error('BaseProvider is abstract. Extend it instead.');
    }
    this.apiKey = apiKey;
  }

  /**
   * Generate text completion
   * @param {string} prompt - The prompt to send
   * @param {object} options - Optional parameters (temperature, maxTokens, etc.)
   * @returns {Promise<{text: string, usage: {promptTokens: number, completionTokens: number, totalTokens: number}}>}
   */
  async generateText(prompt, options = {}) {
    throw new Error('generateText() must be implemented by subclass');
  }

  /**
   * Generate streaming text completion
   * @param {string} prompt - The prompt to send
   * @param {object} options - Optional parameters
   * @returns {AsyncGenerator<string, void, unknown>}
   */
  async *generateTextStream(prompt, options = {}) {
    throw new Error('generateTextStream() must be implemented by subclass');
  }

  /**
   * Test if the provider is configured and working
   * @returns {Promise<{valid: boolean, error?: string}>}
   */
  async testConnection() {
    throw new Error('testConnection() must be implemented by subclass');
  }

  /**
   * Get available models for this provider
   * @returns {Promise<Array<{id: string, name: string, capabilities: string[]}>>}
   */
  async getModels() {
    throw new Error('getModels() must be implemented by subclass');
  }

  /**
   * Estimate token count for a prompt
   * @param {string} text 
   * @returns {number}
   */
  estimateTokens(text) {
    return Math.ceil(text.length / 4);
  }

  /**
   * Calculate cost for usage
   * @param {number} promptTokens 
   * @param {number} completionTokens 
   * @param {string} model 
   * @returns {number}
   */
  calculateCost(promptTokens, completionTokens, model) {
    return 0;
  }
}

module.exports = BaseProvider;