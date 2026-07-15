const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'chasma-dev-secret-change-in-production';
const TOKEN_EXPIRY = '7d';

function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}

function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

function signStaffToken(staff) {
  return jwt.sign(
    { id: staff.id, email: staff.email, role: staff.role, type: 'staff' },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

function signCustomerToken(customer) {
  return jwt.sign(
    { id: customer.id, phone: customer.phone, type: 'customer' },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return null;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  signStaffToken,
  signCustomerToken,
  verifyToken,
};
