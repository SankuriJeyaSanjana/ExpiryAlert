# ExpiryAlert – Smart Expiry Management

## Project Overview

ExpiryAlert is a MERN stack web application designed to help users manage products and track their expiration dates. It allows users to maintain an inventory, monitor products that are expiring soon, and receive notifications to avoid wasting expired products.

## Features

- **Dashboard:** View total items, expired items, expiring soon items, and safe items.
- **Inventory Management:** Add, view, update, delete, and search inventory items.
- **Category Filtering:** Filter products by Food, Medicine, Cosmetics, and Other.
- **Expiry Tracking:** Automatically identify expired and soon-to-expire items.
- **Notification Centre:** View notifications, mark individual notifications as read, and mark all as read.
- **Browser Notifications:** Receive browser alerts for upcoming expirations when the dashboard is open and notifications are enabled.
- **Input Validation:** Validate item details, quantities, and dates.
- **Error Handling:** Handle invalid inputs, unknown routes, and API errors.

## Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Express.js | Backend framework |
| React.js | Frontend development |
| Node.js | Backend runtime |
| Mongoose | MongoDB object modelling |
| Axios | API communication |
| React Router | Frontend navigation |
| CSS | User interface styling |
| Jest | Automated testing |
| Supertest | API endpoint testing |

## Project Structure

```text
ExpiryAlert/
│
├── client/
│   ├── public/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Items.jsx
│       │   ├── AddItem.jsx
│       │   └── Notifications.jsx
│       ├── components/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── itemController.js
│   │   └── notificationController.js
│   ├── models/
│   │   ├── Item.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── itemRoutes.js
│   │   └── notificationRoutes.js
│   ├── __tests__/
│   │   ├── health.test.js
│   │   ├── item.test.js
│   │   └── notification.test.js
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ExpiryAlert
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```

Replace the MongoDB connection string with your own MongoDB Atlas connection string.

### 3. Start the Backend

```bash
npm run dev
```

The backend server runs at:

`http://localhost:5000`

API health check:

`http://localhost:5000/api/health`

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## API Endpoints

### Items API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/items` | Retrieve all items |
| POST | `/api/items` | Add a new item |
| PUT | `/api/items/:id` | Update an item |
| DELETE | `/api/items/:id` | Delete an item |

### Notifications API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Retrieve notifications |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |

### Health API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

## Automated Testing

The backend uses Jest and Supertest for automated API testing.

Run the tests from the server directory:

```bash
npm test
```

Current test coverage includes:

- API health check
- Unknown route handling
- Invalid JSON handling
- Item creation and validation
- Item retrieval
- Item updating and deletion
- Notification retrieval
- Marking notifications as read

**Current test status:** 14 tests passed across 3 test suites.

## Database

ExpiryAlert uses MongoDB Atlas to store inventory items and notification records.

The Item collection stores product information such as item name, category, quantity, purchase date, expiry date, and reminder days.

The Notification collection stores expiry alerts, notification messages, expiry dates, and read status.

## Future Enhancements

- User authentication and authorization
- Email and SMS expiry reminders
- Advanced inventory analytics
- Export inventory reports
- Background notification scheduling

## Author

**Sankuri Jeya Sanjana**

B.Tech – Computer Science and Engineering

**GitHub:** https://github.com/in/SankuriJeyaSanjana

**LinkedIn:** https://linkedin.com/in/sankuri-jeya-sanjana-88023b279

Developed as a MERN Stack Full-Stack Development Technical Assignment.