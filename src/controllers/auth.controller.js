import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config.js";
import {
  sanitizeUser,
  validateRegistrationInput,
  validateLoginInput,
  validateProfileUpdateInput,
} from "../utils/validation.js";

const SALT_ROUNDS = 10;

/**
 * Generate a signed JWT for a given user.
 * @param {object} user - Prisma user row.
 * @returns {string} Signed JWT.
 */
function createToken(user) {
  return jwt.sign({ email: user.email }, JWT_SECRET, {
    subject: user.id,
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * POST /api/register
 * Creates a new user account.
 */
export async function register(req, res, next) {
  try {
    const parsed = validateRegistrationInput(req.body);

    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: parsed.value.email },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "A user with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(parsed.value.password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name: parsed.value.name,
        email: parsed.value.email,
        passwordHash,
      },
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/login
 * Authenticates a user and returns a JWT.
 */
export async function login(req, res, next) {
  try {
    const parsed = validateLoginInput(req.body);

    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.value.email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(parsed.value.password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/profile
 * Returns the authenticated user's profile.
 */
export function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    message: "Profile fetched successfully.",
    user: sanitizeUser(req.user),
  });
}

/**
 * PUT /api/profile
 * Updates the authenticated user's name and/or password.
 */
export async function updateProfile(req, res, next) {
  try {
    const parsed = validateProfileUpdateInput(req.body);

    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error });
    }

    const data = {};

    if (parsed.value.name) {
      data.name = parsed.value.name;
    }

    if (parsed.value.password) {
      data.passwordHash = await bcrypt.hash(parsed.value.password, SALT_ROUNDS);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
}
