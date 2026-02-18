const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const db = require("./db");
require("dotenv").config();
const User = require("./models/User");
const bcrypt = require("bcrypt");
const logger = require("./utils/logger");
const { sanitizeInput } = require("./middleware/validation");
const userRouter = require("./routes/userRouter");
const productRouter = require("./routes/productRouter");
const orderRouter = require("./routes/orderRouter");
const companyRouter = require("./routes/companyRouter");
const jobRouter = require("./routes/jobRouter");
const donateMoneyRouter = require("./routes/donateMoneyRouter");
const donateProductRouter = require("./routes/donateProductRouter");
const applicantRouter = require("./routes/applicantRouter");
const dashboardRouter = require("./routes/dashboardRouter");
const healthRouter = require("./routes/healthRouter");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(
  cors({
    origin: "http://localhost:3000",
    optionsSuccessStatus: 200,
  })
);

// Global middleware for all routes
app.use(sanitizeInput);

// Routes
app.use("/health", healthRouter);
app.use("/api/users", userRouter);
app.use("/api/products", productRouter);
app.use("/api/orders", orderRouter);
app.use("/api/companies", companyRouter);
app.use("/api/jobs", jobRouter);
app.use("/api/applicants", applicantRouter);
app.use("/api/donate-money", donateMoneyRouter);
app.use("/api/donate-product", donateProductRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reviews", require("./routes/reviewRouter"));

// Function to create default admin user if none exists
const createDefaultAdmin = async () => {
  try {
    const adminCount = await User.countDocuments({ userRole: "ADMIN" });
    
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      const adminUser = new User({
        username: "admin",
        email: "admin@craftculture.com",
        password: hashedPassword,
        userRole: "ADMIN"
      });
      
      await adminUser.save();
      console.log("Default admin user created:");
      console.log("Username: admin");
      console.log("Password: admin123");
      console.log("Email: admin@craftculture.com");
    } else {
      console.log(`Found ${adminCount} admin user(s). Skipping default admin creation.`);
    }
  } catch (error) {
    console.error("Error creating default admin user:", error);
  }
};

// Connect to database and create default admin

// Wait for database connection to be established
db.once('open', async () => {
  logger.info('Database connected successfully');
  await createDefaultAdmin();
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    console.log(`Server running on port ${PORT}`);
  });
});

// Handle connection errors
db.on('error', (err) => {
  logger.error("Database connection error:", err);
  console.error("Database connection error:", err);
});

// Global error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  // Send error response
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Handle 404 errors
app.use((req, res) => {
  logger.warn(`404 - ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});
