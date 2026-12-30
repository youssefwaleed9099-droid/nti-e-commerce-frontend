import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth/auth-service';
import { FormsModule, NgForm } from '@angular/forms';
import { CartService } from '../../core/services/cart/cart-service';
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(AuthService);
  private _cartService = inject(CartService);
  private toast = inject(ToastService);

  onSubmit(loginForm: NgForm) {
    this.authService.login(loginForm.value).subscribe({
      next: () => {
        this._cartService.mergeCart().subscribe({
          next: () => {},
          error: (err: any) => this.toast.error(err),
        });
      },
      error: (err) => {
        this.toast.error(err);
      },
    });
  }
}
