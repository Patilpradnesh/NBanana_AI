const providerRegistry = require('../services/ai/ProviderRegistry');
const userStore = require('../models/userStore');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.chat = async (req, res) => {
  try {
    const { message, provider, model, apiKey } = req.body;

    const aiProvider = providerRegistry.getProvider(provider, apiKey);
    const selectedModel = model || aiProvider.defaultModel;

    const prompt = `You are a helpful AI assistant called NanoBanana. Respond naturally and conversationally to: ${message}
    
Be clear, friendly, and helpful. Do not use markdown formatting.`;

    const result = await aiProvider.generateText(prompt, { model: selectedModel });

    // Track usage
    await userStore.incrementUsage(req.user.id, {
      tokens: result.usage?.totalTokens || 0,
      requests: 1,
      cost: aiProvider.calculateCost(result.usage?.promptTokens || 0, result.usage?.completionTokens || 0, selectedModel),
      provider: provider || 'gemini',
      model: selectedModel
    });

    return success(res, { type: 'chat', content: result.text, model: selectedModel, provider: provider || 'gemini' });

  } catch (err) {
    logger.error('Chat controller error', { message: err.message });
    
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    if (err.message.startsWith('RATE_LIMITED')) {
      return error(res, 'Too many requests. Please wait a moment and try again.', 429, 'RATE_LIMITED');
    }
    if (err.message.includes('not available') || err.message.includes('Unknown provider')) {
      return error(res, err.message, 400, 'INVALID_PROVIDER');
    }
    if (err.message.includes('not yet configured')) {
      return error(res, 'This AI provider is not configured. Please select another provider or add your API key in settings.', 501, 'PROVIDER_NOT_CONFIGURED');
    }
    return error(res, 'The AI service is temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
