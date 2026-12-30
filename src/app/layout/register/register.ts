import { Component, inject } from '@angular/core';
import { UsersService } from '../../core/services/users/users-service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth/auth-service'; 
import { CartService } from '../../core/services/cart/cart-service'; 
import { Router } from '@angular/router'; 
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private usersService = inject(UsersService);
  private authService = inject(AuthService); 
  private cartService = inject(CartService); 
  private router = inject(Router); 
  private toast = inject(ToastService);


  userForm: FormGroup = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]),
  });

  onSubmit() {
    if (this.userForm.invalid) return;

    this.usersService.register(this.userForm.value).subscribe({
      next: () => {
        this.toast.success('User registered');

        this.authService
          .login({
            email: this.userForm.value.email,
            password: this.userForm.value.password,
          })
          .subscribe({
            next: () => {
              this.cartService.mergeCart().subscribe({
                next: () => {
                  this.router.navigate(['/']);
                },
                error: (err: any) => this.toast.error(err),
              });
            },
            error: (err: any) => this.toast.error(err),
          });

        // نسيب الفورم فاضي
        this.userForm.reset({
          username: '',
          email: '',
          password: '',
          phone: '',
        });
      },
      error: (err: any) => this.toast.error(err),
    });
  }
}
