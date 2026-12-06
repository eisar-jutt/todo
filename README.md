# Todo REST API

Backend assignment: REST API built with **Node.js, Express.js, MongoDB (Mongoose), JWT and bcrypt**.

Live URL: `<add your deployed URL here>`

## Features
- **Auth:** Signup, Login, Verify Account, Resend Verification Code, Forgot Password, Reset Password
- **Todos (protected):** Create, Get All (filter by `status`, `search`), Get By ID, Update, Delete. Each user only sees their own todos
- **User:** Get Profile, Update Profile, Change Password
- **Admin:** Get All Users, Activate User, Deactivate User
- Request validation (Joi), centralized error handling, RESTful routes, rate limiting on auth routes, Dockerfile

## Folder structure
```
src/
  config/        database connection
  controllers/   business logic
  middleware/    auth, validation, error handler
  models/        Mongoose schemas
  routes/        route definitions
  validators/    Joi schemas
  utils/         helpers (AppError, email, asyncHandler)
  app.js         express app
  server.js      entry point
postman/         collection + environment JSON
```

## Setup
```bash
npm install
cp .env.example .env     # fill in MONGO_URI and JWT_SECRET
npm run dev              # or: npm start
```
An admin account is auto-created on first start from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**Emails:** if `SMTP_*` variables are empty, verification and reset codes are printed in the server console (useful for testing). For real emails, add SMTP credentials (e.g. Gmail app password, Brevo, Mailtrap).

## Docker
```bash
docker build -t todo-api .
docker run -p 5000:5000 --env-file .env todo-api
```

## API Endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/signup | Public | Register, sends verification code |
| POST | /api/auth/verify-account | Public | Verify with `email`, `code` |
| POST | /api/auth/resend-verification | Public | Resend code |
| POST | /api/auth/login | Public | Returns JWT |
| POST | /api/auth/forgot-password | Public | Sends reset code |
| POST | /api/auth/reset-password | Public | `email`, `code`, `newPassword` |
| POST | /api/todos | User | Create todo |
| GET | /api/todos | User | List own todos (`?status=&search=`) |
| GET | /api/todos/:id | User | Get one |
| PUT | /api/todos/:id | User | Update |
| DELETE | /api/todos/:id | User | Delete |
| GET | /api/users/me | User | Get profile |
| PUT | /api/users/me | User | Update profile |
| PATCH | /api/users/me/password | User | Change password |
| GET | /api/admin/users | Admin | List all users |
| PATCH | /api/admin/users/:id/activate | Admin | Activate user |
| PATCH | /api/admin/users/:id/deactivate | Admin | Deactivate user |

Protected routes need the header `Authorization: Bearer <token>`.

## Postman
Import both files from `/postman` (collection + environment). Run **Login (User)** / **Login (Admin)** first; tokens are saved to the environment automatically.

## Deployment (Render)
1. Create a free MongoDB Atlas cluster and copy the connection string.
2. Push this repo to GitHub.
3. On Render: New > Web Service > connect repo. Build command `npm install`, start command `npm start`.
4. Add all variables from `.env.example` under Environment, then deploy.

mongodb+srv://<db_username>:rABflBUBIQzaFI0q@cluster0.hlsoa7l.mongodb.net/
mongodb+srv://<db_username>:<db_password>@cluster0.hlsoa7l.mongodb.net/