# StorePulse

A web app where users can rate stores from 1 to 5. Built for the FullStack Intern coding challenge.

There is one login page for everyone. After login, the user sees different pages depending on their role: System Administrator, Normal User or Store Owner.

## Screenshots

Login page

![Login](screenshots/login.png)

Admin dashboard

![Admin dashboard](screenshots/admin-dashboard.png)

Users list with filters and sorting

![Admin users](screenshots/admin-users.png)

Stores list with average ratings

![Admin stores](screenshots/admin-stores.png)

## Tech stack

- Frontend: React (Vite), React Router
- Backend: Node.js, Express
- Database: PostgreSQL with Prisma
- Auth: JWT, passwords hashed with bcrypt

## Features

**Admin**
- Dashboard with total users, total stores and total ratings
- Add users (normal user, admin or store owner) and add stores
- List of users and list of stores with filters and sorting
- View user details (store owners also show their store rating)

**Normal user**
- Sign up and log in
- See all stores, search by name or address
- Give a rating from 1 to 5 and change it later
- Change password

**Store owner**
- Log in and change password
- See the average rating of their store
- See which users rated their store

## Form rules

- Name: 20 to 60 characters
- Address: up to 400 characters
- Password: 8 to 16 characters, at least one capital letter and one special character
- Email: valid email format

These are checked in the React forms and again in the API.

## How to run

You need Node.js and a PostgreSQL database.

Backend:

```
cd server
npm install
```

Create a `.env` file in the `server` folder (see `.env.example`):

```
PORT=8000
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://user:password@host:5432/dbname"
DIRECT_URL="postgresql://user:password@host:5432/dbname"
JWT_SECRET=any-long-random-string
JWT_EXPIRES_IN=1d
```

`DIRECT_URL` is only needed if your database uses a connection pooler (like Supabase). Otherwise you can skip it.

Then:

```
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
npm run dev
```

The API runs on http://localhost:8000

Frontend (in a new terminal):

```
cd client
npm install
npm run dev
```

The app runs on http://localhost:5173

## Test logins

These are created by the seed script.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@example.com | Admin@123 |
| Store owner | anita.owner@example.com | Owner@123 |
| Normal user | rohit@example.com | User@1234 |

New normal users can register from the sign up page. Admins and store owners are created by an admin from the Users page. A store is linked to its owner when the admin adds the store.

## Folder structure

```
server/
  prisma/        schema and seed file
  src/
    controllers/ request handling
    routes/      API routes
    middleware/  auth, validation, error handling
    services/    rating average calculation
    utils/       validation rules, helpers
client/
  src/
    pages/       admin, user and owner screens
    components/  table, forms, modal, layout
    context/     login state
    api/         fetch helper
```

## Things I would add next

- Pagination for the tables
- Automated tests
- Store the token in an httpOnly cookie instead of localStorage
