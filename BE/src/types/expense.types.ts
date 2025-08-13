// Expense Types
export interface CreateExpenseData {
  userId: number;
  category: string;
  amount: number;
  note?: string;
  date?: Date;
}

export interface ExpenseFilter {
  userId: number;
  startDate?: Date;
  endDate?: Date;
  category?: string;
}

export interface BudgetAlert {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  isLowBudget: boolean;
  warningMessage?: string;
  budgetPercentageUsed: number;
}

// Statistics Types
export interface ExpenseByCategory {
  category: string;
  totalAmount: number;
  count: number;
}

export interface ExpenseByDay {
  date: Date;
  totalAmount: number;
}

export interface ExpenseStatistics {
  byCategory: ExpenseByCategory[];
  byDay: ExpenseByDay[];
}
