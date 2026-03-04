const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const { upload, cloudinary } = require('../config/cloudinary');

// @route   GET api/products
// @desc    Get all products (with pagination limit)
// @access  Public (so Shop frontend can fetch without login)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;

        const total = await Product.countDocuments();
        const products = await Product.find().sort({ created_at: -1 }).skip(startIndex).limit(limit);

        res.json({
            data: products,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });
        res.json(product);
    } catch (err) {
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST api/products
// @desc    Add new product
// @access  Private (Admin only)
router.post('/', auth, upload.single('image'), async (req, res) => {
    const { name, category, price, description, stock } = req.body;

    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'Please upload an image' });
        }

        const newProduct = new Product({
            name,
            category,
            price,
            description,
            stock,
            image_url: req.file.path // URL provided by Cloudinary
        });

        const product = await newProduct.save();
        res.json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/products/:id
// @desc    Update a product
// @access  Private
router.put('/:id', auth, upload.single('image'), async (req, res) => {
    const { name, category, price, description, stock } = req.body;

    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        // Build product object
        const productFields = {};
        if (name) productFields.name = name;
        if (category) productFields.category = category;
        if (price) productFields.price = price;
        if (description) productFields.description = description;
        if (stock) productFields.stock = stock;
        if (req.file) {
            // User uploaded a new image, update URL
            productFields.image_url = req.file.path;
        }

        product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: productFields },
            { new: true }
        );

        res.json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/products/:id
// @desc    Delete a product
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        // Optional: Extract public ID from image_url and delete from Cloudinary
        // await cloudinary.uploader.destroy(public_id);

        await Product.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Product removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
