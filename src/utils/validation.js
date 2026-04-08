import {
  MIN_PASSWORD_LENGTH,
  MAX_NAME_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
} from "../config.js";

/**
 * Basic email format check.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Normalize email to lowercase and trimmed.
 * @param {string} email
 * @returns {string}
 */
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

/**
 * Strip sensitive fields from a user record before sending it to the client.
 * @param {object} user - Prisma user row.
 * @returns {object} Safe user payload.
 */
export function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Validate the body of a `POST /api/register` request.
 * @param {object} input - Raw request body.
 * @returns {{ error?: string, value?: object }}
 */
export function validateRegistrationInput(input) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!name || !email || !password) {
    return { error: "Name, email, and password are required." };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { error: `Name cannot exceed ${MAX_NAME_LENGTH} characters.` };
  }

  if (email.length > MAX_EMAIL_LENGTH || !isValidEmail(email)) {
    return { error: "Please provide a valid email address." };
  }

  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return {
      error: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
    };
  }

  return { value: { name, email, password } };
}

/**
 * Validate the body of a `POST /api/login` request.
 * @param {object} input - Raw request body.
 * @returns {{ error?: string, value?: object }}
 */
export function validateLoginInput(input) {
  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  if (!isValidEmail(email)) {
    return { error: "Please provide a valid email address." };
  }

  return { value: { email, password } };
}

/**
 * Validate the body of a `PUT /api/profile` request.
 * @param {object} input - Raw request body.
 * @returns {{ error?: string, value?: object }}
 */
export function validateProfileUpdateInput(input) {
  const updates = {};

  if (input.name !== undefined) {
    if (typeof input.name !== "string") {
      return { error: "Name must be a string." };
    }

    const name = input.name.trim();

    if (!name) {
      return { error: "Name cannot be empty." };
    }

    if (name.length > MAX_NAME_LENGTH) {
      return { error: `Name cannot exceed ${MAX_NAME_LENGTH} characters.` };
    }

    updates.name = name;
  }

  if (input.password !== undefined) {
    if (typeof input.password !== "string") {
      return { error: "Password must be a string." };
    }

    if (input.password.length < MIN_PASSWORD_LENGTH || input.password.length > MAX_PASSWORD_LENGTH) {
      return {
        error: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      };
    }

    updates.password = input.password;
  }

  if (!Object.keys(updates).length) {
    return { error: "Provide at least one field to update." };
  }

  return { value: updates };
}
