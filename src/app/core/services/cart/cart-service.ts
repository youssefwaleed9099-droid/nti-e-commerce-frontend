import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../../environment/env';
import { AuthService } from '../auth/auth-service';
import { IResponse } from '../../models/response.model';
import { ICart, ICartItem, IGuestCartItem } from '../../models/cart.model';
import { map, Observable, of, tap } from 'rxjs';
import { IProduct } from '../../models/product.model';

@Service()
export class CartService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'cart';
  private _authService = inject(AuthService);

  getCart() {
    if (this._authService.checkIfLogedIn()) {
      return this._http
        .get<IResponse<ICart>>(this._apiURL)
        .pipe(map((res: IResponse<ICart>) => res.data.items));
    } else {
      const localCart = localStorage.getItem('guestCart');
      const parsedCart: ICartItem[] = localCart ? JSON.parse(localCart) : [];
      return of(parsedCart);
    }
  }

  addToCart(product: IProduct, quantity: number) {
    if (this._authService.checkIfLogedIn()) {
      return this._http.post(this._apiURL, { productId: product._id, quantity });
    } else {
      const localCartString = localStorage.getItem('guestCart');
      let localCart: IGuestCartItem[] = localCartString ? JSON.parse(localCartString) : [];

      const existingItem = localCart.find((item) => item.product === product._id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        localCart.push({
          product: product._id,
          quantity,
          priceWhenAdded: product.price,
          name: product.name,
          img: product.img,
        });
      }

      localStorage.setItem('guestCart', JSON.stringify(localCart));
      return of(localCart);
    }
  }

  mergeCart(): Observable<any> {
    const guestCartString = localStorage.getItem('guestCart');
    if (!guestCartString) return of(null);
    const guestCart = JSON.parse(guestCartString);
    if (guestCart.length === 0) return of(null);

    return this._http
      .post(`${this._apiURL}/merge`, { items: guestCart })
      .pipe(tap(() => localStorage.removeItem('guestCart')));
  }

  updateCart(productId: string, quantity: number) {
    if (this._authService.checkIfLogedIn()) {
      return this._http.put(this._apiURL, { productId, quantity });
    } else {
      const localCart = this.getGuestCart();
      const item = localCart.find((i) => i.product === productId);
      if (item) {
        item.quantity = quantity;
        this.saveGuestCart(localCart);
      }
      return of(localCart);
    }
  }

  removeFromCart(productId: string) {
    if (this._authService.checkIfLogedIn()) {
      return this._http.delete(`${this._apiURL}/${productId}`);
    } else {
      let localCart = this.getGuestCart();
      localCart = localCart.filter((i) => i.product !== productId);
      this.saveGuestCart(localCart);
      return of(localCart);
    }
  }

  private getGuestCart(): IGuestCartItem[] {
    const str = localStorage.getItem('guestCart');
    return str ? JSON.parse(str) : [];
  }

  private saveGuestCart(cart: IGuestCartItem[]) {
    localStorage.setItem('guestCart', JSON.stringify(cart));
  }
}
