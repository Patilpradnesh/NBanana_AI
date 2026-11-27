// All configuration comes from environment variables
// Never hardcode values here

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  geminiApiKey: process.env.NANO_BANANA_API_KEY,
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret-for-nanobanana-change-this-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // Validate required config on startup
  validate() {
    const required = ['NANO_BANANA_API_KEY'];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
};
