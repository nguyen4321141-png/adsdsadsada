# 💸 Chi Tiêu FPT – Student Expense Tracker

Ứng dụng theo dõi và bình chọn chi tiêu dành cho học sinh **FPT High School Hòa Lạc**.

---

## 🚀 Chạy nhanh (Local)

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Tạo file `.env`

```bash
cp .env.example .env
```

File `.env` mặc định dùng SQLite:
```
DATABASE_URL="file:./dev.db"
```

### 3. Khởi tạo database

```bash
npx prisma db push
```

### 4. Chạy dev server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt.

---

## 🌐 Deploy lên Vercel

### Cách 1: Vercel + SQLite (đơn giản, không persistent giữa deployments)

> ⚠️ SQLite không phù hợp cho production trên Vercel vì filesystem là ephemeral.

### Cách 2: Vercel + PostgreSQL (Recommended cho production)

1. Tạo project trên [Vercel](https://vercel.com)
2. Vào **Storage** → tạo **Postgres** database
3. Copy `DATABASE_URL` vào Environment Variables
4. Cập nhật `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
5. Deploy:
   ```bash
   vercel --prod
   ```

### Cách 3: Dùng Vercel + PlanetScale / Turso (SQLite compatible)

Dành cho người muốn giữ SQLite syntax trên cloud.

---

## 📁 Cấu trúc project

```
student-expense-tracker/
├── app/
│   ├── page.tsx              # 🏠 Trang chính (toàn bộ UI)
│   ├── layout.tsx            # HTML wrapper, metadata
│   ├── globals.css           # Tailwind + global styles
│   └── api/
│       ├── expenses/
│       │   ├── route.ts      # GET (list) + POST (create)
│       │   └── [id]/
│       │       └── route.ts  # DELETE expense
│       └── votes/
│           └── route.ts      # POST (vote) + DELETE (unvote)
├── lib/
│   └── db.ts                 # Prisma singleton
├── prisma/
│   └── schema.prisma         # Data models
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

---

## ✨ Tính năng

| Tính năng | Mô tả |
|-----------|-------|
| 📝 Nhập chi tiêu | Thêm khoản chi với tên, số tiền, danh mục |
| 🏷️ Danh mục | Ăn uống, Giải trí, Học tập, Đi lại, Khác |
| 🗳️ Bình chọn | Vote "Hợp lý" / "Không hợp lý" cho từng khoản |
| 📊 Biểu đồ | PieChart theo danh mục, BarChart theo ngày, vote chart |
| 🔄 Near-realtime | Poll mỗi 5 giây để cập nhật vote |
| 📱 Mobile-first | Giao diện tối ưu cho điện thoại |

---

## 🧩 Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Prisma** (ORM)
- **SQLite** (local) / **PostgreSQL** (production)
- **Recharts** (biểu đồ)

---

## 📖 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `GET` | `/api/expenses` | Lấy danh sách chi tiêu |
| `POST` | `/api/expenses` | Thêm khoản chi mới |
| `DELETE` | `/api/expenses/:id` | Xóa khoản chi |
| `POST` | `/api/votes` | Bình chọn |
| `DELETE` | `/api/votes` | Hủy bình chọn |

---

## 🔮 Roadmap

- [ ] Xác thực người dùng (NextAuth.js)
- [ ] Realtime với Supabase / Pusher
- [ ] Export báo cáo PDF
- [ ] Giới hạn ngân sách theo tuần/tháng
- [ ] Thống kê so sánh giữa các học sinh
