# E-Shop Backend

A REST API backend for an e-commerce application, built with Node.js, Express, and MongoDB. The API is organized into authentication, user, product, category, and order route groups, with integrations for Stripe payments and Cloudinary media storage.

## Tech stack

- **Runtime:** Node.js
- **Framework:** Express 4
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Password hashing:** bcrypt
- **Validation:** express-validator
- **Media storage:** Cloudinary
- **File uploads:** Multer
- **Payments:** Stripe
- **Email:** Nodemailer
- **Middleware:** CORS, cookie-parser, dotenv

## API modules

The main router mounts these route groups under `/api`:

| Route group | Responsibility |
|---|---|
| `/api/auth` | Authentication endpoints |
| `/api/users` | User-related endpoints |
| `/api/products` | Product operations |
| `/api/category` | Category operations |
| `/api/orders` | Order and checkout operations |

## Implemented capabilities observed in the code

### Product management

The inspected product routes include:

- Retrieving visible products
- Admin-restricted product listing
- Adding, updating, and deleting products
- Product image upload handling

### Orders and payments

The inspected order routes include:

- Customer checkout
- Stripe webhook handling
- Payment success handling
- Retrieving orders
- Retrieving user-specific orders

### Integrations

- **MongoDB/Mongoose** for persistent application data
- **Stripe** for payment processing and webhook events
- **Cloudinary** for media storage
- **Multer** for handling uploaded files
- **Nodemailer** for email integration

## Getting started

### Prerequisites

- Node.js version that supports the `--env-file` option used by the scripts
- npm
- MongoDB
- Stripe account for payment functionality
- Cloudinary account for media uploads
- SMTP or email-service credentials if email functionality is used

### Installation

```bash
git clone https://github.com/M-Usman-Shafique/backend.git
cd backend
npm install
```

### Environment configuration

Create a `.env` file in the project root. Use `.env.example` for the exact variable names and configure the values for your environment.

The example file covers:

| Variable group | Purpose |
|---|---|
| `PORT`, `NODE_ENV` | Server configuration |
| `CLIENT_URL` | Frontend origin for CORS |
| `JWT_SECRET` | JWT signing secret |
| `MONGODB_URI` | MongoDB connection |
| Cloudinary variables | Cloudinary credentials |
| Stripe variables | Payment and webhook configuration |
| Email variables | SMTP/email service configuration |

Never commit your actual `.env` file or production credentials.

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

The application entry point is `index.js`. The server uses the configured `PORT` value.

## Project structure

The inspected repository includes the following key files and directories:

```text
backend/
├── index.js
├── package.json
├── .env.example
└── src/
    ├── configs/
    │   └── mongodb.js
    └── routes/
        ├── router.js
        ├── auth.js
        ├── users.js
        ├── products.js
        ├── category.js
        └── orders.js
```

## Stripe webhook configuration

The server handles the order webhook using raw request-body handling. Configure the webhook endpoint and signing secret in your Stripe environment, and use the matching values in your backend environment.

## License

The package manifest currently declares the ISC license.
