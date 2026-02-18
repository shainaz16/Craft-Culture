const express = require("express");
const mongoose = require("mongoose");
const logger = require("../utils/logger");
const router = express.Router();

// Health check endpoint
router.get("/", async (req, res) => {
  try {
    const healthCheck = {
      uptime: process.uptime(),
      message: "OK",
      timestamp: Date.now(),
      database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
      environment: process.env.NODE_ENV || "development"
    };

    res.status(200).json({
      success: true,
      data: healthCheck
    });
  } catch (error) {
    logger.error("Health check failed:", error);
    res.status(503).json({
      success: false,
      message: "Service Unavailable",
      error: error.message
    });
  }
});

// Detailed health check endpoint
router.get("/detailed", async (req, res) => {
  try {
    const detailedHealth = {
      uptime: process.uptime(),
      timestamp: Date.now(),
      environment: process.env.NODE_ENV || "development",
      nodeVersion: process.version,
      memory: {
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + " MB",
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + " MB",
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + " MB",
        external: Math.round(process.memoryUsage().external / 1024 / 1024) + " MB"
      },
      database: {
        status: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        name: mongoose.connection.name
      },
      system: {
        platform: process.platform,
        arch: process.arch,
        pid: process.pid
      }
    };

    const statusCode = mongoose.connection.readyState === 1 ? 200 : 503;
    
    res.status(statusCode).json({
      success: mongoose.connection.readyState === 1,
      data: detailedHealth
    });
  } catch (error) {
    logger.error("Detailed health check failed:", error);
    res.status(503).json({
      success: false,
      message: "Service Unavailable",
      error: error.message
    });
  }
});

// Database connection health check
router.get("/database", async (req, res) => {
  try {
    const dbStatus = {
      connected: mongoose.connection.readyState === 1,
      connecting: mongoose.connection.readyState === 2,
      disconnecting: mongoose.connection.readyState === 3,
      disconnected: mongoose.connection.readyState === 0,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name,
      models: Object.keys(mongoose.models).length
    };

    const statusCode = dbStatus.connected ? 200 : 503;
    
    res.status(statusCode).json({
      success: dbStatus.connected,
      data: dbStatus
    });
  } catch (error) {
    logger.error("Database health check failed:", error);
    res.status(503).json({
      success: false,
      message: "Database Unavailable",
      error: error.message
    });
  }
});

module.exports = router;