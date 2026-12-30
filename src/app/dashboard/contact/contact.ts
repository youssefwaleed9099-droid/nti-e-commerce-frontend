import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ContactService } from '../../core/services/contact/contact-service';
import { IContact } from '../../core/models/contact.model';
import _default from '@angular/common/locales/aa-DJ';
import { DatePipe } from '@angular/common';
import { ToastService } from '../../core/services/toaster/toaster-service';

@Component({
  imports: [DatePipe],
  selector: 'app-contact',
  styleUrl: './contact.css',
  templateUrl: './contact.html',
})
export class Contact implements OnInit {
  private _contactService = inject(ContactService);
  private _cdr = inject(ChangeDetectorRef);
  contacts: IContact[] = [];
  private toast = inject(ToastService);
  editContactById: string | null = null;

  ngOnInit(): void {
    this.loadMessags();
  }

  loadMessags() {
    this._contactService.getAllContact().subscribe({
      next: (res) => {
        this.contacts = res.data;
        this._cdr.detectChanges();
      },
      error: (err) => this.toast.error(err),
    });
  }

  updateStatus(id: string, event: any) {
    const newStatus = event.target.value;
    this._contactService.updateContact(id, { status: newStatus }).subscribe({
      next: () => {
        this.toast.success('Status updated');
        this.loadMessags();
        this._cdr.detectChanges();
      },
    });
  }

  toggleSeen(id: string, isSeen: boolean) {
    this._contactService.updateContact(id, { isSeen: isSeen }).subscribe({
      next: () => {
        this.toast.success('Seen status updated');
        this.loadMessags();
        this._cdr.detectChanges();
      },
      error: (err) => this.toast.error(err),
    });
  }

  deleteMessage(id: string) {
    this._contactService.deleteContact(id).subscribe({
      next: () => {
        this.toast.success('Message Deleted');
        this.loadMessags();
        this._cdr.detectChanges();
      },
    });
  }
}
