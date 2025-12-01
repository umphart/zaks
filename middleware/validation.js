// middleware/validation.js
const validateRecord = (req, res, next) => {
  console.log('=== VALIDATION MIDDLEWARE ===');
  console.log('Request body:', req.body);
  console.log('Request headers:', req.headers['content-type']);
  
  const { item_name, weight, price_per_kg, amount, supplier_name, transaction_date } = req.body;

  // Log each field
  console.log('Field values:', {
    item_name: item_name,
    weight: weight,
    price_per_kg: price_per_kg,
    amount: amount,
    supplier_name: supplier_name,
    transaction_date: transaction_date
  });

  // Check required fields
  if (!item_name) {
    console.log('Missing item_name');
    return res.status(400).json({
      success: false,
      message: 'Item name is required'
    });
  }
  
  if (!weight) {
    console.log('Missing weight');
    return res.status(400).json({
      success: false,
      message: 'Weight is required'
    });
  }
  
  if (!supplier_name) {
    console.log('Missing supplier_name');
    return res.status(400).json({
      success: false,
      message: 'Supplier name is required'
    });
  }
  
  if (!transaction_date) {
    console.log('Missing transaction_date');
    return res.status(400).json({
      success: false,
      message: 'Transaction date is required'
    });
  }

  // Validate weight is a positive number
  const weightNum = parseFloat(weight);
  if (isNaN(weightNum) || weightNum <= 0) {
    console.log('Invalid weight:', weight);
    return res.status(400).json({
      success: false,
      message: 'Weight must be a positive number'
    });
  }

  if (item_name === 'Pot') {
    console.log('Validating Pot item');
    // For Pot, amount is required
    if (amount === undefined || amount === null || amount === '') {
      console.log('Missing amount for Pot');
      return res.status(400).json({
        success: false,
        message: 'Amount is required for Pot items'
      });
    }
    
    // Validate amount is a positive number
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      console.log('Invalid amount:', amount);
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number for Pot items'
      });
    }
    
    console.log('Pot validation passed');
  } else {
    console.log('Validating non-Pot item:', item_name);
    // For other items, price per kg is required
    if (price_per_kg === undefined || price_per_kg === null || price_per_kg === '') {
      console.log('Missing price_per_kg for', item_name);
      return res.status(400).json({
        success: false,
        message: 'Price per kg is required for non-Pot items'
      });
    }
    
    // Validate price per kg is a positive number
    const priceNum = parseFloat(price_per_kg);
    if (isNaN(priceNum) || priceNum <= 0) {
      console.log('Invalid price_per_kg:', price_per_kg);
      return res.status(400).json({
        success: false,
        message: 'Price per kg must be a positive number'
      });
    }
    
    console.log('Non-Pot validation passed');
  }

  console.log('=== VALIDATION PASSED ===');
  next();
};

module.exports = validateRecord;