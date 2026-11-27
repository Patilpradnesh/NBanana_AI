const authService = require('../services/authService');
const userStore = require('../models/userStore');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

// Cookie options helper
const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd, // True in production, false in development
    sameSite: isProd ? 'none' : 'lax', // Support cross-origin cookies in dev/prod
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate inputs
    if (!name || !email || !password) {
      return error(res, 'Name, email, and password are required.', 400, 'VALIDATION_ERROR');
    }

    if (password.length < 8) {
      return error(res, 'Password must be at least 8 characters long.', 400, 'VALIDATION_ERROR');
    }

    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return error(res, 'Invalid email format.', 400, 'VALIDATION_ERROR');
    }

    // 2. Check if user already exists
    const existingUser = await userStore.findByEmail(email);
    if (existingUser) {
      return error(res, 'Email is already registered.', 400, 'EMAIL_ALREADY_EXISTS');
    }

    // 3. Hash password
    const passwordHash = await authService.hashPassword(password);

    // 4. Create user (default role: 'user')
    const user = await userStore.createUser({ name, email, passwordHash });

    // 5. Generate token & set cookie
    const token = authService.generateToken(user.id, user.role);
    res.cookie('nb_token', token, getCookieOptions());

    logger.info('User registered successfully', { userId: user.id });

    return success(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    }, 201);

  } catch (err) {
    logger.error('Registration controller error', { message: err.message });
    return error(res, 'An error occurred during registration. Please try again.', 500, 'SERVICE_ERROR');
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      return error(res, 'Email and password are required.', 400, 'VALIDATION_ERROR');
    }

    // 2. Find user
    const user = await userStore.findByEmail(email);
    if (!user) {
      // Use generic error for security (timing attack / enumeration prevention)
      return error(res, 'Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    // 3. Verify password
    const isPasswordValid = await authService.verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return error(res, 'Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    // 4. Generate token & set cookie
    const token = authService.generateToken(user.id, user.role);
    res.cookie('nb_token', token, getCookieOptions());

    logger.info('User logged in successfully', { userId: user.id });

    return success(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });

  } catch (err) {
    logger.error('Login controller error', { message: err.message });
    return error(res, 'An error occurred during login. Please try again.', 500, 'SERVICE_ERROR');
  }
};

exports.logout = async (req, res) => {
  try {
    res.clearCookie('nb_token', getCookieOptions());
    return success(res, { message: 'Logged out successfully.' });
  } catch (err) {
    logger.error('Logout controller error', { message: err.message });
    return error(res, 'An error occurred during logout.', 500, 'SERVICE_ERROR');
  }
};

exports.getMe = async (req, res) => {
  // Protect middleware attaches req.user
  return success(res, { user: req.user });
};

exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return error(res, 'Name cannot be empty.', 400, 'VALIDATION_ERROR');
    }

    const updatedUser = await userStore.updateUser(req.user.id, { name: name.trim() });
    if (!updatedUser) {
      return error(res, 'User not found.', 404, 'NOT_FOUND');
    }

    // Update req.user for consistency
    req.user.name = updatedUser.name;

    logger.info('User profile updated', { userId: req.user.id });

    return success(res, {
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email
      }
    });

  } catch (err) {
    logger.error('Update profile error', { message: err.message });
    return error(res, 'An error occurred updating the profile.', 500, 'SERVICE_ERROR');
  }
};
