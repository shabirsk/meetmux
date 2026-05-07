const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    console.log('🔍 AUTH DEBUG: Auth middleware called');
    console.log('🔍 AUTH DEBUG: Headers:', req.headers);
    
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      console.log('🔍 AUTH DEBUG: No auth header found');
      return res.status(401).json({ message: "Access denied" });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;

    console.log('🔍 AUTH DEBUG: Token extracted');
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    req.user = decoded;
    
    console.log('🔍 AUTH DEBUG: User authenticated:', req.user.id);
    next();
  } catch (error) {
    console.log('🔍 AUTH DEBUG: Authentication error:', error.message);
    res.status(401).json({ message: "Invalid token" });
  }
};
