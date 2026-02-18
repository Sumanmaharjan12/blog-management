const jwt = require('jsonwebtoken');
const { TOKENS, MESSAGES } = require('../constants');

const authenticate = (req, res, next) => {
  // console.log('AUTHENTICATE MIDDLEWARE CALLED');
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('No token or wrong header!');
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, TOKENS.JWT_SECRET);
    req.user = { _id: decoded.userId, role: decoded.role };
    // console.log('Token verified:', decoded);
    next();
  } catch (err) {
    console.log('Token verification failed!');
    return res.status(401).json({ message: 'Unauthorized' });
  }
};



module.exports = authenticate;
