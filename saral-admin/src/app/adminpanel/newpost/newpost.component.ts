import { Component } from '@angular/core';
import Quill from 'quill';
import { BlogService } from '../../service/blog.service';

// Custom Image Format for Quill to enforce centered and fixed width
const ImageFormat: any = Quill.import('formats/image');

class CustomImageFormat extends ImageFormat {
  static formats(domNode: any) {
    return {}; // no attributes needed
  }

  format(name: string, value: any) {
    const node = (this as any).domNode as HTMLElement;
    // Force all images to be centered and width 350px in editor
    node.style.display = 'block';
    node.style.margin = '20px auto';
    node.style.alignContent = 'center'
    node.style.width = '200px';
    node.style.height = 'auto';
  }
}

Quill.register('formats/image', CustomImageFormat, true);

// Register the custom image format
Quill.register('formats/image', CustomImageFormat, true);

interface BlogPost {
  title: string;
  slug: string;
  content: string;
  category: string[];
  tags: string[];
  heroImage: string | null;
  publishDate: string;
  author: string;
  status: 'draft' | 'published';
   featured?: boolean;
}

@Component({
  selector: 'app-newpost',
  templateUrl: './newpost.component.html',
  styleUrls: ['./newpost.component.scss']
})
export class NewpostComponent {
  blogPost: BlogPost = {
    title: '',
    slug: '',
    content: '',
    category: [],
    tags: [],
    heroImage: null,
    publishDate: new Date().toISOString().split('T')[0],
    author: '',
    status: 'draft',
     featured: false

  };

  modules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ header: 1 }, { header: 2 }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ script: 'sub' }, { script: 'super' }],
      [{ indent: '-1' }, { indent: '+1' }],
      [{ direction: 'rtl' }],
      [{ size: ['auto'] }], // keep text sizing flexible
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      [{ font: [] }],
      ['clean'],
      ['link', 'image', 'video']
    ]
  };

  selectedFile: File | null = null;
  imagePreview: string | null = null;

  availableCategories: string[] = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Education'];
  availableTags: string[] = ['Angular', 'Quill', 'JavaScript', 'WebDev', 'Tips'];

  constructor(private blogService: BlogService) {}

  generateSlug(title: string): string {
    return title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
  }

  onTitleChange(title: string) {
    this.blogPost.slug = this.generateSlug(title);
  }

  toggleItem(item: string, type: 'category' | 'tag') {
    const list = type === 'category' ? this.blogPost.category : this.blogPost.tags;
    const index = list.indexOf(item);
    index > -1 ? list.splice(index, 1) : list.push(item);
  }

  removeItem(item: string, type: 'category' | 'tag') {
    const list = type === 'category' ? this.blogPost.category : this.blogPost.tags;
    const index = list.indexOf(item);
    if (index > -1) list.splice(index, 1);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.imagePreview = e.target.result;
      this.blogPost.heroImage = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.blogPost.heroImage = null;
  }

  submitBlog(status: 'draft' | 'published') {
  if (!this.blogPost.title || !this.blogPost.content) {
    alert('Please fill in title and content!');
    return;
  }

  this.blogPost.status = status;

  // Process content HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = this.blogPost.content;

  // Loop through all images and force centered + width 350px
  tempDiv.querySelectorAll('img').forEach((img: HTMLImageElement) => {
  img.removeAttribute('data-size'); // remove Quill attributes
  img.removeAttribute('data-align');
  img.style.display = 'block';
  img.style.margin = '20px auto';
  img.style.width = '250px';
  img.style.height = '250px'; // force square
  img.style.objectFit = 'cover'; // crop to fit without distortion
});

  // Save processed HTML back
  this.blogPost.content = tempDiv.innerHTML;

  // Extract images for server metadata
  const images = Array.from(tempDiv.querySelectorAll('img')).map((img: HTMLImageElement) => ({
    src: img.getAttribute('src')
  }));

  const formData = new FormData();
  formData.append('title', this.blogPost.title);
  formData.append('slug', this.blogPost.slug);
  formData.append('content', this.blogPost.content);
  formData.append('images', JSON.stringify(images));
  formData.append('category', JSON.stringify(this.blogPost.category));
  formData.append('tags', JSON.stringify(this.blogPost.tags));
  formData.append('author', this.blogPost.author);
  formData.append('publishDate', this.blogPost.publishDate);
  formData.append('status', this.blogPost.status);
    formData.append('featured', JSON.stringify(this.blogPost.featured)); 

  if (this.selectedFile) formData.append('heroImage', this.selectedFile);

  this.blogService.createBlog(formData).subscribe({
    next: () => alert(`Blog ${status} successfully created!`),
    error: (err) => console.error(err)
  });
}


  saveAsDraft() {
    this.submitBlog('draft');
  }

  publish() {
    this.submitBlog('published');
  }

  preview() {
    const previewWindow = window.open('', '_blank');
    if (!previewWindow) return;

    previewWindow.document.write(`
      <html>
        <head>
          <title>${this.blogPost.title}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; background: #f9f9f9; margin:0; padding:0; }
            .container { max-width:800px; margin:40px auto; padding:30px; background:#fff; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.1);}
            .content img, .container img { 
              display: block;
              margin: 20px auto;
              width: 500px;
              height: auto;
              max-width: 100%;
            }
          </style>
        </head>
        <body>
           <div class="container">
            ${this.blogPost.featured ? '<span style="color:#fff;background:#007bff;padding:5px 10px;border-radius:4px;font-size:0.9rem;">FEATURED</span>' : ''}
            <h1>${this.blogPost.title}</h1>
            <p><strong>Author:</strong> ${this.blogPost.author}</p>
            <p><strong>Date:</strong> ${new Date(this.blogPost.publishDate).toLocaleDateString()}</p>
            ${this.blogPost.heroImage ? `<img src="${this.blogPost.heroImage}" style="width:100%; margin-bottom:20px;">` : ''}
            <div class="content">${this.blogPost.content}</div>
          </div>
        </body>
      </html>
    `);

    previewWindow.document.close();
  }
}
