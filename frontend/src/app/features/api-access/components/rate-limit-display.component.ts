import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RateLimit } from '../models/api-access.model';

@Component({
  selector: 'app-rate-limit-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-xl font-semibold text-gray-900 mb-4">Rate Limit Status</h3>
      
      @if (rateLimit()) {
        <div class="space-y-4">
          <!-- Per Minute -->
          <div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-sm font-medium text-gray-700">Requests per Minute</span>
              <span class="text-sm text-gray-600">
                {{ rateLimit()!.currentUsage.minute }} / {{ rateLimit()!.requestsPerMinute }}
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="h-2 rounded-full transition-all duration-300"
                [class]="getProgressBarClass(minutePercentage())"
                [style.width.%]="minutePercentage()"
              ></div>
            </div>
          </div>

          <!-- Per Hour -->
          <div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-sm font-medium text-gray-700">Requests per Hour</span>
              <span class="text-sm text-gray-600">
                {{ rateLimit()!.currentUsage.hour }} / {{ rateLimit()!.requestsPerHour }}
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="h-2 rounded-full transition-all duration-300"
                [class]="getProgressBarClass(hourPercentage())"
                [style.width.%]="hourPercentage()"
              ></div>
            </div>
          </div>

          <!-- Per Day -->
          <div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-sm font-medium text-gray-700">Requests per Day</span>
              <span class="text-sm text-gray-600">
                {{ rateLimit()!.currentUsage.day }} / {{ rateLimit()!.requestsPerDay }}
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="h-2 rounded-full transition-all duration-300"
                [class]="getProgressBarClass(dayPercentage())"
                [style.width.%]="dayPercentage()"
              ></div>
            </div>
          </div>

          @if (isNearLimit()) {
            <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div class="flex">
                <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-yellow-800">Approaching Rate Limit</h3>
                  <p class="mt-1 text-sm text-yellow-700">
                    You're approaching your rate limit. Consider upgrading your plan or optimizing your API usage.
                  </p>
                </div>
              </div>
            </div>
          }

          @if (isOverLimit()) {
            <div class="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <div class="flex">
                <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-red-800">Rate Limit Exceeded</h3>
                  <p class="mt-1 text-sm text-red-700">
                    You've exceeded your rate limit. Further requests will be throttled until the limit resets.
                  </p>
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <p class="text-gray-500 text-center py-4">No rate limit data available</p>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class RateLimitDisplayComponent {
  rateLimit = input<RateLimit | null>(null);
  
  minutePercentage = computed(() => {
    const limit = this.rateLimit();
    if (!limit) return 0;
    return (limit.currentUsage.minute / limit.requestsPerMinute) * 100;
  });
  
  hourPercentage = computed(() => {
    const limit = this.rateLimit();
    if (!limit) return 0;
    return (limit.currentUsage.hour / limit.requestsPerHour) * 100;
  });
  
  dayPercentage = computed(() => {
    const limit = this.rateLimit();
    if (!limit) return 0;
    return (limit.currentUsage.day / limit.requestsPerDay) * 100;
  });
  
  isNearLimit = computed(() => {
    return this.minutePercentage() >= 80 || this.hourPercentage() >= 80 || this.dayPercentage() >= 80;
  });
  
  isOverLimit = computed(() => {
    return this.minutePercentage() >= 100 || this.hourPercentage() >= 100 || this.dayPercentage() >= 100;
  });
  
  getProgressBarClass(percentage: number): string {
    if (percentage >= 100) return 'bg-red-600';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  }
}