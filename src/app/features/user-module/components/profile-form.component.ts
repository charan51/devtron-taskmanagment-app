import { Component, Input, Output, EventEmitter, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserModule, UpdateUserProfileDto } from '../models/user-module.model';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-6">
      <!-- Avatar Upload -->
      <div class="flex items-center space-x-6">
        <div class="relative">
          <img
            [src]="avatarPreview() || '/assets/default-avatar.png'"
            alt="Profile avatar"
            class="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
          />
          <label
            for="avatar-upload"
            class="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            (change)="onAvatarChange($event)"
            class="hidden"
          />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Profile Photo</h3>
          <p class="text-sm text-gray-500">JPG, PNG or GIF. Max size 5MB.</p>
        </div>
      </div>

      <!-- Name Fields -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">
            First Name <span class="text-red-500">*</span>
          </label>
          <input
            id="firstName"
            type="text"
            formControlName="firstName"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            [class.border-red-500]="profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched"
          />
          @if (profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched) {
            <p class="mt-1 text-sm text-red-600">First name is required</p>
          }
        </div>

        <div>
          <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">
            Last Name <span class="text-red-500">*</span>
          </label>
          <input
            id="lastName"
            type="text"
            formControlName="lastName"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            [class.border-red-500]="profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched"
          />
          @if (profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched) {
            <p class="mt-1 text-sm text-red-600">Last name is required</p>
          }
        </div>
      </div>

      <!-- Contact Information -->
      <div>
        <label for="phoneNumber" class="block text-sm font-medium text-gray-700 mb-2">
          Phone Number
        </label>
        <input
          id="phoneNumber"
          type="tel"
          formControlName="phoneNumber"
          placeholder="+1 (555) 000-0000"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <!-- Professional Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label for="jobTitle" class="block text-sm font-medium text-gray-700 mb-2">
            Job Title
          </label>
          <input
            id="jobTitle"
            type="text"
            formControlName="jobTitle"
            placeholder="e.g., Senior Developer"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label for="department" class="block text-sm font-medium text-gray-700 mb-2">
            Department
          </label>
          <input
            id="department"
            type="text"
            formControlName="department"
            placeholder="e.g., Engineering"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <!-- Location -->
      <div>
        <label for="location" class="block text-sm font-medium text-gray-700 mb-2">
          Location
        </label>
        <input
          id="location"
          type="text"
          formControlName="location"
          placeholder="e.g., San Francisco, CA"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <!-- Bio -->
      <div>
        <label for="bio" class="block text-sm font-medium text-gray-700 mb-2">
          Bio
        </label>
        <textarea
          id="bio"
          formControlName="bio"
          rows="4"
          placeholder="Tell us about yourself..."
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        ></textarea>
        <p class="mt-1 text-sm text-gray-500">{{ bioLength() }} / 500 characters</p>
      </div>

      <!-- Form Actions -->
      <div class="flex justify-end space-x-4 pt-4 border-t">
        <button
          type="button"
          (click)="onCancel()"
          class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          [disabled]="profileForm.invalid || saving()"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          @if (saving()) {
            <span class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </span>
          } @else {
            Save Changes
          }
        </button>
      </div>
    </form>
  `,
  styles: [``]
})
export class ProfileFormComponent {
  @Input() user: UserModule | null = null;
  @Input() saving = signal(false);
  @Output() save = new EventEmitter<UpdateUserProfileDto>();
  @Output() cancel = new EventEmitter<void>();
  @Output() avatarUpload = new EventEmitter<File>();

  profileForm: FormGroup;
  avatarPreview = signal<string | null>(null);
  bioLength = signal(0);

  constructor(private fb: FormBuilder) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      phoneNumber: [''],
      jobTitle: [''],
      department: [''],
      location: [''],
      bio: ['', [Validators.maxLength(500)]]
    });

    effect(() => {
      if (this.user) {
        this.profileForm.patchValue({
          firstName: this.user.firstName,
          lastName: this.user.lastName,
          phoneNumber: this.user.phoneNumber || '',
          jobTitle: this.user.jobTitle || '',
          department: this.user.department || '',
          location: this.user.location || '',
          bio: this.user.bio || ''
        });
        this.avatarPreview.set(this.user.avatarUrl || null);
      }
    });

    this.profileForm.get('bio')?.valueChanges.subscribe(value => {
      this.bioLength.set(value?.length || 0);
    });
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      // Preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      this.avatarUpload.emit(file);
    }
  }

  onSubmit() {
    if (this.profileForm.valid) {
      const formValue = this.profileForm.value;
      const updateData: UpdateUserProfileDto = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        phoneNumber: formValue.phoneNumber || undefined,
        jobTitle: formValue.jobTitle || undefined,
        department: formValue.department || undefined,
        location: formValue.location || undefined,
        bio: formValue.bio || undefined
      };
      this.save.emit(updateData);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}