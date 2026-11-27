const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.generateAd = async (req, res) => {
  try {
    const { brand, product, apiKey } = req.body;
    const brandName = brand;
    const productType = product;
    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    const adPrompt = `Help me create a marketing campaign for: ${productType || 'this product'} ${brandName ? 'from ' + brandName : ''}

Create an engaging advertisement that includes:
- A catchy headline that grabs attention
- Key benefits and features
- Who this product is perfect for
- A strong call-to-action

Write it in a conversational, persuasive style like you're explaining why someone should try this product. Keep it natural and engaging without any special formatting.`;

    const response = await service.generateText(adPrompt);

    return success(res, response);

  } catch (err) {
    logger.error('Ad controller error', { message: err.message });
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    return error(res, 'Ad generation temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
