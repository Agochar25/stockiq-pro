# StockIQ Pro — Smart Inventory & Warehouse Management System

> A full-stack MERN application for managing inventory, sales, suppliers, and analytics — built with professional-grade architecture.

---

## 🚀 Features

| Module | Features |
|---|---|
| 🔐 Authentication | JWT login, bcrypt passwords, role-based access (Admin/Employee) |
| 📊 Dashboard | Live stats, monthly revenue chart, top products, activity log |
| 📦 Products | Full CRUD, search/filter, pagination, image upload, low stock detection |
| 🏷️ Categories | Add/edit/delete with color coding |
| 🚚 Suppliers | Supplier management with GST support |
| 🏪 Inventory | Receive stock, purchase history, real-time updates |
| 🧾 Sales | Create invoices, auto deduct stock, PDF invoice download |
| 📈 Reports | Export inventory & sales to PDF and Excel |
| 👥 Users | Admin can manage employees |
| 🌙 Dark Mode | Full dark mode support |
| 🔔 Real-time | Socket.io low-stock alerts |

---

## 🛠 Tech Stack

**Frontend:** React.js · Tailwind CSS · Recharts · Axios · React Router · Socket.io Client  
**Backend:** Node.js · Express.js · Socket.io  
**Database:** MongoDB · Mongoose  
**Auth:** JWT · bcryptjs  
**Reports:** jsPDF · jspdf-autotable · xlsx  

---

## 📁 Project Structure

```
inventory-system/
├── backend/
│   ├── controllers/     # Business logic
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/       # Auth middleware
│   ├── config/          # DB config
│   ├── server.js        # Entry point
│   └── seed.js          # Demo data seeder
└── client/
    └── src/
        ├── pages/       # React pages
        ├── components/  # Reusable components
        ├── context/     # Auth context
        └── utils/       # API utility
```

---

## ⚡ Quick Start

### 1. Clone and setup

```bash
git clone <your-repo>
cd inventory-system
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Seed demo data

```bash
node seed.js
```

### 4. Frontend setup

```bash
cd ../client
npm install
npm start
```

### 5. Open in browser

```
http://localhost:3000
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | admin123 |
| Employee | emp@demo.com | emp123 |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/products | Get all products |
| POST | /api/products | Create product (admin) |
| GET | /api/dashboard | Dashboard stats |
| POST | /api/sales | Create sale |
| POST | /api/inventory/receive | Receive stock |
| GET | /api/reports/inventory | Inventory report |

---

## 🚀 Deployment

- **Frontend:** Vercel (`npm run build` → deploy)
- **Backend:** Render (connect repo, set env vars)
- **Database:** MongoDB Atlas (free tier)

---

## 👨‍💻 Built with ❤️ by [Your Name]
