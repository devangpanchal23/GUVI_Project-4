# E-Commerce Application

A beginner-friendly MERN store for the GUVI Project 04 submission. Shoppers can register, sign in, manage a product catalog, keep a personal cart, and place or cancel orders. The React frontend talks to the Express API with JSON, and MongoDB stores the data.

## Features

- User registration, login, and logout with hashed passwords and JWT authentication
- Protected pages for the catalog, cart, and orders
- Product listing with create, update, and delete
- Cart: add a product, change quantity, and remove a product
- Order management: place an order from the cart, view your orders, and cancel a placed order
- Input checks and error messages on the client and the server

## Technology Stack

- Frontend: React, React Router, Vite, Tailwind CSS, Axios, HTML, and CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: bcryptjs and jsonwebtoken

## Project Structure

```
backend/
  config/db.js                  MongoDB connection
  controllers/                  Auth, product, cart, and order handlers
  middlewares/authMiddleware.js JWT check
  models/                       User, Product, Cart, and Order schemas
  routes/                       REST routes
  server.js                     App entry
frontend/
  src/components/               Navbar, product card, protected route
  src/context/                  Auth and cart state
  src/pages/                    Screens for each feature
  src/services/api.js           Axios client
```

## API Endpoints

All protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/register` | Public | Create an account |
| POST | `/login` | Public | Sign in and receive a token |
| GET | `/products` | Protected | List products |
| GET | `/products/:id` | Protected | Get one product |
| POST | `/products` | Protected | Create a product |
| PUT | `/products/:id` | Protected | Update a product |
| DELETE | `/products/:id` | Protected | Delete a product |
| GET | `/cart` | Protected | Read the signed-in user's cart |
| POST | `/cart` | Protected | Add a product (`productId`, optional `quantity`) |
| PUT | `/cart/:productId` | Protected | Set a new quantity |
| DELETE | `/cart/:productId` | Protected | Remove one product |
| POST | `/orders` | Protected | Place an order from the current cart |
| GET | `/orders` | Protected | List the signed-in user's orders |
| GET | `/orders/:id` | Protected | Read one of your orders |
| PUT | `/orders/:id/cancel` | Protected | Cancel a placed order |

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Installation

1. Clone or download this project and open the project folder.

2. Set up the backend:

```bash
cd backend
npm install
cp .env.example .env
```

3. Edit `backend/.env` with your own values. Do not commit this file.

4. Start the API:

```bash
npm run dev
```

The API listens on `http://localhost:8000`.

5. In a second terminal, set up the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

To check the production build:

```bash
cd frontend
npm run build
```

## Environment Variables

Create `backend/.env` from `backend/.env.example`.

| Name | Example | Purpose |
| --- | --- | --- |
| `MONGOURL` | `mongodb://127.0.0.1:27017/E-Commerce_Application` | MongoDB connection string |
| `PORT` | `8000` | API port |
| `JWT_Secret_Key` | a long random string | Signs login tokens. Tokens expire after 7 days. |

The frontend calls `http://localhost:8000`. Keep the API on that address while developing.

## How to try the app

1. Register a new account, then log in.
2. Add a product, edit it, and confirm it appears in the product list.
3. Add it to the cart, change the quantity, and remove it if you want.
4. Add it again, fill in the checkout form, and place the order.
5. Open Orders and cancel that order if its status is still Placed.
6. Log out and confirm the private pages send you back to Login.
