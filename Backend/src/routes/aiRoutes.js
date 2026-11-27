const express = require('express');
const router = express.Router();
const providerRegistry = require('../services/ai/ProviderRegistry');
const { authenticate } = require('../middleware/authenticate');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

router.get('/providers', authenticate, async (req, res) => {
  try {
    const providers = await providerRegistry.getAvailableProviders();
    return success(res, { providers });
  } catch (err) {
    logger.error('Get providers error', { message: err.message });
    return error(res, 'Failed to retrieve providers.', 500, 'SERVICE_ERROR');
  }
});

router.get('/models', authenticate, async (req, res) => {
  try {
    const models = await providerRegistry.getAllModels();
    return success(res, { models });
  } catch (err) {
    logger.error('Get models error', { message: err.message });
    return error(res, 'Failed to retrieve models.', 500, 'SERVICE_ERROR');
  }
});

router.post('/test-provider', authenticate, async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    
    if (!provider) {
      return error(res, 'Provider name is required.', 400, 'VALIDATION_ERROR');
    }

    const testProvider = providerRegistry.createProvider(provider, apiKey);
    const result = await testProvider.testConnection();
    
    return success(res, { valid: result.valid, error: result.error });
  } catch (err) {
    logger.error('Test provider error', { message: err.message });
    return error(res, 'Failed to test provider.', 500, 'SERVICE_ERROR');
  }
});

module.exports = router;