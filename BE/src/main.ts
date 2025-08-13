import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { redisClient } from "@/config/redis/redis";
import authRoutes from "@/routes/auth/auth.routes";
import expenseRoutes from "@/routes/expense/expense.routes";
import incomeRoutes from "@/routes/income/income.routes";
// import { requestLogger, errorLogger } from "@/middlewares/logging/logger";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


// app.use(requestLogger);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/incomes", incomeRoutes);


// app.use(errorLogger);

app.use((req, res) => {
  console.log(`🔍 404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

const PORT = process.env.PORT || 8000;

const testRedisConnection = async () => {
  try {
    await redisClient.ping();
    console.log('✅ Redis connected successfully');
  } catch (err) {
    console.error('❌ Redis connection failed:', err);
    throw err;
  }
};

// Start server
const startServer = async () => {
  try {
    // Test Redis connection
    await testRedisConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
