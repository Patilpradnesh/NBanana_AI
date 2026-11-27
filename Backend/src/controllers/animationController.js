const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.generateAnimation = async (req, res) => {
  try {
    const { prompt, apiKey } = req.body;
    const userPrompt = prompt || "generate random animation of shavlean samurai with katana blead ";
    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    const animationPrompt = `Help me create an animation concept for: "${userPrompt}"

Describe this animation in a friendly, conversational way. Include:
- What the animation would look like
- How characters would move and interact
- The overall style and mood
- Duration and key scenes

Talk about it like you're explaining an exciting animation idea to a friend. Keep it simple and engaging without any special formatting.`;

    const response = await service.generateText(animationPrompt);

    return success(res, response);

  } catch (err) {
    logger.error('Animation controller error', { message: err.message });
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    return error(res, 'Animation generation temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
