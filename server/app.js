const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const crypto = require('crypto');
const axios = require('axios');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// MongoDB Connection
mongoose.connect('mongodb+srv://gautam629:71QL63RUx3uvi2Z9@cluster0.iq1s9uw.mongodb.net/esewa', {

}).then(() => {
  console.log('Connected to MongoDB');
}).catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Models
const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  inStock: { type: Boolean, default: true },
  description: String,
  image: String
}, { timestamps: true });

const purchasedItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  paymentMethod: { type: String, default: 'esewa' },
  transactionUuid: String
}, { timestamps: true });

const paymentSchema = new mongoose.Schema({
  transactionId: String,
  pidx: String,
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  gateway: { type: String, default: 'esewa' },
  transactionUuid: { type: String, required: true, unique: true },
  purchasedItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchasedItem' }
}, { timestamps: true });

const Item = mongoose.model('Item', itemSchema);
const PurchasedItem = mongoose.model('PurchasedItem', purchasedItemSchema);
const Payment = mongoose.model('Payment', paymentSchema);

// eSewa Configuration
const ESEWA_CONFIG = {
  merchant_code: process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST',
  secret_key: process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q',
  success_url: process.env.SUCCESS_URL || 'http://localhost:5173/payment-success',
  failure_url: process.env.FAILURE_URL || 'http://localhost:5173/payment-failure',
  payment_url: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
  status_check_url: 'https://rc-epay.esewa.com.np/api/epay/transaction/status/'
};

// Helper function to generate hash
function generateHash(message, secretKey) {
  return crypto.createHmac('sha256', secretKey).update(message).digest('base64');
}

// Routes

// Get all items
app.get('/api/items', async (req, res) => {
  try {
    const items = await Item.find({ inStock: true });
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Initialize eSewa payment
app.post('/api/initialize-esewa', async (req, res) => {
  try {
    const { itemId } = req.body;

    // Find the item
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found' });
    }

    if (!item.inStock) {
      return res.status(400).json({ success: false, error: 'Item out of stock' });
    }

    // Generate unique transaction UUID
    const transactionUuid = crypto.randomUUID();

    // Create purchased item record
    const purchasedItem = new PurchasedItem({
      itemId: item._id,
      totalPrice: item.price,
      status: 'pending',
      paymentMethod: 'esewa',
      transactionUuid
    });
    await purchasedItem.save();

    // Create payment record
    const payment = new Payment({
      productId: item._id,
      amount: item.price,
      status: 'pending',
      transactionUuid,
      purchasedItemId: purchasedItem._id
    });
    await payment.save();

    // Generate hash for eSewa
    const message = `total_amount=${item.price},transaction_uuid=${transactionUuid},product_code=${ESEWA_CONFIG.merchant_code}`;
    const hash = generateHash(message, ESEWA_CONFIG.secret_key);

    // Return payment details
    res.json({
      success: true,
      data: {
        amount: item.price,
        total_amount: item.price,
        transaction_uuid: transactionUuid,
        product_code: ESEWA_CONFIG.merchant_code,
        product_service_charge: 0,
        product_delivery_charge: 0,
        success_url: ESEWA_CONFIG.success_url,
        failure_url: ESEWA_CONFIG.failure_url,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature: hash,
        payment_url: ESEWA_CONFIG.payment_url,
        tax_amount: 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Complete payment verification
app.get('/api/complete-payment', async (req, res) => {
  try {
    const { data } = req.query;

    if (!data) {
      return res.status(400).json({ success: false, error: 'Missing transaction data' });
    }

    // Decode the data (base64 encoded JSON from eSewa)
    let transactionData;
    try {
      transactionData = JSON.parse(Buffer.from(data, 'base64').toString());
    } catch (error) {
      return res.status(400).json({ success: false, error: 'Invalid transaction data' });
    }

    const { transaction_uuid, status, transaction_code } = transactionData;

    // Find the payment record
    const payment = await Payment.findOne({ transactionUuid: transaction_uuid });
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment record not found' });
    }

    // Verify with eSewa status check API
    try {
      const statusResponse = await axios.post(ESEWA_CONFIG.status_check_url, {
        product_code: ESEWA_CONFIG.merchant_code,
        total_amount: payment.amount,
        transaction_uuid: transaction_uuid,
        tax_amount: 0
      });

      const isSuccess = status === 'COMPLETE' && statusResponse.data.status === 'COMPLETE';

      // Update payment status
      payment.status = isSuccess ? 'completed' : 'failed';
      payment.transactionId = transaction_code;
      await payment.save();

      // Update purchased item status
      const purchasedItem = await PurchasedItem.findById(payment.purchasedItemId);
      if (purchasedItem) {
        purchasedItem.status = isSuccess ? 'completed' : 'failed';
        await purchasedItem.save();
      }

      res.json({
        success: true,
        data: {
          status: payment.status,
          transactionId: transaction_code,
          amount: payment.amount,
          transactionUuid: transaction_uuid
        }
      });
    } catch (statusError) {
      // If status check fails, mark as failed
      payment.status = 'failed';
      await payment.save();

      const purchasedItem = await PurchasedItem.findById(payment.purchasedItemId);
      if (purchasedItem) {
        purchasedItem.status = 'failed';
        await purchasedItem.save();
      }

      res.status(400).json({ success: false, error: 'Payment verification failed' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get payment history
app.get('/api/payments', async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('productId', 'name price')
      .populate('purchasedItemId')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Seed dummy data
async function seedData() {
  try {
    const existingItems = await Item.countDocuments();
    if (existingItems === 0) {
      const dummyItems = [
        {
          name: 'Premium Headphones',
          price: 500,
          category: 'Electronics',
          inStock: true,
          description: 'High-quality wireless headphones with noise cancellation',
          image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg'
        },
        {
          name: 'Smartphone Case',
          price: 150,
          category: 'Accessories',
          inStock: true,
          description: 'Durable protective case for smartphones',
          image: 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg'
        },
        {
          name: 'Wireless Mouse',
          price: 300,
          category: 'Electronics',
          inStock: true,
          description: 'Ergonomic wireless mouse with precision tracking',
          image: 'https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg'
        },
        {
          name: 'USB Cable',
          price: 50,
          category: 'Accessories',
          inStock: true,
          description: 'High-speed USB-C charging cable',
          image: 'https://images.pexels.com/photos/163125/circuit-circuit-board-resistor-computer-163125.jpeg'
        }
      ];

      await Item.insertMany(dummyItems);
      console.log('Dummy data seeded successfully');
    }
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

// Initialize dummy data
seedData();

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;