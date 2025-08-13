import { PrismaClient } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { CreateIncomeData, IncomeFilter } from '@/types/income.types';

const prisma = new PrismaClient();

export class IncomeService {
  async createIncome(data: CreateIncomeData) {
    return await prisma.income.create({
      data: {
        userId: data.userId,
        amount: new Decimal(data.amount),
        type: data.type,
        date: data.date || new Date(),
      },
      select: {
        id: true,
        amount: true,
        type: true,
        date: true,
        userId: true,
      },
    });
  }

  async getIncomes(filter: IncomeFilter) {
    const where: any = {
      userId: filter.userId,
    };

    if (filter.startDate && filter.endDate) {
      where.date = {
        gte: filter.startDate,
        lte: filter.endDate,
      };
    }

    if (filter.type) {
      where.type = filter.type;
    }

    return await prisma.income.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
      select: {
        id: true,
        amount: true,
        type: true,
        date: true,
        userId: true,
      },
    });
  }

  async getIncomeById(id: number, userId: number) {
    return await prisma.income.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        id: true,
        amount: true,
        type: true,
        date: true,
        userId: true,
      },
    });
  }

  async updateIncome(id: number, userId: number, data: Partial<CreateIncomeData>) {
    const updateData: any = {};
    
    if (data.amount) updateData.amount = new Decimal(data.amount);
    if (data.type) updateData.type = data.type;
    if (data.date) updateData.date = data.date;

    return await prisma.income.update({
      where: {
        id,
        userId,
      },
      data: updateData,
      select: {
        id: true,
        amount: true,
        type: true,
        date: true,
        userId: true,
      },
    });
  }

  async deleteIncome(id: number, userId: number) {
    return await prisma.income.delete({
      where: {
        id,
        userId,
      },
    });
  }

  async getIncomeTypes(userId: number) {
    const types = await prisma.income.findMany({
      where: { userId },
      select: { type: true },
      distinct: ['type'],
    });

    return types.map((item: { type: string }) => item.type);
  }
}

export const incomeService = new IncomeService();
