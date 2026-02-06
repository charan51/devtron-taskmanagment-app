import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HelpArticle } from '../models/help.model';

@Component({
  selector: 'app-help-article-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (article()) {
      <div class="bg-white rounded-lg shadow-sm">
        <!-- Header -->
        <div class="border-b border-gray-200 px-6 py-4">
          <div class="flex items-center justify-between">
            <button
              (click)="back.emit()"
              class="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
            >
              <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
              Back to articles
            </button>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              {{ article()!.category }}
            </span>
          </div>
        </div>

        <!-- Content -->
        <div class="px-6 py-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-4">
            {{ article()!.title }}
          </h1>

          <div class="flex items-center space-x-4 text-sm text-gray-500 mb-8">
            <span class="inline-flex items-center">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {{ article()!.views }} views
            </span>
            <span>•</span>
            <span>Updated {{ formatDate(article()!.updatedAt) }}</span>
          </div>

          @if (article()!.tags && article()!.tags.length > 0) {
            <div class="flex flex-wrap gap-2 mb-6">
              @for (tag of article()!.tags; track tag) {
                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                  {{ tag }}
                </span>
              }
            </div>
          }

          <div class="prose max-w-none text-gray-700 leading-relaxed">
            {{ article()!.content }}
          </div>
        </div>

        <!-- Feedback Section -->
        <div class="border-t border-gray-200 px-6 py-6">
          <div class="text-center">
            <p class="text-sm font-medium text-gray-900 mb-4">Was this article helpful?</p>
            <div class="flex items-center justify-center space-x-4">
              <button
                (click)="submitFeedback(true)"
                [disabled]="feedbackSubmitted()"
                [class.opacity-50]="feedbackSubmitted()"
                class="inline-flex items-center px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:cursor-not-allowed"
              >
                <svg class="w-5 h-5 mr-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                </svg>
                Yes ({{ article()!.helpful }})
              </button>
              <button
                (click)="submitFeedback(false)"
                [disabled]="feedbackSubmitted()"
                [class.opacity-50]="feedbackSubmitted()"
                class="inline-flex items-center px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:cursor-not-allowed"
              >
                <svg class="w-5 h-5 mr-2 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 9.5a1.5 1.5 0 11-3 0v-6a1.5 1.5 0 013 0v6zM14 9.667v-5.43a2 2 0 00-1.105-1.79l-.05-.025A4 4 0 0011.055 2H5.64a2 2 0 00-1.962 1.608l-1.2 6A2 2 0 004.44 12H8v4a2 2 0 002 2 1 1 0 001-1v-.667a4 4 0 01.8-2.4l1.4-1.866a4 4 0 00.8-2.4z" />
                </svg>
                No ({{ article()!.notHelpful }})
              </button>
            </div>
            @if (feedbackSubmitted()) {
              <p class="mt-3 text-sm text-green-600">Thank you for your feedback!</p>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class HelpArticleViewerComponent {
  article = input.required<HelpArticle | null>();
  back = output<void>();
  feedback = output<{ articleId: string; helpful: boolean }>();
  
  feedbackSubmitted = signal(false);

  submitFeedback(helpful: boolean) {
    if (this.article() && !this.feedbackSubmitted()) {
      this.feedback.emit({ articleId: this.article()!.id, helpful });
      this.feedbackSubmitted.set(true);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  }
}