# API Test Examples

## 1. Authentication Flow

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nguyễn Văn A",
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## 2. Income Management

### Create Income (Tạo khoản thu)
```bash
curl -X POST http://localhost:5000/api/incomes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "amount": 1000000,
    "type": "Lương tháng 8",
    "date": "2025-08-01T00:00:00Z"
  }'
```

### Get All Incomes
```bash
curl -X GET "http://localhost:5000/api/incomes?startDate=2025-08-01&endDate=2025-08-31" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 3. Expense Management (Ghi chi tiêu)

### Create Expense - Ăn uống
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "category": "Ăn uống",
    "amount": 50000,
    "note": "Ăn trưa tại nhà hàng",
    "date": "2025-08-13T12:00:00Z"
  }'
```

### Create Expense - Di chuyển
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "category": "Di chuyển",
    "amount": 25000,
    "note": "Taxi đi làm",
    "date": "2025-08-13T08:00:00Z"
  }'
```

### Create Expense - Mua sắm
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "category": "Mua sắm",
    "amount": 200000,
    "note": "Mua quần áo",
    "date": "2025-08-13T15:00:00Z"
  }'
```

### Get All Expenses
```bash
curl -X GET "http://localhost:5000/api/expenses?startDate=2025-08-01&endDate=2025-08-31" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Expenses by Category
```bash
curl -X GET "http://localhost:5000/api/expenses?category=Ăn uống" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 4. Budget Analysis (Phân tích ngân sách)

### Get Budget Analysis
```bash
curl -X GET "http://localhost:5000/api/expenses/analysis/budget?startDate=2025-08-01&endDate=2025-08-31" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Expense Statistics
```bash
curl -X GET "http://localhost:5000/api/expenses/analysis/statistics?startDate=2025-08-01&endDate=2025-08-31" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Categories
```bash
curl -X GET http://localhost:5000/api/expenses/metadata/categories \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 5. Testing Budget Alerts

### Scenario: Tạo chi tiêu vượt ngân sách
```bash
# 1. Tạo thu nhập 1 triệu
curl -X POST http://localhost:5000/api/incomes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "amount": 1000000,
    "type": "Lương",
    "date": "2025-08-01T00:00:00Z"
  }'

# 2. Tạo chi tiêu 850k (85% ngân sách - sẽ có cảnh báo)
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "category": "Mua sắm",
    "amount": 850000,
    "note": "Mua đồ điện tử",
    "date": "2025-08-13T10:00:00Z"
  }'

# 3. Kiểm tra budget analysis
curl -X GET "http://localhost:5000/api/expenses/analysis/budget" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Expected Budget Alert Responses:

### Safe Budget (< 80%)
```json
{
  "totalIncome": 1000000,
  "totalExpenses": 700000,
  "balance": 300000,
  "isLowBudget": false,
  "budgetPercentageUsed": 70
}
```

### Warning (80-89%)
```json
{
  "totalIncome": 1000000,
  "totalExpenses": 850000,
  "balance": 150000,
  "isLowBudget": true,
  "warningMessage": "⚠️ Chú ý: Bạn đã sử dụng hơn 80% ngân sách!",
  "budgetPercentageUsed": 85
}
```

### Critical (≥ 90%)
```json
{
  "totalIncome": 1000000,
  "totalExpenses": 950000,
  "balance": 50000,
  "isLowBudget": true,
  "warningMessage": "⚠️ Cảnh báo: Bạn đã sử dụng hơn 90% ngân sách!",
  "budgetPercentageUsed": 95
}
```

### Deficit (negative balance)
```json
{
  "totalIncome": 1000000,
  "totalExpenses": 1100000,
  "balance": -100000,
  "isLowBudget": true,
  "warningMessage": "🚨 Nguy hiểm: Số dư của bạn đã âm!",
  "budgetPercentageUsed": 110
}
```
