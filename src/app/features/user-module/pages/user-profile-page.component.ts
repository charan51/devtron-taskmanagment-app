import { Component, inject, signal, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UserModuleService } from '../user-module.service';
import { UserModule, UpdateUserProfileDto } from '../models/user-module.model';
import { ProfileFormComponent } from '../components/profile-form.component';
import { AccountDeletionDialogComponent } from '../components/account-deletion-dialog.component';

@Component({
  selector: 'app-user-profile-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ProfileFormComponent, AccountDeletionDialogComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">User Profile</h1>
              <p class="mt-1 text-sm text-gray-500">Manage your personal information and profile settings</p>
            </div>
            <div class="flex items-center space-x-4">
              <button
                (click)="navigateToSettings()"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg class="inline-block w-4 h-4 mr-2 -mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="container mx-auto px-4 py-8">
        @if (loading()) {
          <div class="flex items-center justify-center py-12">
            <div class="text-center">
              <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p class="mt-4 text-gray-600">Loading profile...</p>
            </div>
          </div>
        } @else if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-start">
              <svg class="w-6 h-6 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-800">Error loading profile</h3>
                <p class="mt-1 text-sm text-red-700">{{ error() }}</p>
                <button
                  (click)="loadProfile()"
                  class="mt-3 text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        } @else if (user()) {
          <div class="max-w-4xl mx-auto">
            <!-- Profile Card -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
              <div class="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
                <div>
                  <h2 class="text-xl font-semibold text-gray-900">Profile Information</h2>
                  <p class="text-sm text-gray-500 mt-1">Update your personal details and profile picture</p>
                </div>
                @if (successMessage()) {
                  <div class="flex items-center text-green-600 bg-green-50 px-4 py-2 rounded-lg">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span class="text-sm font-medium">{{ successMessage() }}</span>
                  </div>
                }
              </div>

              <app-profile-form
                [user]="user()"
                [saving]="saving"
                (save)="updateProfile($event)"
                (cancel)="cancelEdit()"
                (avatarUpload)="uploadAvatar($event)"
              />
            </div>

            <!-- Account Management -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <h2 class="text-xl font-semibold text-gray-900 mb-6">Account Management</h2>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <p class="font-medium text-gray-900">Account Status</p>
                    <p class="text-sm text-gray-500">Your account is active</p>
                  </div>
                  <span class="px-3 py-1 text-sm font-medium text-green-700 bg-green-100 rounded-full">
                    Active
                  </span>
                </div>

                <div class="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <p class="font-medium text-gray-900">Member Since</p>
                    <p class="text-sm text-gray-500">{{ formatDate(user()!.createdAt) }}</p>
                  </div>
                </div>

                <div class="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <p class="font-medium text-gray-900">Last Updated</p>
                    <p class="text-sm text-gray-500">{{ formatDate(user()!.updatedAt) }}</p>
                  </div>
                </div>

                <div class="pt-4">
                  <button
                    (click)="openDeleteDialog()"
                    class="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <svg class="inline-block w-4 h-4 mr-2 -mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Account
                  </button>
                  <p class="mt-2 text-sm text-gray-500">
                    Permanently delete your account and all associated data
                  </p>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Account Deletion Dialog -->
    <app-account-deletion-dialog
      #deletionDialog
      (confirm)="deleteAccount($event)"
      (cancel)="closeDeleteDialog()"
    />
  `,
  styles: [``]
})
export class UserProfilePageComponent implements OnInit {
  private service = inject(UserModuleService);
  private router = inject(Router);

  @ViewChild('deletionDialog') deletionDialog!: AccountDeletionDialogComponent;

  user = signal<UserModule | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  async ngOnInit() {
    await this.loadProfile();
  }

  async loadProfile() {
    this.loading.set(true);
    this.error.set(null);
    try {
      // In a real app, you'd get the current user's ID from auth service
      // For now, we'll try to get the first user or current user profile
      const profile = await this.service.getCurrentUserProfile();
      this.user.set(profile);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load profile');
    } finally {
      this.loading.set(false);
    }
  }

  async updateProfile(data: UpdateUserProfileDto) {
    if (!this.user()) return;

    this.saving.set(true);
    this.error.set(null);
    this.successMessage.set(null);

    try {
      const updated = await this.service.updateProfile(this.user()!.id, data);
      this.user.set(updated);
      this.successMessage.set('Profile updated successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update profile');
    } finally {
      this.saving.set(false);
    }
  }

  async uploadAvatar(file: File) {
    if (!this.user()) return;

    try {
      const result = await this.service.uploadAvatar(this.user()!.id, file);
      const updatedUser = { ...this.user()!, avatarUrl: result.avatarUrl };
      this.user.set(updatedUser);
      this.successMessage.set('Avatar updated successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to upload avatar');
    }
  }

  cancelEdit() {
    this.loadProfile();
  }

  navigateToSettings() {
    this.router.navigate(['/user-module/settings']);
  }

  openDeleteDialog() {
    this.deletionDialog.open();
  }

  closeDeleteDialog() {
    // Dialog closed
  }

  async deleteAccount(request: any) {
    if (!this.user()) return;

    this.deletionDialog.setDeleting(true);
    try {
      await this.service.requestAccountDeletion(this.user()!.id, request);
      // In a real app, you'd log out the user and redirect to a goodbye page
      alert('Account deletion request submitted successfully');
      this.deletionDialog.setDeleting(false);
      this.deletionDialog.close();
    } catch (err: any) {
      this.deletionDialog.setDeleting(false);
      alert(err.message || 'Failed to delete account');
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}