import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    req.user = verified; // contains { id, email }
    next();
  } catch (error) {
    return res.status(403).json({ success: false, error: 'Invalid or expired token.' });
  }
}
