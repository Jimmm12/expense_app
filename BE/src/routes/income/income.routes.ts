import { Router } from "express";
import { incomeService } from "@/services/income.service";
import { expenseService } from "@/services/expense.service";
import { authenticateToken, AuthenticatedRequest } from "@/middlewares/auth/auth";
import { CreateIncomeData } from "@/types/income.types";

const router = Router();

// Middleware xác thực cho tất cả routes
router.use(authenticateToken);

// Tạo khoản thu mới
router.post("/", async (req: AuthenticatedRequest, res) => {
  try {
    const { amount, type, date } = req.body;
    const userId = req.user!.id;

    // Validation
    if (!amount || !type) {
      return res.status(400).json({
        success: false,
        message: "Amount and type are required"
      });
    }

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number"
      });
    }

    if (type.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Type cannot be empty"
      });
    }

    const incomeData = {
      userId,
      amount,
      type: type.trim(),
      date: date ? new Date(date) : undefined,
    };

    const income = await incomeService.createIncome(incomeData);

    // Lấy phân tích ngân sách sau khi thêm thu nhập
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.status(201).json({
      success: true,
      message: "Income created successfully",
      data: {
        income,
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Create income error:', {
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

// Lấy danh sách thu nhập
router.get("/", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { startDate, endDate, type } = req.query;

    const filter = {
      userId,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      type: type as string,
    };

    const incomes = await incomeService.getIncomes(filter);

    res.json({
      success: true,
      message: "Incomes retrieved successfully",
      data: {
        incomes,
        count: incomes.length,
      }
    });
  } catch (error) {
    console.error('🚨 Get incomes error:', {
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

// Lấy thu nhập theo ID
router.get("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const incomeId = parseInt(req.params.id);

    if (isNaN(incomeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid income ID"
      });
    }

    const income = await incomeService.getIncomeById(incomeId, userId);

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income not found"
      });
    }

    res.json({
      success: true,
      message: "Income retrieved successfully",
      data: { income }
    });
  } catch (error) {
    console.error('🚨 Get income by ID error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      incomeId: req.params.id
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Cập nhật thu nhập
router.put("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const incomeId = parseInt(req.params.id);
    const { amount, type, date } = req.body;

    if (isNaN(incomeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid income ID"
      });
    }

    // Kiểm tra income tồn tại
    const existingIncome = await incomeService.getIncomeById(incomeId, userId);
    if (!existingIncome) {
      return res.status(404).json({
        success: false,
        message: "Income not found"
      });
    }

    // Validation cho dữ liệu cập nhật
    const updateData: any = {};
    
    if (amount !== undefined) {
      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a positive number"
        });
      }
      updateData.amount = amount;
    }

    if (type !== undefined) {
      if (typeof type !== 'string' || type.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Type must be a non-empty string"
        });
      }
      updateData.type = type.trim();
    }

    if (date !== undefined) {
      updateData.date = new Date(date);
    }

    const updatedIncome = await incomeService.updateIncome(incomeId, userId, updateData);

    // Lấy phân tích ngân sách sau khi cập nhật
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.json({
      success: true,
      message: "Income updated successfully",
      data: {
        income: updatedIncome,
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Update income error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      incomeId: req.params.id,
      requestBody: req.body
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Xóa thu nhập
router.delete("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const incomeId = parseInt(req.params.id);

    if (isNaN(incomeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid income ID"
      });
    }

    // Kiểm tra income tồn tại
    const existingIncome = await incomeService.getIncomeById(incomeId, userId);
    if (!existingIncome) {
      return res.status(404).json({
        success: false,
        message: "Income not found"
      });
    }

    await incomeService.deleteIncome(incomeId, userId);

    // Lấy phân tích ngân sách sau khi xóa
    const budgetAnalysis = await expenseService.getBudgetAnalysis(userId);

    res.json({
      success: true,
      message: "Income deleted successfully",
      data: {
        budgetAlert: budgetAnalysis,
      }
    });
  } catch (error) {
    console.error('🚨 Delete income error:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      incomeId: req.params.id
    });
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

// Lấy danh sách loại thu nhập
router.get("/metadata/types", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const types = await incomeService.getIncomeTypes(userId);

    res.json({
      success: true,
      message: "Income types retrieved successfully",
      data: { types }
    });
  } catch (error) {
    console.error('🚨 Get income types error:', {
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

export default router;
