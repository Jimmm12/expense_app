# API Documentation

## Authentication API Endpoints

Base URL: `http://localhost:5000/api`

### 1. Health Check
```
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-08-13T...",
  "environment": "development"
}
```

### 2. Register User
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-08-13T..."
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Login User
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-08-13T..."
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 4. Refresh Token
```
POST /api/auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 5. Get User Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-08-13T..."
    }
  }
}
```

### 6. Logout
```
POST /api/auth/logout
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error message"
}
```

Common error codes:
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (invalid credentials or token)
- `409`: Conflict (user already exists)
- `500`: Internal Server Error

## Expense API Endpoints

All expense endpoints require authentication (Bearer token).

### 1. Create Expense
```
POST /api/expenses
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "category": "Food",
  "amount": 25000,
  "note": "Lunch at restaurant",
  "date": "2025-08-13T12:00:00Z"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "expense": {
      "id": 1,
      "category": "Food",
      "amount": "25000",
      "note": "Lunch at restaurant",
      "date": "2025-08-13T12:00:00Z",
      "userId": 1
    },
    "budgetAlert": {
      "totalIncome": 1000000,
      "totalExpenses": 250000,
      "balance": 750000,
      "isLowBudget": false,
      "budgetPercentageUsed": 25
    }
  }
}
```

### 2. Get All Expenses
```
GET /api/expenses?startDate=2025-08-01&endDate=2025-08-31&category=Food
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Expenses retrieved successfully",
  "data": {
    "expenses": [
      {
        "id": 1,
        "category": "Food",
        "amount": "25000",
        "note": "Lunch at restaurant",
        "date": "2025-08-13T12:00:00Z",
        "userId": 1
      }
    ],
    "count": 1
  }
}
```

### 3. Get Expense by ID
```
GET /api/expenses/:id
Authorization: Bearer <accessToken>
```

### 4. Update Expense
```
PUT /api/expenses/:id
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "category": "Transportation",
  "amount": 30000,
  "note": "Taxi fare"
}
```

### 5. Delete Expense
```
DELETE /api/expenses/:id
Authorization: Bearer <accessToken>
```

### 6. Get Expense Categories
```
GET /api/expenses/metadata/categories
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": {
    "categories": ["Food", "Transportation", "Entertainment", "Healthcare"]
  }
}
```

### 7. Budget Analysis
```
GET /api/expenses/analysis/budget?startDate=2025-08-01&endDate=2025-08-31
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Budget analysis retrieved successfully",
  "data": {
    "totalIncome": 1000000,
    "totalExpenses": 850000,
    "balance": 150000,
    "isLowBudget": true,
    "warningMessage": "⚠️ Chú ý: Bạn đã sử dụng hơn 80% ngân sách!",
    "budgetPercentageUsed": 85
  }
}
```

### 8. Expense Statistics
```
GET /api/expenses/analysis/statistics?startDate=2025-08-01&endDate=2025-08-31
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Expense statistics retrieved successfully",
  "data": {
    "byCategory": [
      {
        "category": "Food",
        "totalAmount": 500000,
        "count": 15
      },
      {
        "category": "Transportation",
        "totalAmount": 200000,
        "count": 8
      }
    ],
    "byDay": [
      {
        "date": "2025-08-13T00:00:00Z",
        "totalAmount": 75000
      }
    ]
  }
}
```

## Income API Endpoints

All income endpoints require authentication (Bearer token).

### 1. Create Income
```
POST /api/incomes
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "amount": 1000000,
  "type": "Salary",
  "date": "2025-08-01T00:00:00Z"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Income created successfully",
  "data": {
    "income": {
      "id": 1,
      "amount": "1000000",
      "type": "Salary",
      "date": "2025-08-01T00:00:00Z",
      "userId": 1
    },
    "budgetAlert": {
      "totalIncome": 1000000,
      "totalExpenses": 250000,
      "balance": 750000,
      "isLowBudget": false,
      "budgetPercentageUsed": 25
    }
  }
}
```

### 2. Get All Incomes
```
GET /api/incomes?startDate=2025-08-01&endDate=2025-08-31&type=Salary
Authorization: Bearer <accessToken>
```

### 3. Get Income by ID
```
GET /api/incomes/:id
Authorization: Bearer <accessToken>
```

### 4. Update Income
```
PUT /api/incomes/:id
Authorization: Bearer <accessToken>
```

### 5. Delete Income
```
DELETE /api/incomes/:id
Authorization: Bearer <accessToken>
```

### 6. Get Income Types
```
GET /api/incomes/metadata/types
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Income types retrieved successfully",
  "data": {
    "types": ["Salary", "Bonus", "Freelance", "Investment"]
  }
}
```

## Budget Alert System

Hệ thống cảnh báo ngân sách hoạt động như sau:

- **🚨 Nguy hiểm**: Số dư âm (chi tiêu > thu nhập)
- **⚠️ Cảnh báo**: Sử dụng ≥ 90% ngân sách
- **⚠️ Chú ý**: Sử dụng ≥ 80% ngân sách
- **✅ An toàn**: Sử dụng < 80% ngân sách

Mỗi khi tạo, cập nhật, hoặc xóa expense/income, hệ thống sẽ tự động tính toán và trả về cảnh báo ngân sách.
