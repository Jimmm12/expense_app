# Expense App

Full-stack expense tracking application with React frontend and Node.js backend.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker
- Docker Compose

### Run the entire application
```bash
# Clone and navigate to project
cd expense-app

# Start all services (Backend + Frontend + Database + Redis)
docker-compose up

# Or run in background
docker-compose up -d
```

### Access the application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

### Stop the application
```bash
docker-compose down

# Stop and remove volumes (careful: this will delete database data)
docker-compose down -v
```

## 🛠️ Development

### Setup database schema (first time only)
```bash
# Enter backend container
docker-compose exec backend sh

# Run database setup
npm run db:push
npm run seed
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Rebuild services
```bash
# Rebuild all
docker-compose build

# Rebuild specific service
docker-compose build backend
docker-compose build frontend
```

## 📁 Project Structure
```
expense-app/
├── BE/                 # Backend (Node.js + Express + Prisma)
├── FE/                 # Frontend (React + Vite + TailwindCSS)
└── docker-compose.yml  # Docker orchestration
```

## 🔧 Environment Variables

All environment variables are configured in `docker-compose.yml`. For production, create `.env` files:

### Backend (.env)
```
NODE_ENV=production
DATABASE_URL=postgresql://user:password@host:5432/database
REDIS_URL=redis://host:6379
JWT_SECRET=your-jwt-secret
REFRESH_TOKEN_SECRET=your-refresh-secret
```

## 🗄️ Database

- **PostgreSQL 15** for data storage
- **Redis 7** for session management and caching
- **Prisma ORM** for database operations

## 🔐 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login

### Health Check
- `GET /health` - Service health status

## 🚀 Production Deployment

1. Update environment variables in `docker-compose.yml`
2. Use production database URLs
3. Set `NODE_ENV=production`
4. Configure proper secrets for JWT tokens

```bash
# Production build
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```
