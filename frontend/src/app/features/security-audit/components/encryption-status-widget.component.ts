import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EncryptionStatus } from '../models/security-audit.model';

@Component({
  selector: 'app-encryption-status-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold text-gray-900">Encryption Status</h3>
        <span [class]="getStatusBadgeClass()">
          {{ status()?.status || 'Unknown' | uppercase }}
        </span>
      </div>

      <div *ngIf="status()" class="space-y-4">
        <!-- Encryption indicators -->
        <div class="grid grid-cols-2 gap-4">
          <div class="flex items-center gap-3">
            <div [class]="status()!.dataAtRestEncrypted ? 'bg-green-100' : 'bg-red-100'" class="p-2 rounded-lg">
              <svg class="w-5 h-5" [class]="status()!.dataAtRestEncrypted ? 'text-green-600' : 'text-red-600'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <div class="text-sm font-medium text-gray-900">Data at Rest</div>
              <div class="text-xs text-gray-500">{{ status()!.dataAtRestEncrypted ? 'Encrypted' : 'Not Encrypted' }}</div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <div [class]="status()!.dataInTransitEncrypted ? 'bg-green-100' : 'bg-red-100'" class="p-2 rounded-lg">
              <svg class="w-5 h-5" [class]="status()!.dataInTransitEncrypted ? 'text-green-600' : 'text-red-600'" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <div>
              <div class="text-sm font-medium text-gray-900">Data in Transit</div>
              <div class="text-xs text-gray-500">{{ status()!.dataInTransitEncrypted ? 'Encrypted' : 'Not Encrypted' }}</div>
            </div>
          </div>
        </div>

        <!-- Encryption details -->
        <div class="border-t border-gray-200 pt-4 space-y-3">
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Algorithm</span>
            <span class="text-sm font-medium text-gray-900">{{ status()!.encryptionAlgorithm }}</span>
          </div>

          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Key Rotation</span>
            <span class="text-sm font-medium" [class]="status()!.keyRotationEnabled ? 'text-green-600' : 'text-gray-900'">
              {{ status()!.keyRotationEnabled ? 'Enabled' : 'Disabled' }}
            </span>
          </div>

          <div *ngIf="status()!.lastKeyRotation" class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Last Rotation</span>
            <span class="text-sm font-medium text-gray-900">{{ status()!.lastKeyRotation | date:'short' }}</span>
          </div>

          <div *ngIf="status()!.nextKeyRotation" class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Next Rotation</span>
            <span class="text-sm font-medium text-gray-900">{{ status()!.nextKeyRotation | date:'short' }}</span>
          </div>

          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Encrypted Volume</span>
            <span class="text-sm font-medium text-gray-900">{{ formatBytes(status()!.encryptedDataVolume) }}</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="border-t border-gray-200 pt-4">
          <button
            (click)="onRotateKeys()"
            [disabled]="!status()!.keyRotationEnabled"
            class="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Rotate Encryption Keys
          </button>
        </div>
      </div>

      <div *ngIf="!status()" class="text-center py-8">
        <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <p class="text-gray-500">No encryption status available</p>
      </div>
    </div>
  `,
  styles: []
})
export class EncryptionStatusWidgetComponent {
  status = input.required<EncryptionStatus | null>();
  rotateKeys = output<void>();

  getStatusBadgeClass(): string {
    const baseClasses = 'px-3 py-1 text-xs font-medium rounded-full';
    const statusClasses: Record<string, string> = {
      'healthy': 'bg-green-100 text-green-800',
      'warning': 'bg-yellow-100 text-yellow-800',
      'critical': 'bg-red-100 text-red-800'
    };
    const statusValue = this.status()?.status || 'unknown';
    return `${baseClasses} ${statusClasses[statusValue] || 'bg-gray-100 text-gray-800'}`;
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  onRotateKeys() {
    this.rotateKeys.emit();
  }
}