const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.transformPhoto = async (req, res) => {
  try {
    const photoDescription = req.body.description || "Transform this photo";
    const timeEra = req.body.era || "Victorian era";
    const style = req.body.style || "vintage";
    const apiKey = req.body.apiKey;

    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    if (req.file) {
      const imageBuffer = req.file.buffer;
      const mimeType = req.file.mimetype;

      const analysisPrompt = `You are a photo analysis and transformation AI. Analyze this image and create a detailed description for transforming it based on: "${photoDescription}" in ${timeEra} style with ${style} characteristics.

Provide a comprehensive analysis that includes:
- Detailed description of current image elements
- How to transform clothing and appearance for the era
- Background and setting modifications needed
- Lighting and mood adjustments for authenticity
- Color palette appropriate for the time period
- Artistic style techniques for ${style} appearance

Focus specifically on photo transformation and historical accuracy. If the user requests variations or modifications, build upon previous transformation concepts in our conversation.

Format as a detailed transformation description.`;

      const detailedPrompt = await service.generateWithImage(analysisPrompt, imageBuffer, mimeType);

      const transformPrompt = `Based on the uploaded image, create a comprehensive transformation guide for ${timeEra} ${style} style:

${detailedPrompt}

Now provide specific instructions for how this transformation would be achieved:

1. CLOTHING & FASHION:
- What period-appropriate clothing would replace current items
- Specific garments, accessories, and styling for ${timeEra}
- Color palette and fabric choices authentic to the era

2. HAIRSTYLE & MAKEUP:
- Period-appropriate hairstyling for ${timeEra}
- Makeup trends and techniques of that time
- Facial hair styles if applicable

3. BACKGROUND & SETTING:
- Environment that matches ${timeEra}
- Architecture, furniture, and decorative elements
- Lighting style typical of the period

4. ARTISTIC STYLE:
- ${style} characteristics and techniques
- Color grading and visual effects
- Overall aesthetic approach

Make this transformation guide detailed and practical, as if someone could use it to recreate the look.`;

      const cleanGuide = await service.generateText(transformPrompt);

      return success(res, {
        message: `📸 Based on your uploaded photo, here's your detailed ${timeEra} ${style} transformation guide:\n\n${cleanGuide}\n\n💡 Note: I can provide expert transformation analysis and detailed guides. For actual photo editing, you would need image editing software or paid AI transformation services.`,
        originalAnalysis: detailedPrompt,
        transformationGuide: cleanGuide,
        targetEra: timeEra,
        targetStyle: style,
        note: "Professional transformation analysis completed"
      });

    } else {
      const textPrompt = `Help me transform a photo with this description: "${photoDescription}"

Transform it into ${timeEra} style with ${style} characteristics.

Describe how this transformation would look in a friendly, conversational way. Talk about:
- How the clothing and appearance would change
- What the background and setting would look like  
- The colors and lighting of that time period
- The overall mood and feel

Explain it like you're helping someone visualize their photo in a different time period. Keep it simple and engaging without any special formatting.`;

      const response = await service.generateText(textPrompt);

      return success(res, {
        message: response,
        note: "Text-only transformation (no image uploaded)"
      });
    }

  } catch (err) {
    logger.error('Transform controller error', { message: err.message });
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    return error(res, 'Photo transformation temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
