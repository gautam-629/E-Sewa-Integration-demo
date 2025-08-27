# eSewa Payment Integration Demo

A full-stack demonstration of eSewa payment gateway integration using React.js, Express.js, and MongoDB.

## Features

### Frontend (React.js)
- Product catalog with items loaded from backend API
- Secure payment initialization with eSewa
- Payment success/failure handling
- Responsive design with modern UI
- Real-time payment verification

### Backend (Express.js)
- RESTful API for product management
- eSewa payment integration with hash generation
- Payment verification and status tracking
- MongoDB integration with Mongoose ODM
- Comprehensive error handling

### Database (MongoDB)
- Item management (products)
- Purchase tracking
- Payment records with transaction history
- Automated data seeding

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- eSewa Merchant Account (for production)

## Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Set up MongoDB:
   - Install MongoDB locally or use MongoDB Atlas
   - The app will connect to `mongodb://localhost:27017/esewa_demo` by default

3. Configure eSewa (optional):
   - For sandbox testing, default credentials are already configured
   - For production, update the `.env` file with your merchant credentials

## Running the Application

Start both frontend and backend servers:
```bash
npm run dev
```

This will start:
- Frontend (Vite): http://localhost:5173
- Backend (Express): http://localhost:3001

## API Endpoints

- `GET /api/items` - Fetch all available products
- `POST /api/initialize-esewa` - Initialize eSewa payment
- `GET /api/complete-payment` - Verify and complete payment
- `GET /api/payments` - Get payment history

## eSewa Integration Details

### Payment Flow
1. User selects a product and clicks "Buy with eSewa"
2. Frontend calls `/api/initialize-esewa` with item ID
3. Backend generates payment hash and returns eSewa form data
4. User is redirected to eSewa payment page
5. After payment, eSewa redirects back with transaction data
6. Backend verifies the payment with eSewa API
7. Database is updated with payment status

### Hash Generation
- Uses HMAC SHA256 with eSewa secret key
- Message format: `total_amount={amount},transaction_uuid={uuid},product_code={merchant_code}`

### Security Features
- Payment verification with eSewa status API
- Transaction UUID for preventing replay attacks
- Secure hash validation
- Database transaction integrity

## Environment Variables

Create a `.env` file in the root directory:

```env
# eSewa Configuration
ESEWA_MERCHANT_CODE=your_merchant_code
ESEWA_SECRET_KEY=your_secret_key
SUCCESS_URL=http://localhost:5173/payment-success
FAILURE_URL=http://localhost:5173/payment-failure

# MongoDB
MONGODB_URI=mongodb://localhost:27017/esewa_demo

# Server
PORT=3001
```

## Database Schema

### Items Collection
- `name`: Product name
- `price`: Product price in NPR
- `category`: Product category
- `inStock`: Availability status
- `description`: Product description
- `image`: Product image URL

### PurchasedItems Collection
- `itemId`: Reference to Item
- `totalPrice`: Final purchase price
- `status`: Purchase status (pending/completed/failed)
- `paymentMethod`: Payment method used
- `transactionUuid`: Unique transaction identifier

### Payments Collection
- `transactionId`: eSewa transaction ID
- `productId`: Reference to Item
- `amount`: Payment amount
- `status`: Payment status
- `transactionUuid`: Unique transaction identifier
- `purchasedItemId`: Reference to PurchasedItem

## Testing

The application includes:
- Dummy product data automatically seeded
- eSewa sandbox integration for testing
- Error handling for various failure scenarios
- Payment status verification

## Production Deployment

For production use:
1. Update eSewa credentials in `.env`
2. Change payment URLs to production endpoints
3. Set up proper MongoDB hosting
4. Configure CORS for your domain
5. Add proper error logging and monitoring

## Support

This is a demonstration project showing eSewa payment integration patterns. For production use, ensure you:
- Test thoroughly with eSewa sandbox
- Implement additional security measures
- Add proper logging and monitoring
- Handle edge cases and error scenarios
- Follow eSewa's latest API documentation