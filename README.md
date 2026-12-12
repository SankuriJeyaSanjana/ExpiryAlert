# ExpiryAlert – Smart Expiry Management
## 🚀 Live Demo

**Live Application:** https://client-ten-nu-82.vercel.app

**GitHub Repository:** https://github.com/SankuriJeyaSanjana/ExpiryAlert

## 1. Project Overview

ExpiryAlert is a MERN stack web application designed to help users manage inventory and track product expiration dates. It provides a centralized dashboard, expiry alerts, inventory search, category filtering, and notifications to help users avoid using expired products and reduce waste.

## 2. Features

- **Dashboard:** View total inventory, expired items, expiring soon items, and safe items.
- **Inventory Management:** Add, view, update, delete, and search inventory items.
- **Category Filtering:** Filter products by Food, Medicine, Cosmetics, and Other.
- **Expiry Tracking:** Automatically calculate expiry status using configurable reminder days.
- **Notification Centre:** View expiry notifications and mark individual or all notifications as read.
- **Browser Notifications:** Receive browser alerts for expired and expiring items when notifications are enabled.
- **Automatic Notification Updates:** Refresh notification counts when inventory changes.
- **Input Validation:** Validate item details, quantities, and dates.
- **Error Handling:** Handle invalid inputs, unknown routes, and API errors.
- **Responsive Interface:** Navigate the application through a dashboard, sidebar, and inventory pages.

## 3. Technology Stack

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
| Vite | Frontend development and build tool |
| Jest | Automated testing |
| Supertest | API endpoint testing |

## 4. Project Structure

```text
ExpiryAlert/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Items.jsx
│   │   │   ├── AddItem.jsx
│   │   │   └── Notifications.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── expiry.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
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
├── screenshots/
│   ├── dashboard.png
│   ├── items.png
│   ├── add-item.png
│   ├── notifications.png
│   └── code0/
│       ├── architecture-review.png
│       ├── backend-review.png
│       ├── frontend-review.png
│       ├── implementation-plan.png
│       └── testing-results.png
│
├── .gitignore
└── README.md
```

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/SankuriJeyaSanjana/ExpiryAlert.git
cd ExpiryAlert
```

### Step 2: Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```

Replace the placeholder with your MongoDB Atlas connection string.

Never commit your `.env` file or expose database credentials.

### Step 3: Start the Backend

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

API health check:

`http://localhost:5000/api/health`

### Step 4: Frontend Setup

Open another terminal from the project root:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## 6. API Endpoints

### Items API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/items` | Retrieve all inventory items |
| POST | `/api/items` | Create a new inventory item |
| PUT | `/api/items/:id` | Update an inventory item |
| DELETE | `/api/items/:id` | Delete an inventory item |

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

## 7. Application Screenshots

### 7.1 Dashboard

The dashboard provides an overview of inventory items, expiry statistics, and recent expiry alerts.

![ExpiryAlert Dashboard](screenshots/dashboard.png)

### 7.2 Inventory Management

Users can view, search, filter, update, and delete inventory items.

![ExpiryAlert Inventory](screenshots/items.png)

### 7.3 Add New Item

Users can add products with category, quantity, purchase date, expiry date, and reminder settings.

![ExpiryAlert Add Item](screenshots/add-item.png)

### 7.4 Notifications

The notification centre displays expired and expiring-soon items and provides read-status management.

![ExpiryAlert Notifications](screenshots/notifications.png)

## 8. Automated Testing

The backend uses Jest and Supertest for automated API testing.

Run tests from the server directory:

```bash
npm test -- --runInBand
```

### Latest Verified Test Results

- **Test suites passed:** 3
- **Tests passed:** 23
- **Tests failed:** 0

The tests cover:

- API health checks.
- Unknown route handling.
- Invalid JSON handling.
- Item creation and validation.
- Item retrieval.
- Item updating and deletion.
- Notification retrieval.
- Notification read-status updates.
- Backend error handling.

The item and notification test suites use mocked database models. They do not represent a full live MongoDB integration test.

### Frontend Quality Checks

Run these commands from the client directory:

```bash
npm run lint
npm run build
```

Both linting and production build checks passed during the latest implementation verification.

## 9. Code0 AI-Assisted Development Experience

Code0 was used as an AI development assistant to review the application, identify potential issues, suggest improvements, and implement selected changes.

### 9.1 Application Architecture Review

Reviewed the overall application structure, including frontend components, backend controllers, database models, API routes, and application workflows.

![Architecture Review](screenshots/code0/architecture-review.png)

### 9.2 Backend API and Security Review

Reviewed backend validation, API error handling, item update operations, notification management, and request handling.

![Backend Review](screenshots/code0/backend-review.png)

### 9.3 React Frontend Review

Reviewed frontend components and identified improvements related to inventory search, notification updates, browser notifications, API configuration, loading states, and accessibility.

![Frontend Review](screenshots/code0/frontend-review.png)

### 9.4 Implementation Plan

Code0 proposed and implemented selected backend and frontend improvements through structured implementation tasks.

![Implementation Plan](screenshots/code0/implementation-plan.png)

### 9.5 Testing and Debugging Review

Reviewed the existing automated tests, identified missing test scenarios, and expanded backend test coverage.

![Testing Results](screenshots/code0/testing-results.png)

### Implemented AI-Assisted Improvements

- Improved item update validation and backend error handling.
- Added notification cleanup when inventory items are deleted or their expiry details change.
- Added notification ID validation.
- Expanded backend automated test coverage.
- Centralized expiry-date calculations into a reusable utility.
- Configured the frontend API base URL using an environment variable.
- Improved inventory search and automatic notification badge updates.
- Improved browser notification handling.
- Added request handling improvements to prevent stale responses.
- Improved loading feedback and accessibility.

Code0 suggestions were reviewed, and selected changes were implemented and tested. Manual browser verification was also performed.

## 10. Database

ExpiryAlert uses MongoDB Atlas to store inventory items and notification records.

### Item Collection

Stores product information such as:

- Item name
- Category
- Quantity
- Purchase date
- Expiry date
- Reminder days
- Notes

### Notification Collection

Stores notification information such as:

- Item reference
- Item name
- Notification type
- Notification message
- Expiry date
- Days remaining
- Read status

## 11. Future Enhancements

- User authentication and authorization.
- Email and SMS expiry reminders.
- Background notification scheduling.
- Advanced inventory analytics.
- Export inventory reports.

## 12. Author

**Sankuri Jeya Sanjana**

B.Tech – Computer Science and Engineering

College: SRK Institute of Technology, Vijayawada, AP

Training Institute: Codegnan – Java Full Stack Training

**GitHub:** https://github.com/SankuriJeyaSanjana

**LinkedIn:** https://www.linkedin.com/in/sankuri-jeya-sanjana-88023b279

Developed as a MERN Stack Full-Stack Development Technical Assignment.
