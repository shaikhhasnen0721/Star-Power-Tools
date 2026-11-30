# Star Power Tools — MERN E-Commerce Platform

Full-stack e-commerce storefront and owner management dashboard for **Star Power Tools** (power tools, industrial machinery, cutting discs/blades, and spare accessories).

## Tech Stack

- **Backend:** Node.js, Express 5 (ES Modules), MongoDB + Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit`, `multer`, Razorpay
- **Frontend:** React 19, Vite 8, `react-router-dom` 7, `lucide-react`, modular CSS design tokens

---

## Setup Instructions

### 1. Backend Configuration

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your real values:
   - `PORT`: API server port (default `5000`)
   - `CLIENT_URL`: Allowed frontend origin(s), e.g. `http://localhost:5173`
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Long random secret key for signing authentication tokens
   - `JWT_EXPIRES_IN`: Token lifetime (default `7d`)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`: Owner account credentials for `create-admin`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`: Razorpay test/live keys
3. Create the Owner (Admin) account:
   ```bash
   npm run create-admin
   ```
4. Seed default categories, shop settings, and legacy products:
   ```bash
   npm run import-products
   ```
5. Start the backend server:
   ```bash
   npm run dev
   ```

### 2. Frontend Configuration

1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Copy `frontend/.env.example` to `frontend/.env`:
   - `VITE_API_URL=http://localhost:5000`
3. Start the **Customer Panel** (`http://localhost:5173`) and **Admin Panel** (`http://localhost:5174`) separately:
   ```bash
   # Customer Storefront only (no admin routes/links)
   npm run dev:customer

   # Owner Admin Panel only (in a second terminal)
   npm run dev:admin
   ```
4. Build & lint check:
   ```bash
   npm run build
   npm run build:customer
   npm run build:admin
   npm run lint
   ```

---

## Deploying to GitHub & Render

A Render Blueprint file [`render.yaml`](render.yaml) is included at the project root with 3 services:
1. **`star-power-tools-api`** (Node Web Service in `backend/`, health check `/api/health`)
2. **`star-power-tools-shop`** (Customer Static Site in `frontend/`, `npm run build:customer`, SPA rewrite `/* -> /index.html`)
3. **`star-power-tools-admin`** (Owner Admin Static Site in `frontend/`, `npm run build:admin`, SPA rewrite `/* -> /index.html`)

### Steps
1. Push this repository to GitHub (`.env` files are gitignored automatically).
2. In Render Dashboard → **New +** → **Blueprint**, connect your GitHub repository.
3. Fill in the prompted environment variables (`MONGO_URI`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CLIENT_URL` with both Render frontend URLs, and `VITE_API_URL` with your Render API URL).
4. Run `npm run create-admin` and `npm run import-products` once against your production MongoDB URI.

---

## Folder Structure

```text
Star Power Tools/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Products, Categories, Orders, Payment, Enquiries, Settings, Admin
│   ├── data/            # legacyProducts.js catalog seed data
│   ├── middleware/      # JWT protect/adminOnly, multer upload, central error handler
│   ├── models/          # User, Category, Product, Order, Enquiry, Settings
│   ├── routes/          # Express route definitions
│   ├── scripts/         # createAdmin.js, importProducts.js
│   ├── uploads/         # Uploaded product images (served at /uploads)
│   └── server.js        # App entry point
└── frontend/
    ├── public/images/   # Local banner & product images
    └── src/
        ├── api/         # Shared fetch client & asset URL helper
        ├── components/  # ui/, layout/, product/
        ├── context/     # AuthContext, CartContext, ToastContext, SettingsContext
        ├── layouts/     # CustomerLayout, AdminLayout
        ├── pages/
        │   ├── customer/# Home, Shop, ProductDetails, Cart, Checkout, OrderSuccess, TrackOrder, Login, Register, Account, About, Contact
        │   └── admin/   # AdminLogin, Dashboard, Products, ProductForm, Categories, Orders, OrderDetails, Enquiries, Customers, Settings
        ├── routes/      # ProtectedRoute, AdminRoute
        └── styles/      # tokens.css, base.css, ui.css, layout.css
```

---

## API Reference

### Auth
- `POST /api/auth/register` — Register customer account
- `POST /api/auth/login` — Login customer or owner
- `GET /api/auth/me` — Get current profile (Bearer token)
- `PUT /api/auth/me` — Update profile & saved addresses
- `PUT /api/auth/change-password` — Change password

### Public Storefront
- `GET /api/products` — Filter (`search`, `category`, `brand`, `minPrice`, `maxPrice`, `inStock`, `sort`, `page`, `limit`)
- `GET /api/products/featured` — Featured products
- `GET /api/products/:id` — Product by ID or slug
- `GET /api/categories` — Active categories with product counts
- `GET /api/settings/public` — Public shop details & hero/announcement copy
- `POST /api/enquiries` — Submit contact form or Request Price enquiry
- `POST /api/orders/track` — Track order with `orderId` + `phone`
- `GET /api/orders/my` — Logged-in customer's order history
- `GET /api/orders/:id` — Order details (requires owner/customer auth or matching `?phone=`)
- `POST /api/payment/create-order` — Create Razorpay order + pending DB order
- `POST /api/payment/verify` — Verify Razorpay signature/capture & decrement stock atomically

### Owner Admin (`Authorization: Bearer <admin-token>`)
- `POST /api/products`, `PUT /api/products/:id`, `PATCH /api/products/:id/stock`, `DELETE /api/products/:id`
- `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- `POST /api/upload` — Upload product image
- `GET /api/admin/stats` — KPIs, 6-month revenue series, top products, low-stock alerts, recent orders
- `GET /api/admin/orders`, `GET /api/admin/orders/:id`, `PATCH /api/admin/orders/:id/status` (restores stock on cancel)
- `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/:id`, `DELETE /api/admin/enquiries/:id`
- `GET /api/admin/customers`, `PATCH /api/admin/customers/:id/status`
- `GET /api/admin/settings`, `PUT /api/admin/settings`
