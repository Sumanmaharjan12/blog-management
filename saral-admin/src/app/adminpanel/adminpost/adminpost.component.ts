import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BlogPost, BlogService } from '../../service/blog.service';

@Component({
  selector: 'app-adminpost',
  templateUrl: './adminpost.component.html',
  styleUrls: ['./adminpost.component.scss']
})
export class AdminpostComponent implements OnInit {
  posts: BlogPost[] = [];
  loading = true;
  error = '';
  showModal = false;

  postForm: FormGroup;
  selectedImage: File | null = null;

  constructor(private blogService: BlogService, private fb: FormBuilder) {
    // Reactive form
    this.postForm = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      category: ['', Validators.required],
      tags: ['', Validators.required],
      status: ['draft', Validators.required],
      author: ['', Validators.required],
      heroImage: [null],
      featured: [false]
    });
  }

  ngOnInit() {
    this.loadPosts();
  }

  loadPosts() {
    this.loading = true;
    this.blogService.getAllBlogs().subscribe({
      next: (data) => {
        this.posts = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err;
        this.loading = false;
      }
    });
  }

  openCreateModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.postForm.reset();
    this.selectedImage = null;
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.selectedImage = event.target.files[0];
    }
  }

  savePost() {
    if (this.postForm.invalid) return;

    const formData = new FormData();
    formData.append('title', this.postForm.value.title);
    formData.append('content', this.postForm.value.content);
    formData.append('author', this.postForm.value.author);
    formData.append('status', this.postForm.value.status);
    formData.append('publishDate', new Date().toISOString());
    formData.append('category', JSON.stringify([this.postForm.value.category]));
    formData.append('tags', JSON.stringify(this.postForm.value.tags.split(',')));
     formData.append('featured', this.postForm.value.featured);

    if (this.selectedImage) {
      formData.append('featuredImage', this.selectedImage);
    }

    this.blogService.createBlog(formData).subscribe({
      next: (createdBlog) => {
        this.posts.unshift(createdBlog); // add to the top of table
        this.closeModal();
      },
      error: (err) => alert(err)
    });
  }

  editPost(post: BlogPost) {
    alert('Edit post: ' + post.title);
    // You can implement edit modal logic here
  }

  deletePost(post: BlogPost, index: number) {
    if (!confirm('Are you sure to delete this post?')) return;

    this.blogService.deleteBlog(post._id!).subscribe({
      next: () => this.posts.splice(index, 1),
      error: () => alert('Failed to delete post.')
    });
  }
}
