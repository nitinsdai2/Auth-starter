import "dotenv/config";

export const PORT = Number(process.env.PORT) || 3001;
export const JWT_SECRET = process.env.JWT_SECRET || "development-jwt-secret-change-me";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export const MIN_PASSWORD_LENGTH = 6;
export const MAX_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 120;
export const MAX_PASSWORD_LENGTH = 128;
