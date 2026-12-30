import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Product } from '../product/product';
import { ProductService } from '../../../core/services/product/product-service';
import { ActivatedRoute } from '@angular/router';
import { IProduct } from '../../../core/models/product.model';
import { env } from '../../../../../environment/env';
import { CartService } from '../../../core/services/cart/cart-service';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toaster/toaster-service';

@Component({
  imports: [Product, FormsModule],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  private _productService = inject(ProductService);
  private _activatedRoute = inject(ActivatedRoute);
  private _cartService = inject(CartService);
  private toast = inject(ToastService);
  private _id!: string;
  private _cdr = inject(ChangeDetectorRef);
  myProduct!: IProduct;
  staticURL = env.staticURL;
  quantity: number = 1;

  ngOnInit(): void {
    const _id = this._activatedRoute.snapshot.paramMap.get('id');
    if (_id) {
      this._productService.getProductById(_id).subscribe({
        next: (res) => {
          this.myProduct = res.data;
          this._cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error(err);
        },
      });
    }
  }

  addToCart(quantity: number) {
    if (!this.myProduct) return;
    this._cartService.addToCart(this.myProduct, quantity).subscribe({
      next: () => {
        this.toast.success('Product added to cart');
        this._cdr.detectChanges();
      },
      error: (err: any) => this.toast.error(err),
    });
  }
}
