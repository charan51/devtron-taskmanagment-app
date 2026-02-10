import { Component, inject, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserProfile, UpdateProfileRequest } from '../models/account-settings.model';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm p-6">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-gray-900">Profile Information</h2>
        @if (profile()) {
          <span class="text-sm text-gray-500">Last updated: {{ profile()!.email }}</span>
        }
      </div>

      <!-- Avatar Section -->
      <div class="mb-6 flex items-center space-x-6">
        <div class="relative">
          @if (avatarPreview()) {
            <img [src]="avatarPreview()" alt="Profile" class="w-24 h-24 rounded-full object-cover border-2 border-gray-200">
          } @else {
            <div class="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
              {{ getInitials() }}
            </div>
          }
          @if (uploadingAvatar()) {
            <div class="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
          }
        </div>
        <div class="flex-1">
          <input
            #fileInput
            type="file"
            accept="image/*"
            class="hidden"
            (change)="onFileSelected($event)"
          >
          <div class="flex space-x-3">
            <button
              type="button"
              (click)="fileInput.click()"
              [disabled]="uploadingAvatar()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Change Photo
            </button>
            @if (profile()?.avatar) {
              <button
                type="button"
                (click)="removeAvatar()"
                [disabled]="uploadingAvatar()"
                class="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Remove
              </button>
            }
          </div>
          <p class="mt-2 text-sm text-gray-500">JPG, PNG or GIF. Max size 5MB.</p>
        </div>
      </div>

      <!-- Profile Form -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
            <input
              type="text"
              formControlName="firstName"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="form.get('firstName')?.invalid && form.get('firstName')?.touched"
            >
            @if (form.get('firstName')?.invalid && form.get('firstName')?.touched) {
              <p class="mt-1 text-sm text-red-600">First name is required</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
            <input
              type="text"
              formControlName="lastName"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="form.get('lastName')?.invalid && form.get('lastName')?.touched"
            >
            @if (form.get('lastName')?.invalid && form.get('lastName')?.touched) {
              <p class="mt-1 text-sm text-red-600">Last name is required</p>
            }
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
          <input
            type="tel"
            formControlName="phoneNumber"
            placeholder="+1 (555) 123-4567"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
            <input
              type="text"
              formControlName="jobTitle"
              placeholder="e.g., Senior Developer"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <input
              type="text"
              formControlName="department"
              placeholder="e.g., Engineering"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <input
            type="text"
            formControlName="location"
            placeholder="e.g., San Francisco, CA"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Bio</label>
          <textarea
            formControlName="bio"
            rows="4"
            placeholder="Tell us about yourself..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          ></textarea>
          <p class="mt-1 text-sm text-gray-500">{{ form.get('bio')?.value?.length || 0 }} / 500 characters</p>
        </div>

        @if (error()) {
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-sm text-red-600">{{ error() }}</p>
          </div>
        }

        @if (success()) {
          <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="text-sm text-green-600">Profile updated successfully!</p>
          </div>
        }

        <div class="flex justify-end space-x-3">
          <button
            type="button"
            (click)="onCancel()"
            class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="form.invalid || saving()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            @if (saving()) {
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving...</span>
            } @else {
              <span>Save Changes</span>
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class ProfileFormComponent {
  private fb = inject(FormBuilder);

  profile = input<UserProfile | null>(null);
  saving = input<boolean>(false);
  uploadingAvatar = signal(false);
  avatarPreview = signal<string | null>(null);
  error = signal<string | null>(null);
  success = signal(false);

  save = output<UpdateProfileRequest>();
  cancel = output<void>();
  avatarUpload = output<File>();
  avatarRemove = output<void>();

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phoneNumber: [''],
    jobTitle: [''],
    department: [''],
    location: [''],
    bio: ['', Validators.maxLength(500)]
  });

  ngOnInit() {
    if (this.profile()) {
      this.form.patchValue(this.profile()!);
      if (this.profile()!.avatar) {
        this.avatarPreview.set(this.profile()!.avatar);
      }
    }
  }

  getInitials(): string {
    const profile = this.profile();
    if (!profile) return '?';
    return `${profile.firstName[0]}${profile.lastName[0]}`.toUpperCase();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.error.set('File size must be less than 5MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.error.set('Please select an image file');
        return;
      }

      // Preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      this.error.set(null);
      this.avatarUpload.emit(file);
    }
  }

  removeAvatar() {
    this.avatarPreview.set(null);
    this.avatarRemove.emit();
  }

  onSubmit() {
    if (this.form.valid) {
      this.error.set(null);
      this.success.set(false);
      this.save.emit(this.form.value as UpdateProfileRequest);
      
      // Show success message temporarily
      setTimeout(() => {
        this.success.set(true);
        setTimeout(() => this.success.set(false), 3000);
      }, 500);
    }
  }

  onCancel() {
    this.form.reset();
    if (this.profile()) {
      this.form.patchValue(this.profile()!);
    }
    this.error.set(null);
    this.success.set(false);
    this.cancel.emit();
  }
}