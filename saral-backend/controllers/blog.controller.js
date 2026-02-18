const BlogPost = require('../models/blogpost'); // Ensure the filename matches exactly
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// --- Helper: Parse HTML & save base64 images
function parseHtmlContent(html) {
  const $ = cheerio.load(html);

  $('img').each((i, img) => {
    const src = $(img).attr('src');
    if (src && src.startsWith('data:image')) {
      const matches = src.match(/^data:image\/(\w+);base64,(.+)$/);
      if (matches) {
        const ext = matches[1];
        const data = matches[2];
        const filename = `image_${Date.now()}_${i}.${ext}`;
        const filepath = path.join(uploadDir, filename);

        try {
          fs.writeFileSync(filepath, Buffer.from(data, 'base64'));
          $(img).attr('src', `/uploads/${filename}`);
        } catch (err) {
          console.error('Error saving base64 image:', err);
        }
      }
    }
  });

  return $.html();
}

// --- CREATE BLOG
// --- CREATE BLOG
const createBlog = async (req, res) => {
  try {
    const { title, slug, content, category, tags, publishDate, author, status, featured } = req.body;

    if (!title || !content || !author) {
      return res.status(400).json({ message: 'Title, content, and author are required' });
    }

    const parsedCategory = Array.isArray(category) ? category : category ? JSON.parse(category) : [];
    const parsedTags = Array.isArray(tags) ? tags : tags ? JSON.parse(tags) : [];

    const parsedContent = parseHtmlContent(content);

    // Generate slug if not provided
    let blogSlug = slug || title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

    // Ensure slug is unique
    const slugExists = await BlogPost.findOne({ slug: blogSlug });
    if (slugExists) blogSlug += '-' + Date.now();

    const newBlog = new BlogPost({
      title,
      slug: blogSlug,
      content: parsedContent,
      category: parsedCategory,
      tags: parsedTags,
      publishDate: publishDate || new Date(),
      author,
      status: status || 'draft',
      featured: featured === true || featured === 'true', // <-- new field
      heroImage: req.file ? req.file.filename : null
    });

    await newBlog.save();
    res.status(201).json({ message: 'Blog created successfully', blog: newBlog });

  } catch (err) {
    console.error('CREATE BLOG ERROR:', err);
    if (err.code === 11000) return res.status(400).json({ message: 'Slug already exists' });
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- UPDATE BLOG
const updateBlog = async (req, res) => {
  try {
    const blog = await BlogPost.findOne({ slug: req.params.slug });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const { title, content, category, tags, publishDate, author, status, featured } = req.body;

    if (title) blog.title = title;
    if (content) blog.content = parseHtmlContent(content);
    if (category) blog.category = Array.isArray(category) ? category : JSON.parse(category);
    if (tags) blog.tags = Array.isArray(tags) ? tags : JSON.parse(tags);
    if (publishDate) blog.publishDate = publishDate;
    if (author) blog.author = author;
    if (status) blog.status = status;
    if (featured !== undefined) blog.featured = featured === true || featured === 'true'; // <-- new field
    if (req.file) blog.heroImage = req.file.filename;

    await blog.save();
    res.status(200).json({ message: 'Blog updated successfully', blog });

  } catch (err) {
    console.error('UPDATE BLOG ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- GET ALL BLOGS
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await BlogPost.find().sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (err) {
    console.error('GET ALL BLOGS ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- GET BLOG BY SLUG
const getBlogBySlug = async (req, res) => {
  try {
    const blog = await BlogPost.findOne({ slug: req.params.slug });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.status(200).json(blog);
  } catch (err) {
    console.error('GET BLOG ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- DELETE BLOG
const deleteBlog = async (req, res) => {
  try {
    const blog = await BlogPost.findOne({ slug: req.params.slug });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    if (blog.heroImage) {
      const filePath = path.join(uploadDir, blog.heroImage);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await blog.deleteOne();
    res.status(200).json({ message: 'Blog deleted successfully' });
  } catch (err) {
    console.error('DELETE BLOG ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- BLOG COUNT
const getBlogCount = async (req, res) => {
  try {
    const count = await BlogPost.countDocuments();
    res.status(200).json({ total: count });
  } catch (err) {
    console.error('BLOG COUNT ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

// --- SEARCH BLOGS
const searchBlogs = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Query required' });

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const blogs = await BlogPost.find({
      $or: [
        { title: { $regex: escaped, $options: 'i' } },
        { content: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
        { tags: { $regex: escaped, $options: 'i' } }
      ]
    });

    if (!blogs.length) return res.status(404).json({ message: 'No blogs found' });
    res.status(200).json(blogs);
  } catch (err) {
    console.error('SEARCH BLOGS ERROR:', err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
};

module.exports = {
  createBlog,
  updateBlog,
  getAllBlogs,
  getBlogBySlug,
  deleteBlog,
  getBlogCount,
  searchBlogs
};
