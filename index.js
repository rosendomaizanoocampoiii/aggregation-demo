const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/aggregationDB';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Database Connected successfully!');
    console.log(`📦 Database: ${mongoose.connection.name}`);

    const salesSchema = new mongoose.Schema({
      productName: { type: String, required: true },
      category: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true }
    });

    const Sale = mongoose.model('Sale', salesSchema);

    await Sale.deleteMany({});
    console.log('🗑️ Cleared existing sales data');

    const sampleSales = [
      { productName: 'Laptop', category: 'Electronics', price: 1200, quantity: 2 },
      { productName: 'Mouse', category: 'Electronics', price: 25, quantity: 10 },
      { productName: 'Keyboard', category: 'Electronics', price: 75, quantity: 5 },
      { productName: 'Monitor', category: 'Electronics', price: 300, quantity: 3 },
      { productName: 'Office Chair', category: 'Furniture', price: 200, quantity: 5 },
      { productName: 'Desk', category: 'Furniture', price: 350, quantity: 3 },
      { productName: 'Bookshelf', category: 'Furniture', price: 150, quantity: 4 },
      { productName: 'Notebook', category: 'Stationery', price: 5, quantity: 50 },
      { productName: 'Pen Set', category: 'Stationery', price: 15, quantity: 20 },
      { productName: 'Marker Set', category: 'Stationery', price: 10, quantity: 15 }
    ];

    const inserted = await Sale.insertMany(sampleSales);
    console.log(`✅ Inserted ${inserted.length} sample sales records`);
    console.log('📝 Sample Data Ready!\n');

    console.log('========================================');
    console.log('STEP 3: BASIC AGGREGATION');
    console.log('========================================\n');

    console.log('📌 Subtask 3.1: $match Stage (Filter Electronics)');
    const electronics = await Sale.aggregate([
      { $match: { category: 'Electronics' } }
    ]);
    console.log(`Found ${electronics.length} electronics products:`);
    electronics.forEach(item => {
      console.log(`   - ${item.productName}: $${item.price} x ${item.quantity}`);
    });
    console.log();

    console.log('📌 Subtask 3.2: $group Stage (Group by Category)');
    const categoryStats = await Sale.aggregate([
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } }
        }
      }
    ]);
    console.log('Category Statistics:');
    categoryStats.forEach(stat => {
      console.log(`   Category: ${stat._id}`);
      console.log(`      Products: ${stat.totalProducts}`);
      console.log(`      Quantity Sold: ${stat.totalQuantity}`);
      console.log(`      Revenue: $${stat.totalRevenue}`);
    });
    console.log();

    console.log('========================================');
    console.log('STEP 4: ADVANCED AGGREGATION');
    console.log('========================================\n');

    console.log('📌 Subtask 4.1: $project Stage (Restructure Fields)');
    const projected = await Sale.aggregate([
      {
        $project: {
          _id: 0,
          productName: 1,
          category: 1,
          unitPrice: '$price',
          totalAmount: { $multiply: ['$price', '$quantity'] }
        }
      },
      { $limit: 5 }
    ]);
    console.log('Products with calculated totalAmount:');
    projected.forEach(item => {
      console.log(`   ${item.productName} (${item.category}): $${item.unitPrice} each → Total: $${item.totalAmount}`);
    });
    console.log();

    console.log('📌 Subtask 4.2: $sort Stage (Sort by Price Descending)');
    const sorted = await Sale.aggregate([
      { $sort: { price: -1 } }
    ]);
    console.log('Products sorted by price (highest first):');
    sorted.forEach((item, index) => {
      console.log(`   ${index + 1}. ${item.productName}: $${item.price}`);
    });
    console.log();

    console.log('========================================');
    console.log('STEP 5: COMBINE MULTIPLE STAGES');
    console.log('========================================\n');

    console.log('📌 Subtask 5.1: Complete Aggregation Pipeline');
    const pipelineResult = await Sale.aggregate([
      {
        $match: {
          price: { $gt: 50 }
        }
      },
      {
        $group: {
          _id: '$category',
          totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } },
          averagePrice: { $avg: '$price' },
          productCount: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalRevenue: 1,
          averagePrice: { $round: ['$averagePrice', 2] },
          productCount: 1
        }
      },
      {
        $sort: { totalRevenue: -1 }
      }
    ]);

    console.log('Complete Pipeline Results (Categories with products > $50):');
    console.log('========================================================');
    pipelineResult.forEach((result, index) => {
      console.log(`${index + 1}. Category: ${result.category}`);
      console.log(`   Total Revenue: $${result.totalRevenue}`);
      console.log(`   Average Price: $${result.averagePrice}`);
      console.log(`   Product Count: ${result.productCount}`);
      console.log('------------------------------------------------');
    });

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed. Lab completed!');

  })
  .catch((error) => {
    console.error('❌ Database Connection Error:', error.message);
  });