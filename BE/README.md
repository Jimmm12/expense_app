# Expense App - Backend

Node.js backend API với Express, PostgreSQL, Redis và Prisma ORM.

## 🚀 Quick Start với Docker

### Prerequisites
- Docker
- Docker Compose

### Chạy Backend với Database
```bash
# Vào thư mục BE
cd BE

# Khởi động tất cả services (Backend + PostgreSQL + Redis)
docker-compose up

# Hoặc chạy background
docker-compose up -d
```

### Truy cập ứng dụng
- **Backend API**: http://localhost:8000
- **Health Check**: http://localhost:8000/health
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### Dừng services
```bash
docker-compose down

# Dừng và xóa volumes (xóa data database)
docker-compose down -v
```

## 🛠️ Development

### Setup database schema (lần đầu)
```bash
# Vào container backend
docker-compose exec backend sh

# Chạy database migrations
npm run db:push

# Seed data
npm run seed
```

### Xem logs
```bash
# Tất cả services
docker-compose logs -f

# Chỉ backend
docker-compose logs -f backend

# Chỉ database
docker-compose logs -f postgres
```

### Rebuild
```bash
# Rebuild backend
docker-compose build backend

# Rebuild tất cả
docker-compose build
```

## 📁 Project Structure
```
BE/
├── src/
│   ├── main.ts              # Entry point
│   ├── config/             
│   │   ├── databases/db.ts  # PostgreSQL config
│   │   └── redis/redis.ts   # Redis config
│   ├── routes/
│   │   └── auth/            # Authentication routes
│   ├── services/            # Business logic
│   ├── middlewares/         # Express middlewares
│   └── prisma/
│       ├── schema.prisma    # Database schema
│       └── seed.ts          # Database seeding
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## 🔧 Environment Variables

Tất cả được config sẵn trong `docker-compose.yml`:

- `DATABASE_URL`: PostgreSQL connection
- `REDIS_URL`: Redis connection  
- `JWT_SECRET`: JWT token secret
- `REFRESH_TOKEN_SECRET`: Refresh token secret
- `PORT`: Server port (5000)

## 🔐 API Endpoints

### Authentication
- `POST /auth/register` - Đăng ký user
- `POST /auth/login` - Đăng nhập

### Health Check
- `GET /health` - Kiểm tra trạng thái service

## 🗄️ Database

- **PostgreSQL 15** cho data storage
- **Redis 7** cho session và caching
- **Prisma ORM** cho database operations

### Database Models
- `User` - Thông tin người dùng
- `Income` - Thu nhập
- `Expense` - Chi tiêu  
- `Goal` - Mục tiêu tiết kiệm

## 🧪 Testing API

```bash
# Health check
curl http://localhost:8000/health

# Register user
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```
