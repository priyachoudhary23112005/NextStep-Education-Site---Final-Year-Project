const Payment = require('../models/Payment')

const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.dbUser._id })
      .sort({ createdAt: -1 })

    res.json(payments)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

module.exports = { getPaymentHistory }