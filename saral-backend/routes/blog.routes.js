const express = require('express');
const router = express.Router();
const multer = require('multer');
const blogController = require('../controllers/blog.controller');
const authenticate = require('../middleware/auth.middleware');

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// --- Public routes ---
router.get('/', blogController.getAllBlogs);
router.get('/search', blogController.searchBlogs);
router.get('/:slug', blogController.getBlogBySlug);

// --- Protected routes ---
router.post('/', authenticate, upload.single('heroImage'), blogController.createBlog);
router.put('/:slug', authenticate, upload.single('heroImage'), blogController.updateBlog);
router.delete('/:slug', authenticate, blogController.deleteBlog);
router.get('/count', authenticate, blogController.getBlogCount);

module.exports = router;
