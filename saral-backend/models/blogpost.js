const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    category: [{ type: String }],
    tags: [{ type: String }],
    heroImage: { type: String },
    publishDate: { type: Date, default: Date.now },
    author: { type: String, required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

blogSchema.pre('validate', function(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toString()                   
      .toLowerCase()               
      .trim()                      
      .replace(/[^a-z0-9]+/g, '-')  
      .replace(/^-+|-+$/g, '');     
  }
  next();
});

const BlogPost = mongoose.model('BlogPost', blogSchema);
module.exports = BlogPost;
