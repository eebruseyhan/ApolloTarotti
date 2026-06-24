const jwt = require('jsonwebtoken');
const prisma = require('../Database/db');

/**
 * Middleware to protect routes and verify JWT.
 * Attaches the authenticated user to the request object.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract the token: "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from DB (excluding sensitive password field)
      const user = await prisma.users.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          fullname: true,
          email: true,
          role: true,
        },
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Yetkisiz erişim: Kullanıcı bulunamadı.',
        });
      }

      // Inject the user into the request context
      req.user = user;
      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error);
      return res.status(401).json({
        success: false,
        message: 'Yetkisiz erişim: Geçersiz veya süresi dolmuş token.',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Yetkisiz erişim: Kimlik doğrulama tokenı eksik.',
    });
  }
};

/**
 * Middleware to restrict access based on user roles (e.g. "customer", "admin").
 * 
 * @param {...string} roles - List of allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Erişim engellendi: Bu işlem için '${roles.join(', ')}' yetkisi gereklidir.`,
      });
    }
    return next();
  };
};

module.exports = { protect, authorize };
