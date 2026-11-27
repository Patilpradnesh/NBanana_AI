const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.generateImage = async (req, res) => {
  try {
    const { prompt, apiKey } = req.body;
    const userPrompt = prompt || "generate the image of dog riding on scooter with remote control ";
    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    const enhancedPrompt = `Create a vivid, detailed, and creative description of this image concept: "${userPrompt}"
    
Describe it as if you're painting a picture with words. Include:
- Visual details and composition
- Colors, lighting, and atmosphere  
- Textures and materials
- Emotions and mood
- Artistic style suggestions

Make it so descriptive that someone could almost see the image just from your words. Use engaging, conversational language without any formatting symbols.`;

    const description = await service.generateText(enhancedPrompt);

    return success(res, `🎨 Here's a creative visualization of your idea:\n\n${description}\n\n💡 Note: I'm currently providing detailed creative descriptions. For actual image generation, you would need access to paid AI image services like DALL-E, Midjourney, or Stable Diffusion.`);

  } catch (err) {
    logger.error('Image controller error', { message: err.message });
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    return error(res, 'Image generation temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
