import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact/contact-service';
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-contact',
  styleUrl: './contact.css',
  templateUrl: './contact.html',
})
export class Contact {
  contactForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required]),
    message: new FormControl('', [Validators.required]),
  });

  private _contactService = inject(ContactService);
  private toast = inject(ToastService);

  onSubmit() {
    if (this.contactForm.invalid) return;

    this._contactService.addContact(this.contactForm.value).subscribe({
      next: () => {
        this.toast.success('contact added');
        this.contactForm.reset();
      },
      error: (err) => this.toast.error(err),
    });
  }
}
