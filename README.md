# 🛒 E-Commerce Web Application

A full-stack E-Commerce application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. The platform provides a complete online shopping experience with product management, user authentication, shopping cart, order management, and payment integration.

## 🚀 Features

### 👤 User Features
- User registration and login.
- Secure authentication using JWT.
- Browse and explore products.
- View product details.
- Add products to the shopping cart.
- Update product quantities and remove items.
- Place orders.
- Online payment integration using Stripe.
- View order details and order history.
- Manage user profile.

### 🛠️ Admin Features
- Admin authentication.
- Add new products.
- Update and delete products.
- Manage product listings.
- View and manage customer orders.
- Update order status.
- Manage the e-commerce application through an admin dashboard.

### ⚙️ Backend Features
- RESTful API development.
- JWT-based authentication and authorization.
- MongoDB database integration.
- Image upload and management.
- Product, user, cart, order, and review APIs.
- Secure environment variable configuration.
- Error handling and API validation.

## 💻 Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| Stripe | Payment integration |
| Axios | API communication |
| Tailwind CSS / CSS | UI styling |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
EcommerceApp/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── admin/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd EcommerceApp
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 5. Install Admin Dependencies

```bash
cd ../admin
npm install
```

## 🔐 Environment Variables

Create a `.env` file inside the backend directory and configure the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
STRIPE_SECRET_KEY=your_stripe_secret_key
```

Add any additional environment variables required by your application.

**Note:** Never upload `.env` files or expose secret keys on GitHub.

## ▶️ Run the Application

Open three separate terminals.

**Terminal 1 – Backend**

```bash
cd backend
npm run server
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

**Terminal 3 – Admin Panel**

```bash
cd admin
npm run dev
```

Make sure the scripts are configured correctly in each `package.json`.

## 🔄 Application Workflow

1. Users register or log in.
2. Users browse available products.
3. Products can be added to the shopping cart.
4. Users proceed to checkout.
5. Users place orders and proceed with payment.
6. Order information is stored in MongoDB.
7. Admin manages products and customer orders through the admin dashboard.

## 🔒 Security

- JWT-based authentication.
- Protected API routes.
- Environment variables for sensitive credentials.
- Admin authorization.
- Secure handling of application credentials.

## 🚀 Future Enhancements

- Product reviews and ratings.
- Advanced product filtering and searching.
- Wishlist functionality.
- Improved order tracking.
- Enhanced payment verification.
- Performance optimization.

## 👨‍💻 Developer

**Prasad Gunjal**

- GitHub: [Prasad-Gunjal](https://github.com/Prasad-Gunjal)

---

⭐ If you find this project useful, consider giving it a star!
