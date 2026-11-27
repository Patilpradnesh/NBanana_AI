const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const userStore = require('../models/userStore');
const providerRegistry = require('../services/ai/ProviderRegistry');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

router.get('/api-keys', authenticate, async (req, res) => {
  try {
    const keys = await userStore.getUserApiKeys(req.user.id);
    const providers = await providerRegistry.getAvailableProviders();
    
    const result = providers.map(p => ({
      id: p.id,
      name: p.name,
      available: p.available,
      hasKey: !!keys[p.id],
      models: p.models
    }));
    
    return success(res, { providers: result });
  } catch (err) {
    logger.error('Get API keys error', { message: err.message });
    return error(res, 'Failed to retrieve API keys.', 500, 'SERVICE_ERROR');
  }
});

router.post('/api-keys', authenticate, async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    
    if (!provider || !apiKey) {
      return error(res, 'Provider and API key are required.', 400, 'VALIDATION_ERROR');
    }
    
    const testProvider = providerRegistry.createProvider(provider, apiKey);
    const test = await testProvider.testConnection();
    
    if (!test.valid) {
      return error(res, `Invalid API key: ${test.error}`, 400, 'INVALID_API_KEY');
    }
    
    await userStore.setUserApiKey(req.user.id, provider, apiKey);
    
    logger.info('User API key saved', { userId: req.user.id, provider });
    
    return success(res, { message: 'API key saved successfully.' });
  } catch (err) {
    logger.error('Save API key error', { message: err.message });
    return error(res, 'Failed to save API key.', 500, 'SERVICE_ERROR');
  }
});

router.delete('/api-keys/:provider', authenticate, async (req, res) => {
  try {
    const { provider } = req.params;
    
    await userStore.deleteUserApiKey(req.user.id, provider);
    
    logger.info('User API key deleted', { userId: req.user.id, provider });
    
    return success(res, { message: 'API key deleted successfully.' });
  } catch (err) {
    logger.error('Delete API key error', { message: err.message });
    return error(res, 'Failed to delete API key.', 500, 'SERVICE_ERROR');
  }
});

router.post('/test-api-key', authenticate, async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    
    if (!provider || !apiKey) {
      return error(res, 'Provider and API key are required.', 400, 'VALIDATION_ERROR');
    }
    
    const testProvider = providerRegistry.createProvider(provider, apiKey);
    const result = await testProvider.testConnection();
    
    return success(res, { valid: result.valid, error: result.error });
  } catch (err) {
    logger.error('Test API key error', { message: err.message });
    return error(res, 'Failed to test API key.', 500, 'SERVICE_ERROR');
  }
});

module.exports = router;