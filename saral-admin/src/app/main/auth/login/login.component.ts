import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
loginForm!: FormGroup;
  showPassword = false;
  isLoading = false;

  message: string = '';
  messageType: 'success' | 'error' | 'warning' = 'success';

  isLocked = false;
  lockSeconds = 0;
  private lockInterval?: any;
  private failedAttempts = 0;

  private readonly MAX_ATTEMPTS = 5;
  private readonly LOCK_TIME = 300; // 5 minutes in seconds

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
      rememberMe: [false]
    });
  }

  ngOnDestroy(): void {
    if (this.lockInterval) clearInterval(this.lockInterval);
  }

  // ---- FORM GETTERS ----
  get controls() { return this.loginForm.controls; }
  get email() { return this.controls['email']; }
  get password() { return this.controls['password']; }

  get emailErr() {
    const c = this.email;
    if (!c.touched) return false;
    if (c.hasError('required')) return 'Email is required';
    if (c.hasError('email')) return 'Invalid email';
    if (c.hasError('maxlength')) return 'Max 100 characters allowed';
    return false;
  }

  get passwordErr() {
    const c = this.password;
    if (!c.touched) return false;
    if (c.hasError('required')) return 'Password is required';
    if (c.hasError('minlength')) return 'Password must be at least 6 characters';
    if (c.hasError('maxlength')) return 'Max 100 characters allowed';
    return false;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  // ---- SUBMIT ----
  handleSubmit(): void {
    const { email, password } = this.loginForm.value;

    // Restore lock only for this email
    this.restoreLockState(email);

    if (this.isLocked) {
      this.setMessage(
        `Account is locked. Please wait ${this.lockSeconds} seconds.`,
        'error',
        true
      );
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.setMessage('Please fill all required fields correctly.', 'error');
      return;
    }

    this.isLoading = true;

    this.authService.login({ email, password }).subscribe({
      next: (res: any) => {
        this.isLoading = false;

        // Successful login → reset everything for this user
        this.failedAttempts = 0;
        this.resetLockState(email);

        if (res.token) this.authService.setToken(res.token);
        if (res.user) this.authService.setUser(res.user);

        this.loginForm.reset();
        this.router.navigate([res.redirectUrl || '/adminpanel/admindashboard']);
        this.setMessage('Login successful!', 'success');
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.failedAttempts++;

        if (this.failedAttempts >= this.MAX_ATTEMPTS) {
          // Lock account for this email
          this.startLock(email, this.LOCK_TIME);
        } else {
          const attemptsLeft = this.MAX_ATTEMPTS - this.failedAttempts;
          this.setMessage(`Invalid credentials. ${attemptsLeft} attempts remaining.`, 'error');
        }
      }
    });
  }

  // ---- ACCOUNT LOCK LOGIC ----
  private startLock(email: string, seconds: number) {
    this.isLocked = true;
    this.lockSeconds = seconds;

    // Save lockUntil in localStorage per user
    const lockUntil = Date.now() + seconds * 1000;
    localStorage.setItem(`lockUntil_${email}`, lockUntil.toString());

    this.setMessage(
      `Account is locked. Please wait ${this.lockSeconds} seconds.`,
      'error',
      true
    );

    if (this.lockInterval) clearInterval(this.lockInterval);

    this.lockInterval = setInterval(() => {
      this.lockSeconds--;
      this.setMessage(
        `Account is locked. Please wait ${this.lockSeconds} seconds.`,
        'error',
        true
      );

      if (this.lockSeconds <= 0) this.resetLockState(email);
    }, 1000);
  }

  private resetLockState(email?: string) {
    this.isLocked = false;
    this.lockSeconds = 0;
    this.failedAttempts = 0;
    if (this.lockInterval) clearInterval(this.lockInterval);
    if (email) localStorage.removeItem(`lockUntil_${email}`);
  }

  private restoreLockState(email: string) {
    const lockUntil = localStorage.getItem(`lockUntil_${email}`);
    if (lockUntil) {
      const remaining = Math.floor((+lockUntil - Date.now()) / 1000);
      if (remaining > 0) this.startLock(email, remaining);
      else localStorage.removeItem(`lockUntil_${email}`);
    }
  }

  // ---- TOAST MESSAGE ----
  private setMessage(msg: string, type: 'success' | 'error' | 'warning', persistent = false) {
    this.message = msg;
    this.messageType = type;

    if (!persistent) {
      setTimeout(() => (this.message = ''), 4000);
    }
  }
}
