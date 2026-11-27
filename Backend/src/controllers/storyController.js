const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.generateStory = async (req, res) => {
  try {
    const { storyText, apiKey } = req.body;
    const promptText = storyText || " give the valid prompt";
    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    const cartoonPrompt = `Help me create a fun cartoon story about: "${promptText}"

Tell me this story in a friendly, engaging way like you're sharing it with friends. Include:
- Interesting characters and what they're like
- What happens in the story
- Fun dialogue and interactions
- A satisfying ending

Make it entertaining and easy to follow. Just tell the story naturally without any special formatting or symbols.`;

    const response = await service.generateText(cartoonPrompt);

    return success(res, response);

  } catch (err) {
    logger.error('Story controller error', { message: err.message });
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    return error(res, 'Story generation temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
