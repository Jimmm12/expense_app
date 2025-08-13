import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { 
  CreateExpenseData, 
  ExpenseFilter, 
  BudgetAlert,
  ExpenseStatistics 
} from '@/types/expense.types';

const prisma = new PrismaClient();

export class ExpenseService {
  async createExpense(data: CreateExpenseData) {
    return await prisma.expense.create({
      data: {
        userId: data.userId,
        category: data.category,
        amount: new Decimal(data.amount),
        note: data.note,
        date: data.date || new Date(),
      },
      select: {
        id: true,
        category: true,
        amount: true,
        note: true,
        date: true,
        userId: true,
      },
    });
  }

  async getExpenses(filter: ExpenseFilter) {
    const where: any = {
      userId: filter.userId,
    };

    if (filter.startDate && filter.endDate) {
      where.date = {
        gte: filter.startDate,
        lte: filter.endDate,
      };
    }

    if (filter.category) {
      where.category = filter.category;
    }

    return await prisma.expense.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
      select: {
        id: true,
        category: true,
        amount: true,
        note: true,
        date: true,
        userId: true,
      },
    });
  }

  async getExpenseById(id: number, userId: number) {
    return await prisma.expense.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        id: true,
        category: true,
        amount: true,
        note: true,
        date: true,
        userId: true,
      },
    });
  }

  async updateExpense(id: number, userId: number, data: Partial<CreateExpenseData>) {
    const updateData: any = {};
    
    if (data.category) updateData.category = data.category;
    if (data.amount) updateData.amount = new Decimal(data.amount);
    if (data.note !== undefined) updateData.note = data.note;
    if (data.date) updateData.date = data.date;

    return await prisma.expense.update({
      where: {
        id,
        userId,
      },
      data: updateData,
      select: {
        id: true,
        category: true,
        amount: true,
        note: true,
        date: true,
        userId: true,
      },
    });
  }

  async deleteExpense(id: number, userId: number) {
    return await prisma.expense.delete({
      where: {
        id,
        userId,
      },
    });
  }

  async getExpenseCategories(userId: number) {
    const categories = await prisma.expense.findMany({
      where: { userId },
      select: { category: true },
      distinct: ['category'],
    });

    return categories.map((item: { category: string }) => item.category);
  }

  async getBudgetAnalysis(userId: number, startDate?: Date, endDate?: Date): Promise<BudgetAlert> {
    // Nếu không có startDate/endDate, sử dụng tháng hiện tại
    const now = new Date();
    const defaultStartDate = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
    const defaultEndDate = endDate || new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Tính tổng thu nhập
    const incomeResult = await prisma.income.aggregate({
      where: {
        userId,
        date: {
          gte: defaultStartDate,
          lte: defaultEndDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    // Tính tổng chi tiêu
    const expenseResult = await prisma.expense.aggregate({
      where: {
        userId,
        date: {
          gte: defaultStartDate,
          lte: defaultEndDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const totalIncome = Number(incomeResult._sum.amount) || 0;
    const totalExpenses = Number(expenseResult._sum.amount) || 0;
    const balance = totalIncome - totalExpenses;
    const budgetPercentageUsed = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;

    let isLowBudget = false;
    let warningMessage = undefined;

    if (budgetPercentageUsed >= 90) {
      isLowBudget = true;
      warningMessage = "⚠️ Cảnh báo: Bạn đã sử dụng hơn 90% ngân sách!";
    } else if (budgetPercentageUsed >= 80) {
      isLowBudget = true;
      warningMessage = "⚠️ Chú ý: Bạn đã sử dụng hơn 80% ngân sách!";
    } else if (balance < 0) {
      isLowBudget = true;
      warningMessage = "🚨 Nguy hiểm: Số dư của bạn đã âm!";
    }

    return {
      totalIncome,
      totalExpenses,
      balance,
      isLowBudget,
      warningMessage,
      budgetPercentageUsed: Math.round(budgetPercentageUsed * 100) / 100,
    };
  }

  async getExpenseStatistics(userId: number, startDate?: Date, endDate?: Date): Promise<ExpenseStatistics> {
    const now = new Date();
    const defaultStartDate = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
    const defaultEndDate = endDate || new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Thống kê theo danh mục
    const expensesByCategory = await prisma.expense.groupBy({
      by: ['category'],
      where: {
        userId,
        date: {
          gte: defaultStartDate,
          lte: defaultEndDate,
        },
      },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    // Thống kê theo ngày (7 ngày gần nhất)
    const expensesByDay = await prisma.expense.groupBy({
      by: ['date'],
      where: {
        userId,
        date: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          lte: new Date(),
        },
      },
      _sum: {
        amount: true,
      },
    });

    return {
      byCategory: expensesByCategory.map((item: any) => ({
        category: item.category,
        totalAmount: Number(item._sum.amount) || 0,
        count: item._count.id,
      })),
      byDay: expensesByDay.map((item: any) => ({
        date: item.date,
        totalAmount: Number(item._sum.amount) || 0,
      })),
    };
  }
}

export const expenseService = new ExpenseService();
