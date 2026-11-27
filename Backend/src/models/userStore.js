// Temporary in-memory user store
// Gets replaced with a PostgreSQL database in Phase 3
const { v4: uuidv4 } = require('uuid');
const { encrypt, decrypt } = require('../utils/encryption');

const users = [];

const userStore = {
  async findByEmail(email) {
    if (!email) return null;
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findById(id) {
    if (!id) return null;
    return users.find(u => u.id === id) || null;
  },

  async createUser({ name, email, passwordHash, role = 'user' }) {
    const newUser = {
      id: uuidv4(),
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      createdAt: new Date().toISOString(),
      providers: [],
      encryptedApiKeys: {},
      usage: {
        totalTokens: 0,
        totalRequests: 0,
        totalCost: 0,
        byProvider: {},
        byModel: {}
      }
    };
    users.push(newUser);
    return newUser;
  },

  async updateUser(id, updates) {
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) return null;
    
    const updatedUser = {
      ...users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    // Prevent role escalation via updateUser (use dedicated method)
    if (updates.role !== undefined) {
      delete updatedUser.role;
    }
    
    users[userIndex] = updatedUser;
    return users[userIndex];
  },

  async updateUserRole(id, role) {
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) return null;
    
    if (!['user', 'admin'].includes(role)) {
      throw new Error('Invalid role. Must be "user" or "admin"');
    }
    
    users[userIndex] = {
      ...users[userIndex],
      role,
      updatedAt: new Date().toISOString()
    };
    return users[userIndex];
  },

  async setUserApiKey(userId, provider, apiKey) {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return null;
    
    if (!users[userIndex].encryptedApiKeys) {
      users[userIndex].encryptedApiKeys = {};
    }
    
    users[userIndex].encryptedApiKeys[provider] = encrypt(apiKey);
    users[userIndex].updatedAt = new Date().toISOString();
    return users[userIndex];
  },

  async getUserApiKey(userId, provider) {
    const user = users.find(u => u.id === userId);
    if (!user || !user.encryptedApiKeys || !user.encryptedApiKeys[provider]) {
      return null;
    }
    
    try {
      return decrypt(user.encryptedApiKeys[provider]);
    } catch (err) {
      return null;
    }
  },

  async getUserApiKeys(userId) {
    const user = users.find(u => u.id === userId);
    if (!user || !user.encryptedApiKeys) {
      return {};
    }
    
    const keys = {};
    for (const [provider, encrypted] of Object.entries(user.encryptedApiKeys)) {
      try {
        keys[provider] = decrypt(encrypted);
      } catch (err) {
        keys[provider] = null;
      }
    }
    return keys;
  },

  async deleteUserApiKey(userId, provider) {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return null;
    
    if (users[userIndex].encryptedApiKeys) {
      delete users[userIndex].encryptedApiKeys[provider];
      users[userIndex].updatedAt = new Date().toISOString();
    }
    return users[userIndex];
  },

  async incrementUsage(userId, { tokens = 0, requests = 1, cost = 0, provider, model }) {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return null;
    
    const user = users[userIndex];
    if (!user.usage) {
      user.usage = { totalTokens: 0, totalRequests: 0, totalCost: 0, byProvider: {}, byModel: {} };
    }
    
    user.usage.totalTokens += tokens;
    user.usage.totalRequests += requests;
    user.usage.totalCost += cost;
    
    if (provider) {
      if (!user.usage.byProvider[provider]) {
        user.usage.byProvider[provider] = { tokens: 0, requests: 0, cost: 0 };
      }
      user.usage.byProvider[provider].tokens += tokens;
      user.usage.byProvider[provider].requests += requests;
      user.usage.byProvider[provider].cost += cost;
    }
    
    if (model) {
      if (!user.usage.byModel[model]) {
        user.usage.byModel[model] = { tokens: 0, requests: 0, cost: 0 };
      }
      user.usage.byModel[model].tokens += tokens;
      user.usage.byModel[model].requests += requests;
      user.usage.byModel[model].cost += cost;
    }
    
    user.updatedAt = new Date().toISOString();
    return user.usage;
  },

  async getAllUsers() {
    return [...users];
  },

  async getAllUsersWithUsage() {
    return users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      usage: u.usage || { totalTokens: 0, totalRequests: 0, totalCost: 0, byProvider: {}, byModel: {} }
    }));
  },

  // Helper for testing/debugging
  getAllUsersRaw() {
    return [...users];
  }
};

module.exports = userStore;
