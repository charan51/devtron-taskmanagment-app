import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SecuritySettings } from '../models/security-audit.model';

@Component({
  selector: 'app-security-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-gray-900">Security Settings</h2>
          <button
            *ngIf="!isEditing()"
            (click)="startEdit()"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Edit Settings
          </button>
          <div *ngIf="isEditing()" class="flex gap-2">
            <button
              (click)="cancelEdit()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              (click)="saveChanges()"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>

      <div class="p-6 space-y-6">
        <!-- Password Policy -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">Password Policy</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Minimum Length</label>
              <input
                type="number"
                [(ngModel)]="editableSettings().passwordPolicy.minLength"
                [disabled]="!isEditing()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Expiration (days)</label>
              <input
                type="number"
                [(ngModel)]="editableSettings().passwordPolicy.expirationDays"
                [disabled]="!isEditing()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div class="mt-4 space-y-3">
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().passwordPolicy.requireUppercase"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Require uppercase letters</span>
            </label>
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().passwordPolicy.requireLowercase"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Require lowercase letters</span>
            </label>
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().passwordPolicy.requireNumbers"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Require numbers</span>
            </label>
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().passwordPolicy.requireSpecialChars"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Require special characters</span>
            </label>
          </div>
        </div>

        <div class="border-t border-gray-200 pt-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Session & Access</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Session Timeout (minutes)</label>
              <input
                type="number"
                [(ngModel)]="editableSettings().sessionTimeout"
                [disabled]="!isEditing()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Audit Log Retention (days)</label>
              <input
                type="number"
                [(ngModel)]="editableSettings().auditLogRetention"
                [disabled]="!isEditing()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div class="mt-4 space-y-3">
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().mfaEnabled"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Enable Multi-Factor Authentication (MFA)</span>
            </label>
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="editableSettings().encryptionEnabled"
                [disabled]="!isEditing()"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
              />
              <span class="ml-2 text-sm text-gray-700">Enable Data Encryption</span>
            </label>
          </div>
        </div>

        <div class="border-t border-gray-200 pt-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">IP Whitelist</h3>
          <div class="space-y-2">
            <div *ngFor="let ip of editableSettings().ipWhitelist; let i = index" class="flex items-center gap-2">
              <input
                type="text"
                [(ngModel)]="editableSettings().ipWhitelist[i]"
                [disabled]="!isEditing()"
                placeholder="192.168.1.1"
                class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              />
              <button
                *ngIf="isEditing()"
                (click)="removeIp(i)"
                class="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            <button
              *ngIf="isEditing()"
              (click)="addIp()"
              class="w-full px-4 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
            >
              + Add IP Address
            </button>
          </div>
        </div>

        <div *ngIf="settings()" class="border-t border-gray-200 pt-6 text-sm text-gray-500">
          Last updated: {{ settings()!.lastUpdated | date:'medium' }}
          <span *ngIf="settings()!.updatedBy"> by {{ settings()!.updatedBy }}</span>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SecuritySettingsPanelComponent {
  settings = input.required<SecuritySettings | null>();
  save = output<Partial<SecuritySettings>>();

  isEditing = signal(false);
  editableSettings = signal<SecuritySettings>(this.getDefaultSettings());

  ngOnInit() {
    if (this.settings()) {
      this.editableSettings.set({ ...this.settings()! });
    }
  }

  startEdit() {
    if (this.settings()) {
      this.editableSettings.set({ ...this.settings()! });
    }
    this.isEditing.set(true);
  }

  cancelEdit() {
    if (this.settings()) {
      this.editableSettings.set({ ...this.settings()! });
    }
    this.isEditing.set(false);
  }

  saveChanges() {
    this.save.emit(this.editableSettings());
    this.isEditing.set(false);
  }

  addIp() {
    const current = this.editableSettings();
    this.editableSettings.set({
      ...current,
      ipWhitelist: [...current.ipWhitelist, '']
    });
  }

  removeIp(index: number) {
    const current = this.editableSettings();
    this.editableSettings.set({
      ...current,
      ipWhitelist: current.ipWhitelist.filter((_, i) => i !== index)
    });
  }

  private getDefaultSettings(): SecuritySettings {
    return {
      id: '',
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true,
        expirationDays: 90,
        preventReuse: 5
      },
      sessionTimeout: 30,
      mfaEnabled: false,
      ipWhitelist: [],
      encryptionEnabled: true,
      auditLogRetention: 365,
      lastUpdated: new Date()
    };
  }
}