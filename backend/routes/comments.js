const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// @route   POST api/comments
// @desc    Add a new comment (public)
// @access  Public
router.post('/', async (req, res) => {
    const { product_id, user_name, rating, comment_text } = req.body;

    try {
        // Verify product exists
        const product = await Product.findById(product_id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        const newComment = new Comment({
            product_id,
            user_name,
            rating,
            comment_text
        });

        const comment = await newComment.save();
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/comments/product/:product_id
// @desc    Get all APPROVED comments for a specific product
// @access  Public
router.get('/product/:product_id', async (req, res) => {
    try {
        const comments = await Comment.find({
            product_id: req.params.product_id,
            status: 'approved'
        }).sort({ created_at: -1 });

        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/comments
// @desc    Get all comments (Admin view)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const comments = await Comment.find()
            .populate('product_id', 'name')
            .sort({ created_at: -1 });
        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/comments/:id/status
// @desc    Approve or reject a comment
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
    const { status } = req.body;
    if (!['pending', 'approved'].includes(status)) {
        return res.status(400).json({ msg: 'Invalid status' });
    }

    try {
        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!comment) return res.status(404).json({ msg: 'Comment not found' });
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/comments/:id
// @desc    Delete a comment
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findByIdAndDelete(req.params.id);
        if (!comment) return res.status(404).json({ msg: 'Comment not found' });
        res.json({ msg: 'Comment deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
