import { Router } from "express";
import { expenseService } from "@/services/expense.service";
import { authenticateToken, AuthenticatedRequest } from "@/middlewares/auth/auth";
import { CreateExpenseData } from "@/types/expense.types";

const router = Router();

// Middleware xác thực cho tất cả routes
router.use(authenticateToken);

// Tạo khoản chi mới
router.post("/", async (req: AuthenticatedRequest, res) => {
  try {
    const { category, amount, note, date } = req.body;
    const userId = req.user!.id;

    // Validation
    if (!category || !amount) {
      return res.status(400).json({
        success: false,
        message: "Category and amount are required"
      });
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number"
      });
    }

    if (category.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Category cannot be empty"
      });
    }

    const expenseData = {
      userId,
      category: category.trim(),
      amount,
      note: note?.trim(),
      date: date ? new Date(date) : undefined,
    };

    const expense = await expenseService.createExpense(expenseData);

    // Lấy phân tích ngân sách sau khi tạo chi tiêu
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.status(201).json({
      success: true,
      message: "Expense created successfully",
      data: {
        expense,
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Create expense error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      requestBody: req.body
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Lấy danh sách chi tiêu
router.get("/", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { startDate, endDate, category } = req.query;

    const filter = {
      userId,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      category: category as string,
    };

    const expenses = await expenseService.getExpenses(filter);

    res.json({
      success: true,
      message: "Expenses retrieved successfully",
      data: {
        expenses,
        count: expenses.length,
      }
    });
  } catch (error) {
    console.error('🚨 Get expenses error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      query: req.query
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Lấy chi tiêu theo ID
router.get("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const expenseId = parseInt(req.params.id);

    if (isNaN(expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID"
      });
    }

    const expense = await expenseService.getExpenseById(expenseId, userId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.json({
      success: true,
      message: "Expense retrieved successfully",
      data: { expense }
    });
  } catch (error) {
    console.error('🚨 Get expense by ID error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      expenseId: req.params.id
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Cập nhật chi tiêu
router.put("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const expenseId = parseInt(req.params.id);
    const { category, amount, note, date } = req.body;

    if (isNaN(expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID"
      });
    }

    // Kiểm tra expense tồn tại
    const existingExpense = await expenseService.getExpenseById(expenseId, userId);
    if (!existingExpense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    // Validation cho dữ liệu cập nhật
    const updateData: any = {};
    
    if (category !== undefined) {
      if (typeof category !== 'string' || category.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Category must be a non-empty string"
        });
      }
      updateData.category = category.trim();
    }

    if (amount !== undefined) {
      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a positive number"
        });
      }
      updateData.amount = amount;
    }

    if (note !== undefined) {
      updateData.note = note?.trim();
    }

    if (date !== undefined) {
      updateData.date = new Date(date);
    }

    const updatedExpense = await expenseService.updateExpense(expenseId, userId, updateData);

    // Lấy phân tích ngân sách sau khi cập nhật
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.json({
      success: true,
      message: "Expense updated successfully",
      data: {
        expense: updatedExpense,
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Update expense error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      expenseId: req.params.id,
      requestBody: req.body
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Xóa chi tiêu
router.delete("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const expenseId = parseInt(req.params.id);

    if (isNaN(expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID"
      });
    }

    // Kiểm tra expense tồn tại
    const existingExpense = await expenseService.getExpenseById(expenseId, userId);
    if (!existingExpense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    await expenseService.deleteExpense(expenseId, userId);

    // Lấy phân tích ngân sách sau khi xóa
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.json({
      success: true,
      message: "Expense deleted successfully",
      data: {
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Delete expense error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      expenseId: req.params.id
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Lấy danh sách categories
router.get("/metadata/categories", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const categories = await expenseService.getExpenseCategories(userId);

    res.json({
      success: true,
      message: "Categories retrieved successfully",
      data: { categories }
    });
  } catch (error) {
    console.error('🚨 Get categories error:', {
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

// Phân tích ngân sách và cảnh báo
router.get("/analysis/budget", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { startDate, endDate } = req.query;

    const analysis = await expenseService.getBudgetAnalysis(
      userId,
      startDate ? new Date(startDate as string) : undefined,
      endDate ? new Date(endDate as string) : undefined
    );

    res.json({
      success: true,
      message: "Budget analysis retrieved successfully",
      data: analysis
    });
  } catch (error) {
    console.error('🚨 Budget analysis error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      query: req.query
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Thống kê chi tiêu
router.get("/analysis/statistics", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { startDate, endDate } = req.query;

    const statistics = await expenseService.getExpenseStatistics(
      userId,
      startDate ? new Date(startDate as string) : undefined,
      endDate ? new Date(endDate as string) : undefined
    );

    res.json({
      success: true,
      message: "Expense statistics retrieved successfully",
      data: statistics
    });
  } catch (error) {
    console.error('🚨 Expense statistics error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      query: req.query
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

export default router;
