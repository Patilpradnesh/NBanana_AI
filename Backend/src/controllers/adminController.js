const userStore = require('../models/userStore');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await userStore.getAllUsersWithUsage();
    
    return success(res, {
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        usage: u.usage
      }))
    });
  } catch (err) {
    logger.error('Get all users error', { message: err.message });
    return error(res, 'Failed to retrieve users.', 500, 'SERVICE_ERROR');
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await userStore.findById(userId);
    
    if (!user) {
      return error(res, 'User not found.', 404, 'NOT_FOUND');
    }

    return success(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        usage: user.usage || { totalTokens: 0, totalRequests: 0, totalCost: 0, byProvider: {}, byModel: {} }
      }
    });
  } catch (err) {
    logger.error('Get user by ID error', { message: err.message });
    return error(res, 'Failed to retrieve user.', 500, 'SERVICE_ERROR');
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return error(res, 'Invalid role. Must be "user" or "admin".', 400, 'VALIDATION_ERROR');
    }

    // Prevent self-demotion from admin
    if (userId === req.user.id && role === 'user' && req.user.role === 'admin') {
      const adminCount = (await userStore.getAllUsers()).filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        return error(res, 'Cannot demote the last admin.', 400, 'VALIDATION_ERROR');
      }
    }

    const updatedUser = await userStore.updateUserRole(userId, role);
    
    if (!updatedUser) {
      return error(res, 'User not found.', 404, 'NOT_FOUND');
    }

    logger.info('User role updated', { targetUserId: userId, newRole: role, updatedBy: req.user.id });

    return success(res, {
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (err) {
    logger.error('Update user role error', { message: err.message });
    return error(res, 'Failed to update user role.', 500, 'SERVICE_ERROR');
  }
};

exports.getUsageStats = async (req, res) => {
  try {
    const users = await userStore.getAllUsersWithUsage();
    
    const totalTokens = users.reduce((sum, u) => sum + (u.usage?.totalTokens || 0), 0);
    const totalRequests = users.reduce((sum, u) => sum + (u.usage?.totalRequests || 0), 0);
    const totalCost = users.reduce((sum, u) => sum + (u.usage?.totalCost || 0), 0);
    
    const byProvider = {};
    const byModel = {};
    
    users.forEach(u => {
      if (u.usage?.byProvider) {
        Object.entries(u.usage.byProvider).forEach(([provider, stats]) => {
          if (!byProvider[provider]) byProvider[provider] = { tokens: 0, requests: 0, cost: 0 };
          byProvider[provider].tokens += stats.tokens;
          byProvider[provider].requests += stats.requests;
          byProvider[provider].cost += stats.cost;
        });
      }
      if (u.usage?.byModel) {
        Object.entries(u.usage.byModel).forEach(([model, stats]) => {
          if (!byModel[model]) byModel[model] = { tokens: 0, requests: 0, cost: 0 };
          byModel[model].tokens += stats.tokens;
          byModel[model].requests += stats.requests;
          byModel[model].cost += stats.cost;
        });
      }
    });

    return success(res, {
      summary: {
        totalUsers: users.length,
        totalTokens,
        totalRequests,
        totalCost: parseFloat(totalCost.toFixed(6))
      },
      byProvider,
      byModel,
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        usage: u.usage
      }))
    });
  } catch (err) {
    logger.error('Get usage stats error', { message: err.message });
    return error(res, 'Failed to retrieve usage statistics.', 500, 'SERVICE_ERROR');
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Prevent self-deletion
    if (userId === req.user.id) {
      return error(res, 'Cannot delete your own account.', 400, 'VALIDATION_ERROR');
    }

    const userIndex = (await userStore.getAllUsersRaw()).findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return error(res, 'User not found.', 404, 'NOT_FOUND');
    }

    // Prevent deleting the last admin
    const targetUser = (await userStore.getAllUsersRaw())[userIndex];
    if (targetUser.role === 'admin') {
      const adminCount = (await userStore.getAllUsersRaw()).filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        return error(res, 'Cannot delete the last admin.', 400, 'VALIDATION_ERROR');
      }
    }

    // In a real DB, we'd use a proper delete. For in-memory, we filter.
    // This is a limitation of the in-memory store.
    return error(res, 'User deletion not implemented for in-memory store. Use a database for production.', 501, 'NOT_IMPLEMENTED');
  } catch (err) {
    logger.error('Delete user error', { message: err.message });
    return error(res, 'Failed to delete user.', 500, 'SERVICE_ERROR');
  }
};