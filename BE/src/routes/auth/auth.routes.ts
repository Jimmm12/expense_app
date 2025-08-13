import { Router } from "express";
import jwt from "jsonwebtoken";
import { userService } from "@/services/user.service";
import { createRefreshToken, validateRefreshToken } from "@/config/redis/redis";
import { validateEmail, validatePassword, validateName } from "@/utils/validation";
import { authenticateToken, AuthenticatedRequest } from "@/middlewares/auth/auth";

const router = Router();


router.post("/register", async (req, res) => {
  try {
    console.log('📝 Register request received:', {
      body: req.body,
      timestamp: new Date().toISOString()
    });
    
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: "Name, email, and password are required" 
      });
    }

    const nameValidation = validateName(name);
    if (!nameValidation.isValid) {
      return res.status(400).json({ 
        success: false,
        message: nameValidation.message 
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ 
        success: false,
        message: "Please provide a valid email address" 
      });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        success: false,
        message: passwordValidation.message 
      });
    }

    const existingUser = await userService.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ 
        success: false,
        message: "User with this email already exists" 
      });
    }

    console.log('🔍 Starting user creation process...');
    const user = await userService.createUser({ name: name.trim(), email: email.toLowerCase(), password });
    console.log('✅ User created successfully:', user);

    console.log('🔑 Generating tokens...');
    const accessToken = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    
    const refreshToken = await createRefreshToken(user.id);
    console.log('✅ Tokens generated successfully');

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        user,
        accessToken,
        refreshToken,
      }
    });
  } catch (error) {
    console.error('🚨 Register error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      requestBody: req.body
    });
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: "Email and password are required" 
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ 
        success: false,
        message: "Please provide a valid email address" 
      });
    }

    const user = await userService.findUserByEmail(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    const isValidPassword = await userService.verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    const accessToken = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    
    const refreshToken = await createRefreshToken(user.id);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
        accessToken,
        refreshToken,
      }
    });
  } catch (error) {
    console.error('🚨 Login error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      requestBody: { email: req.body.email } 
    });
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ 
        success: false,
        message: "Refresh token is required" 
      });
    }

    const payload = await validateRefreshToken(refreshToken);
    if (!payload || typeof payload !== 'object' || !('userId' in payload)) {
      return res.status(401).json({ 
        success: false,
        message: "Invalid refresh token" 
      });
    }

    const accessToken = jwt.sign(
      { userId: payload.userId }, 
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );

    res.json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken
      }
    });
  } catch (error) {
    console.error('🚨 Refresh token error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      requestBody: req.body
    });
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
});

router.get("/profile", authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    res.json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        user: req.user
      }
    });
  } catch (error) {
    console.error('🚨 Get profile error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id
    });
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
});

router.post("/logout", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      const { redisClient } = require("@/config/redis/redis");
      await redisClient.del(`refresh_token:${refreshToken}`);
    }

    res.json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    console.error('🚨 Logout error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      requestBody: req.body
    });
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
});

export default router;
