import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CartService } from '../../core/services/cart/cart-service';
import { ICartItem, ICartProduct } from '../../core/models/cart.model';
import { env } from '../../../../environment/env';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart implements OnInit {
  private _cartService = inject(CartService);
  private _cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastService);
  cartItems: ICartItem[] = [];
  totalPrice = 0;
  staticURL = env.staticURL;

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart() {
    this._cartService.getCart().subscribe((res: ICartItem[]) => {
      this.cartItems = res;
      this.calcTotal();
      this._cdr.detectChanges();
    });
  }

  updateQuantity(productId: string, newQuantity: number) {
    if (newQuantity < 1) return;
    this._cartService.updateCart(productId, newQuantity).subscribe({
      next: () => {
        const item = this.cartItems.find((i) => {
          const id = typeof i.product === 'string' ? i.product : i.product._id;
          return id === productId;
        });
        if (item) {
          item.quantity = newQuantity;
          this.calcTotal();
        }
        this.loadCart();
      },
      error: (err) => this.toast.error(err),
    });
  }

  deleteCart(productId: string) {
    this._cartService.removeFromCart(productId).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter((i) => {
          const id = typeof i.product === 'string' ? i.product : i.product._id;
          return id !== productId;
        });
        this.calcTotal();
        this.loadCart();
      },
      error: (err) => this.toast.error(err),
    });
  }

  getProductData(item: ICartItem): ICartProduct {
    if (typeof item.product === 'string') {
      const guestItem = item as any;
      return {
        _id: item.product,
        name: guestItem.name || 'Product',
        price: item.priceWhenAdded || 0,
        img: guestItem.img || 'assets/placeholder.png',
      };
    }
    return item.product;
  }

  getProductId(item: ICartItem): string {
    if (typeof item.product === 'string') {
      return item.product;
    }
    return item.product?._id || '';
  }

  calcTotal() {
    this.totalPrice = this.cartItems.reduce((total, item) => {
      const price = item.product?.price ?? item.priceWhenAdded;
      return total + price * item.quantity;
    }, 0);
  }
}
