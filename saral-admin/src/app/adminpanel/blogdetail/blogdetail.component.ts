import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BlogPost, BlogService } from 'src/app/service/blog.service';

@Component({
  selector: 'app-blogdetail',
  templateUrl: './blogdetail.component.html',
  styleUrls: ['./blogdetail.component.scss']
})
export class BlogdetailComponent implements OnInit {

  blogPost: BlogPost | null = null;
  loading = true;
  error = '';

  constructor(
    private blogService: BlogService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');

    if (!slug) {
      this.error = 'Invalid blog slug';
      this.loading = false;
      return;
    }

    this.blogService.getBlogBySlug(slug).subscribe({
      next: (post) => {
        if (!post) {
          this.error = 'Blog not found';
          this.loading = false;
          return;
        }

        // Normalize featured image URL
        if (post.heroImage) {
          const fileName = post.heroImage.replace(/^\/+/, '');
          post.heroImage = `http://localhost:5000/uploads/${fileName}`;
        }

        // Normalize content image URLs
        if (post.content) {
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = post.content;

          tempDiv.querySelectorAll('img').forEach((img: any) => {
            // Normalize path
            let src = img.getAttribute('src') || '';
            src = src.replace(/^\/?uploads\//, 'http://localhost:5000/uploads/');
            img.setAttribute('src', src);

            // Force medium size & center align
              // Force square 250x250
          img.style.width = '250px';
          img.style.height = '250px';
          img.style.objectFit = 'cover'; // crop to fit
          img.style.display = 'block';
          img.style.margin = '20px auto';
          });

          post.content = tempDiv.innerHTML;
        }

        this.blogPost = post;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading blog:', err);
        this.error = 'Failed to load blog post';
        this.loading = false;
      }
    });
  }
}
