# The Museum Café - Backend API

A comprehensive backend system for The Museum Café website built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Menu Management** - Full CRUD operations for menu items with bilingual support (English/Khmer)
- **Reservation System** - Handle table bookings with email confirmations
- **Contact Form** - Process customer inquiries with auto-replies
- **User Authentication** - JWT-based auth with role-based access control
- **Admin Dashboard** - Manage reservations, menu, contacts, and users
- **File Upload** - Image upload functionality for menu items
- **Email Notifications** - Automated emails for reservations and contact forms
- **Security** - Helmet, rate limiting, input validation
- **Bilingual Support** - English and Khmer language support throughout

## 📦 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **File Upload**: Multer
- **Email**: Nodemailer
- **Security**: Helmet, CORS, Rate Limiting

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)

### Setup Steps

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Configure environment variables**

Edit `.env` file with your settings:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/museum-cafe
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=The Museum Café <noreply@museumcafe.com>

FRONTEND_URL=http://localhost:3000

ADMIN_EMAIL=admin@museumcafe.com
ADMIN_PASSWORD=admin123
```

5. **Seed the database** (optional but recommended for testing)
```bash
npm run seed
```

This creates:
- Sample menu items (Khmer & International dishes, coffee, desserts, cocktails)
- Admin user account

## 🎯 Running the Server

### Development Mode
```bash
npm run dev
```
Auto-restarts on file changes using nodemon.

### Production Mode
```bash
npm start
```

Server will start on `http://localhost:5000`

## 📚 API Endpoints

### Menu Routes (`/api/menu`)
- `GET /api/menu` - Get all menu items (supports filtering by category, availability, etc.)
- `GET /api/menu/:id` - Get single menu item
- `POST /api/menu` - Create menu item (Admin/Manager only)
- `PUT /api/menu/:id` - Update menu item (Admin/Manager only)
- `DELETE /api/menu/:id` - Delete menu item (Admin only)

### Reservation Routes (`/api/reservations`)
- `POST /api/reservations` - Create new reservation
- `GET /api/reservations` - Get reservations (with optional email filter)
- `GET /api/reservations/:id` - Get single reservation
- `PUT /api/reservations/:id` - Update reservation (Admin/Manager only)
- `DELETE /api/reservations/:id` - Cancel reservation (Admin/Manager only)

### Contact Routes (`/api/contact`)
- `POST /api/contact` - Submit contact form

### Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Register new user (Admin only)
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current logged in user
- `PUT /api/auth/updateprofile` - Update user profile

### Admin Routes (`/api/admin`)
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/reservations` - Get all reservations with advanced filtering
- `GET /api/admin/contacts` - Get all contact messages
- `PUT /api/admin/contacts/:id` - Update contact message status
- `GET /api/admin/users` - Get all users (Admin only)

### Upload Routes (`/api/upload`)
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/multiple` - Upload multiple images

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Roles & Permissions
- **Admin**: Full access to all features
- **Manager**: Can manage menu, reservations, and view reports
- **Staff**: Limited access based on assigned permissions

## 📝 Sample API Requests

### Get Menu Items
```bash
curl http://localhost:5000/api/menu
```

### Filter Menu by Category
```bash
curl http://localhost:5000/api/menu?category=Khmer%20Cuisine&available=true
```

### Create Reservation
```bash
curl -X POST http://localhost:5000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "John Doe",
    "email": "john@example.com",
    "phone": "+855123456789",
    "date": "2024-01-15",
    "time": "19:00",
    "partySize": 4,
    "eventType": "Regular Dining"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@museumcafe.com",
    "password": "admin123"
  }'
```

Response includes JWT token for authenticated requests.

## 🗂️ Project Structure

```
backend/
├── models/           # Database models
│   ├── MenuItem.js
│   ├── Reservation.js
│   ├── ContactMessage.js
│   └── User.js
├── routes/           # API routes
│   ├── menu.js
│   ├── reservations.js
│   ├── contact.js
│   ├── auth.js
│   ├── admin.js
│   └── upload.js
├── middleware/       # Custom middleware
│   └── auth.js
├── scripts/          # Utility scripts
│   └── seedData.js
├── uploads/          # Uploaded files
│   └── images/
├── server.js         # Main server file
├── package.json
└── .env.example
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Tokens**: Secure authentication with configurable expiration
- **Rate Limiting**: Prevents brute-force attacks
- **Helmet**: Sets security HTTP headers
- **Input Validation**: Server-side validation with express-validator
- **CORS Protection**: Configured for specific origins
- **File Upload Restrictions**: Type and size limits on uploads

## ✉️ Email Configuration

### Gmail Setup
1. Enable 2-factor authentication
2. Generate an App Password
3. Use the App Password in `.env`

### Alternative SMTP Providers
- SendGrid
- Mailgun
- AWS SES
- Any SMTP service

## 🌐 Frontend Integration

Update your frontend API calls to point to:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Example fetch request:
```javascript
// Get menu items
fetch('http://localhost:5000/api/menu')
  .then(res => res.json())
  .then(data => console.log(data));

// Create reservation
fetch('http://localhost:5000/api/reservations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(reservationData)
});
```

## 🧪 Testing

Test endpoints using:
- **Postman** - Import collection (coming soon)
- **Insomnia** - REST client
- **curl** - Command line
- **Browser** - For GET requests

## 📊 Default Data

After running `npm run seed`:

**Admin Credentials:**
- Email: `admin@museumcafe.com`
- Password: `admin123`

**Sample Menu Items:**
- Fish Amok (អាម៉ុកត្រី)
- Lok Lak (ឡុកឡាក់)
- Cambodian Spring Rolls
- Classic Burger
- Traditional Khmer Coffee
- Mango Sticky Rice (ស្ករត្នោតម្នាស់)
- And more...

## 🚨 Error Handling

All errors return consistent JSON format:
```json
{
  "status": "error",
  "message": "Error description"
}
```

Success responses:
```json
{
  "status": "success",
  "message": "Success message",
  "data": { ... }
}
```

## 📈 Future Enhancements

- [ ] Payment gateway integration
- [ ] Real-time notifications (WebSocket)
- [ ] Advanced analytics & reporting
- [ ] Multi-language email templates
- [ ] SMS notifications
- [ ] Table management system
- [ ] Inventory management
- [ ] Customer reviews & ratings
- [ ] Loyalty program
- [ ] Mobile app API

## 🤝 Support

For issues or questions:
- Check existing issues
- Review API documentation
- Test with sample credentials

## 📄 License

MIT License - feel free to use for your projects!

---

**Built with ❤️ for The Museum Café**
