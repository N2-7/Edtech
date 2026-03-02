const mongoose = require('mongoose');
const Receipt = require('./models/Receipt');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const testReceiptQuery = async () => {
  try {
    console.log('🔍 Testing receipt query...');
    
    // Test simple query
    const allReceipts = await Receipt.find({});
    console.log('✅ Simple query successful:', allReceipts.length, 'receipts');
    
    // Test query with lean
    const leanReceipts = await Receipt.find({}).lean();
    console.log('✅ Lean query successful:', leanReceipts.length, 'receipts');
    
    // Test populate with lean
    const populatedReceipts = await Receipt.find({})
      .populate('user', 'name email')
      .populate('course', 'title')
      .lean();
    console.log('✅ Populate lean query successful:', populatedReceipts.length, 'receipts');
    
    populatedReceipts.forEach((receipt, index) => {
      console.log(`${index + 1}. ${receipt.receiptNumber} - User: ${receipt.user?.name || 'Unknown'} - Course: ${receipt.course?.title || 'Unknown'}`);
    });
    
  } catch (error) {
    console.error('❌ Error testing receipt query:', error);
  } finally {
    mongoose.connection.close();
  }
};

testReceiptQuery();
