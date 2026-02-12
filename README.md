Mini Wallet Service

Node.js + Express + MongoDB

📌 Project Overview

The Mini Wallet Service is a backend system that manages user wallets and financial transactions in a consistent and concurrency-safe manner.

The system allows:

Creating a wallet for a user

Crediting money to a wallet

Debiting money from a wallet

Viewing wallet balance and transaction history

The primary goal of this implementation is not just CRUD operations, but ensuring:

Atomic balance updates

Concurrency safety

Idempotent transaction handling

Data consistency under concurrent requests

This solution is designed with production-level backend engineering principles in mind.

 1️⃣ Overall Architecture

The project follows a modular and scalable structure:

MiniWallet/
│
├── config/
│   └── db.config.js
│
├── models/
│   ├── walletModel.js
│   └── transactionModel.js
│
├── controllers/
│   └── walletControllers.js
│
├── routes/
│   └── walletRoutes.js
│
├── app.js
└── package.json

Architecture Explanation

app.js

Entry point of the application

Initializes Express server

Registers middleware and routes

config/db.config.js

Handles MongoDB connection setup

Centralized database configuration

models/

Defines Mongoose schemas

Responsible for database structure and indexing

controllers/

Contains business logic for:

Create Wallet

Credit Wallet

Debit Wallet

Get Wallet Details

routes/

Defines API endpoints

Maps routes to controller functions

This structure ensures:

Separation of concerns

Maintainability

Scalability

Clean code organization

2️⃣ Database Choice & Schema Design
Why MongoDB?

MongoDB was chosen because:

Supports atomic update operators ($inc)

Enables unique indexing for idempotency

Handles high-concurrency workloads efficiently

Flexible schema structure

Faster development for backend services

MongoDB’s atomic operations are critical for maintaining wallet balance consistency.

Wallet Schema Design

File: walletModel.js

{
  userId: { type: String, required: true, unique: true },
  balance: { type: Number, default: 0 }
}

Design Decisions:

userId is unique → ensures one wallet per user

balance defaults to 0

Unique index prevents duplicate wallet creation

Simple and efficient structure for high-speed lookups

Transaction Schema Design

File: transactionModel.js

{
  walletId: { type: ObjectId, ref: "Wallet" },
  type: { enum: ["CREDIT", "DEBIT"] },
  amount: Number,
  status: { enum: ["SUCCESS", "FAILED"] },
  referenceId: { type: String, unique: true },
  failureReason: String,
  timestamps: true
}

Design Decisions:

walletId references wallet collection

referenceId has unique index → ensures idempotency

Both SUCCESS and FAILED transactions are stored

failureReason records debit failures

Timestamps allow transaction history sorting

This schema ensures full auditability of wallet operations.

3️⃣ Concurrency Handling

Concurrency is handled using MongoDB atomic update operations.

Credit Operation
{ $inc: { balance: amount } }


$inc guarantees atomic increment

Multiple concurrent credits will not override each other

Debit Operation (Concurrency Safe)
Wallet.findOneAndUpdate(
  { userId, balance: { $gte: amount } },
  { $inc: { balance: -amount } },
  { new: true }
);

Why This Prevents Race Conditions

Condition balance >= amount is checked inside the query

Update and condition happen in a single atomic operation

Prevents balance from going below zero

Works correctly even if multiple debit requests occur simultaneously

This approach avoids traditional race condition issues.

🔁 Idempotency Handling

Idempotency is enforced at the database level.

Mechanism Used:

referenceId has a unique index

Duplicate requests with the same referenceId will fail

Prevents double credit or double debit

This ensures:

Safe retries

No duplicate financial operations

Consistent wallet balance

Idempotency is not handled only at application level, but strictly enforced by the database.

 4️⃣ Edge Cases Handled
1. Duplicate Wallet Creation

Prevented using unique userId

Returns proper error response

2. Duplicate Credit/Debit Request

Prevented using unique referenceId

Ensures idempotent behavior

3. Insufficient Balance

Debit request fails if balance < amount

Failed transaction is recorded with:

status: FAILED

failureReason: "Insufficient balance"

4. Invalid Amount

Amount must be greater than 0

Validated at controller level

5. Wallet Not Found

Returns appropriate error response

📡 API Endpoints
Create Wallet
POST /wallets

Credit Wallet
POST /wallets/:userId/credit

Debit Wallet
POST /wallets/:userId/debit

Get Wallet Details
GET /wallets/:userId


Returns:

Current balance

Last transactions (most recent first)

🚀 Production Improvements (Future Scope)
If deployed in production, the following improvements would be added:
Authentication & authorization middleware.
Centralized error handling.
Structured logging (Winston/Morgan).
Monitoring & observability tools.
Pagination for transaction history.

▶️ Running the Project
npm install
npm start
