const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

// @route   GET api/stats
// @desc    Get dashboard stats (Admin only)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalComments = await Comment.countDocuments();

        // Additional simple analytics
        const pendingComments = await Comment.countDocuments({ status: 'pending' });

        // Group distinct categories (from Product)
        const distinctCategories = await Product.distinct('category');
        const categoriesCount = distinctCategories.length;

        res.json({
            totalProducts,
            totalComments,
            pendingComments,
            categoriesCount
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
