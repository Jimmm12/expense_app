// Income Types
export interface CreateIncomeData {
  userId: number;
  amount: number;
  type: string;
  date?: Date;
}

export interface IncomeFilter {
  userId: number;
  startDate?: Date;
  endDate?: Date;
  type?: string;
}
