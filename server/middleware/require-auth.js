const { verifyToken } = require('./auth-utils');

function getTokenFromHeader(req) {
  const header = req.headers.authorization || '';
  const parts = header.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') return parts[1];
  return null;
}

function requireStaff(req, res, next) {
  const token = getTokenFromHeader(req);
  if (!token) return res.status(401).json({ error: 'Login required.' });
  const payload = verifyToken(token);
  if (!payload || payload.type !== 'staff') {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
  req.staff = payload;
  next();
}

function requireOwner(req, res, next) {
  if (!req.staff || req.staff.role !== 'owner') {
    return res.status(403).json({ error: 'Only the owner account can do this.' });
  }
  next();
}

// Optional customer auth - attaches req.customer if a valid token is present, but doesn't block
function optionalCustomer(req, res, next) {
  const token = getTokenFromHeader(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.type === 'customer') {
      req.customer = payload;
    }
  }
  next();
}

module.exports = { requireStaff, requireOwner, optionalCustomer };
