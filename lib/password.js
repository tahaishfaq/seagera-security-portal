import bcrypt from "bcryptjs";

const ROUNDS = 12;

/** @param {string} plain */
export async function hashPassword(plain) {
  return bcrypt.hash(plain, ROUNDS);
}

/** @param {string} plain @param {string} hash */
export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
