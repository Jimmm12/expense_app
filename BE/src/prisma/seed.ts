import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  await prisma.goal.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.income.deleteMany();
  await prisma.user.deleteMany();

  // Tạo user mẫu
  const passwordHash = await bcrypt.hash("123456", 10);
  const user1 = await prisma.user.create({
    data: {
      name: "Nguyen Van A",
      email: "a@example.com",
      passwordHash,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Tran Thi B",
      email: "b@example.com",
      passwordHash,
    },
  });

  // Thêm incomes cho user1
  await prisma.income.createMany({
    data: [
      {
        userId: user1.id,
        amount: 15000000,
        type: "salary",
        date: new Date("2025-08-01"),
      },
      {
        userId: user1.id,
        amount: 2000000,
        type: "bonus",
        date: new Date("2025-08-05"),
      },
    ],
  });

  // Thêm expenses cho user1
  await prisma.expense.createMany({
    data: [
      {
        userId: user1.id,
        category: "food",
        amount: 3000000,
        note: "Ăn uống hàng tháng",
        date: new Date("2025-08-03"),
      },
      {
        userId: user1.id,
        category: "rent",
        amount: 5000000,
        note: "Tiền nhà",
        date: new Date("2025-08-01"),
      },
    ],
  });

  // Thêm goals cho user1
  await prisma.goal.createMany({
    data: [
      {
        userId: user1.id,
        title: "Mua xe máy",
        targetAmount: 30000000,
        monthlySaving: 5000000,
      },
      {
        userId: user1.id,
        title: "Du lịch Nhật Bản",
        targetAmount: 50000000,
        monthlySaving: 8000000,
      },
    ],
  });

  console.log("✅ Seed data completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
