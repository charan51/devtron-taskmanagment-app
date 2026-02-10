import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OptimizationRecommendation } from '../models/performance-monitoring.model';

@Component({
  selector: 'app-optimization-recommendations',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-gray-800">Optimization Recommendations</h2>
        <div class="flex gap-2">
          <select
            [(ngModel)]="selectedPriority"
            (change)="onFilterChange()"
            class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            [(ngModel)]="selectedStatus"
            (change)="onFilterChange()"
            class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (filteredRecommendations().length === 0) {
        <div class="text-center py-12 text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-lg font-medium">No recommendations found</p>
          <p class="text-sm mt-2">Your system is running optimally</p>
        </div>
      } @else {
        <div class="space-y-4">
          @for (rec of filteredRecommendations(); track rec.id) {
            <div class="border rounded-lg p-5 hover:shadow-md transition-shadow"
                 [class.border-l-4]="true"
                 [class.border-l-red-500]="rec.priority === 'critical'"
                 [class.border-l-orange-500]="rec.priority === 'high'"
                 [class.border-l-yellow-500]="rec.priority === 'medium'"
                 [class.border-l-blue-500]="rec.priority === 'low'">
              <div class="flex items-start justify-between mb-3">
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-2">
                    <h3 class="text-lg font-semibold text-gray-800">{{ rec.title }}</h3>
                    <span class="px-2 py-1 text-xs font-medium rounded-full"
                          [class.bg-red-100]="rec.priority === 'critical'"
                          [class.text-red-800]="rec.priority === 'critical'"
                          [class.bg-orange-100]="rec.priority === 'high'"
                          [class.text-orange-800]="rec.priority === 'high'"
                          [class.bg-yellow-100]="rec.priority === 'medium'"
                          [class.text-yellow-800]="rec.priority === 'medium'"
                          [class.bg-blue-100]="rec.priority === 'low'"
                          [class.text-blue-800]="rec.priority === 'low'">
                      {{ rec.priority | uppercase }}
                    </span>
                    <span class="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                      {{ rec.category }}
                    </span>
                  </div>
                  <p class="text-gray-600 text-sm mb-3">{{ rec.description }}</p>
                  <div class="flex items-center gap-6 text-sm text-gray-600">
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      <span>Impact: {{ rec.estimatedImpact }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Effort: {{ rec.implementationEffort }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{{ rec.createdAt | date:'short' }}</span>
                    </div>
                  </div>
                </div>
                <div class="ml-4">
                  <select
                    [value]="rec.status"
                    (change)="onStatusChange(rec.id, $event)"
                    class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    [class.bg-yellow-50]="rec.status === 'pending'"
                    [class.bg-blue-50]="rec.status === 'in_progress'"
                    [class.bg-green-50]="rec.status === 'completed'"
                    [class.bg-gray-50]="rec.status === 'dismissed'">
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class OptimizationRecommendationsComponent {
  @Input() set recommendationsData(value: OptimizationRecommendation[]) {
    this.recommendations.set(value || []);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }
  @Output() statusChanged = new EventEmitter<{ id: string; status: string }>();

  recommendations = signal<OptimizationRecommendation[]>([]);
  loading = signal(false);
  selectedPriority = '';
  selectedStatus = '';

  filteredRecommendations = signal<OptimizationRecommendation[]>([]);

  ngOnInit() {
    this.updateFilteredRecommendations();
  }

  ngOnChanges() {
    this.updateFilteredRecommendations();
  }

  onFilterChange() {
    this.updateFilteredRecommendations();
  }

  private updateFilteredRecommendations() {
    let filtered = this.recommendations();

    if (this.selectedPriority) {
      filtered = filtered.filter(r => r.priority === this.selectedPriority);
    }

    if (this.selectedStatus) {
      filtered = filtered.filter(r => r.status === this.selectedStatus);
    }

    this.filteredRecommendations.set(filtered);
  }

  onStatusChange(id: string, event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.statusChanged.emit({ id, status });
  }
}