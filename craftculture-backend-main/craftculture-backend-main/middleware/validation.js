const xss = require('xss');

// XSS sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Sanitize query parameters
  if (req.query) {
    for (const key in req.query) {
      if (typeof req.query[key] === 'string') {
        req.query[key] = xss(req.query[key]);
      }
    }
  }
  
  // Sanitize body parameters
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = xss(req.body[key]);
      }
    }
  }
  
  // Sanitize URL parameters
  if (req.params) {
    for (const key in req.params) {
      if (typeof req.params[key] === 'string') {
        req.params[key] = xss(req.params[key]);
      }
    }
  }
  
  next();
};

// Validation middleware for common fields
const validateUserInput = (req, res, next) => {
  const { username, email, password } = req.body;
  
  // Username validation
  if (username) {
    if (typeof username !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Username must be a string' 
      });
    }
    
    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username must be between 3 and 50 characters' 
      });
    }
  }
  
  // Email validation
  if (email) {
    if (typeof email !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Email must be a string' 
      });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format' 
      });
    }
  }
  
  // Password validation
  if (password) {
    if (typeof password !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be a string' 
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters long' 
      });
    }
  }
  
  next();
};

// Validation middleware for product input
const validateProductInput = (req, res, next) => {
  const { name, price, quantity, category } = req.body;
  
  // Name validation
  if (name) {
    if (typeof name !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Product name must be a string' 
      });
    }
    
    if (name.length > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Product name must be less than 100 characters' 
      });
    }
  }
  
  // Price validation
  if (price !== undefined) {
    if (typeof price !== 'number') {
      return res.status(400).json({ 
        success: false, 
        message: 'Price must be a number' 
      });
    }
    
    if (price <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Price must be greater than 0' 
      });
    }
  }
  
  // Quantity validation
  if (quantity !== undefined) {
    if (typeof quantity !== 'number') {
      return res.status(400).json({ 
        success: false, 
        message: 'Quantity must be a number' 
      });
    }
    
    if (quantity < 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Quantity cannot be negative' 
      });
    }
  }
  
  // Category validation
  if (category) {
    if (typeof category !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Category must be a string' 
      });
    }
    
    const validCategories = [
      "Frames", "Wall Hanging", "Bag", "Pen Stand", 
      "Jewellery", "Diyas", "Bottle Art"
    ];
    
    if (!validCategories.includes(category)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid category' 
      });
    }
  }
  
  next();
};

module.exports = {
  sanitizeInput,
  validateUserInput,
  validateProductInput
};