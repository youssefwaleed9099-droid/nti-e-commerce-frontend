import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CateogryService } from '../../core/services/category/cateogry-service';
import { ICategory } from '../../core/models/category.model';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-category',
  styleUrl: './category.css',
  templateUrl: './category.html',
})
export class Category implements OnInit {
  private _categoryService = inject(CateogryService);
  private _cdr = inject(ChangeDetectorRef);
  editCategoryById: string | null = null;
  private toast = inject(ToastService)
  categroy: ICategory[] = [];
  categoryForm: FormGroup = new FormGroup({
    name: new FormControl(''),
    slug: new FormControl(''),
    isActive: new FormControl(true),
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
    this._categoryService.getAllCategories().subscribe({
      next: (res) => {
        this.categroy = res.data;
        this._cdr.detectChanges();
      },
      error: (err) => this.toast.error(err),
    });
  }

  onSubmit() {
    if (this.categoryForm.invalid) return;
    if (this.editCategoryById) {
      this._categoryService
        .updateCategory(this.editCategoryById, this.categoryForm.value)
        .subscribe({
          next: () => {
            this.toast.success('Category Updated');
            this.loadCategories();
            this._cdr.detectChanges();
          },
          error: (err) => this.toast.error(err),
        });
    } else {
      this._categoryService.addCategory(this.categoryForm.value).subscribe({
        next: () => {
          this.toast.success('Category added');
          this.loadCategories();
          this._cdr.detectChanges();
        },
      });
    }
  }

  updateCategory(category: ICategory) {
    this.editCategoryById = category._id;
    this.categoryForm.patchValue({
      name: category.name,
      slug: category.slug,
      isActive: category.isActive,
      isDeleted: category.isDeleted,
    });
  }

  cancelEdit() {
    this.loadCategories();
    this.categoryForm.reset();
  }

  deleteCategory(id: string) {
    this._categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.toast.error('Category deleted');
        this.loadCategories();
        this._cdr.detectChanges();
      },
    });
  }
}
