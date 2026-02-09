import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiManagementService } from '../api-management.service';
import { ApiDocumentation, ApiEndpoint } from '../models/api-management.model';

@Component({
  selector: 'app-api-documentation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md">
      @if (loading()) {
        <div class="p-8 text-center">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p class="mt-2 text-gray-600">Loading documentation...</p>
        </div>
      } @else if (error()) {
        <div class="p-6">
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {{ error() }}
          </div>
        </div>
      } @else if (documentation()) {
        <div class="p-6 border-b border-gray-200">
          <h2 class="text-2xl font-bold">{{ documentation()!.title }}</h2>
          <p class="text-sm text-gray-600 mt-1">Version {{ documentation()!.version }}</p>
          <p class="text-gray-700 mt-2">{{ documentation()!.description }}</p>
          <div class="mt-3 flex items-center gap-2">
            <span class="text-sm font-medium text-gray-700">Base URL:</span>
            <code class="bg-gray-100 px-3 py-1 rounded text-sm">{{ documentation()!.baseUrl }}</code>
          </div>
        </div>

        <div class="p-6">
          <div class="mb-4">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="filterEndpoints()"
              placeholder="Search endpoints..."
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div class="space-y-4">
            @for (endpoint of filteredEndpoints(); track endpoint.path + endpoint.method) {
              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  (click)="toggleEndpoint(endpoint.path + endpoint.method)"
                  class="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between"
                >
                  <div class="flex items-center gap-3">
                    <span [class]="getMethodClass(endpoint.method)">
                      {{ endpoint.method }}
                    </span>
                    <code class="text-sm font-mono">{{ endpoint.path }}</code>
                    @if (endpoint.authentication) {
                      <span class="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">🔒 Auth Required</span>
                    }
                  </div>
                  <svg
                    class="h-5 w-5 text-gray-500 transition-transform"
                    [class.rotate-180]="expandedEndpoints().has(endpoint.path + endpoint.method)"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                @if (expandedEndpoints().has(endpoint.path + endpoint.method)) {
                  <div class="p-4 bg-white">
                    <p class="text-gray-700 mb-4">{{ endpoint.description }}</p>

                    @if (endpoint.rateLimit) {
                      <div class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                        <span class="text-sm font-medium text-blue-900">Rate Limit:</span>
                        <span class="text-sm text-blue-700 ml-2">{{ endpoint.rateLimit }}</span>
                      </div>
                    }

                    @if (endpoint.parameters && endpoint.parameters.length > 0) {
                      <div class="mb-4">
                        <h4 class="font-semibold text-gray-900 mb-2">Parameters</h4>
                        <div class="overflow-x-auto">
                          <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                              <tr>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">In</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Required</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                              </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-200">
                              @for (param of endpoint.parameters; track param.name) {
                                <tr>
                                  <td class="px-3 py-2 text-sm font-mono text-gray-900">{{ param.name }}</td>
                                  <td class="px-3 py-2 text-sm text-gray-600">{{ param.type }}</td>
                                  <td class="px-3 py-2 text-sm">
                                    <span class="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">{{ param.in }}</span>
                                  </td>
                                  <td class="px-3 py-2 text-sm">
                                    @if (param.required) {
                                      <span class="text-red-600">✓</span>
                                    } @else {
                                      <span class="text-gray-400">-</span>
                                    }
                                  </td>
                                  <td class="px-3 py-2 text-sm text-gray-600">{{ param.description }}</td>
                                </tr>
                              }
                            </tbody>
                          </table>
                        </div>
                      </div>
                    }

                    @if (endpoint.requestBody) {
                      <div class="mb-4">
                        <h4 class="font-semibold text-gray-900 mb-2">Request Body</h4>
                        <pre class="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">{{ formatJson(endpoint.requestBody) }}</pre>
                      </div>
                    }

                    @if (endpoint.responses && endpoint.responses.length > 0) {
                      <div>
                        <h4 class="font-semibold text-gray-900 mb-2">Responses</h4>
                        <div class="space-y-3">
                          @for (response of endpoint.responses; track response.status) {
                            <div class="border border-gray-200 rounded">
                              <div class="px-3 py-2 bg-gray-50 flex items-center gap-2">
                                <span [class]="getStatusClass(response.status)">{{ response.status }}</span>
                                <span class="text-sm text-gray-700">{{ response.description }}</span>
                              </div>
                              @if (response.schema) {
                                <div class="p-3">
                                  <pre class="bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto text-xs">{{ formatJson(response.schema) }}</pre>
                                </div>
                              }
                            </div>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>

          @if (filteredEndpoints().length === 0) {
            <div class="text-center py-8 text-gray-500">
              No endpoints found matching "{{ searchQuery }}"
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ApiDocumentationComponent implements OnInit {
  private service = inject(ApiManagementService);
  
  documentation = signal<ApiDocumentation | null>(null);
  filteredEndpoints = signal<ApiEndpoint[]>([]);
  expandedEndpoints = signal<Set<string>>(new Set());
  loading = signal(false);
  error = signal<string | null>(null);
  searchQuery = '';

  async ngOnInit() {
    await this.loadDocumentation();
  }

  async loadDocumentation() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const doc = await this.service.getDocumentation();
      this.documentation.set(doc);
      this.filteredEndpoints.set(doc.endpoints);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load documentation');
    } finally {
      this.loading.set(false);
    }
  }

  filterEndpoints() {
    const doc = this.documentation();
    if (!doc) return;

    const query = this.searchQuery.toLowerCase();
    if (!query) {
      this.filteredEndpoints.set(doc.endpoints);
      return;
    }

    const filtered = doc.endpoints.filter(endpoint =>
      endpoint.path.toLowerCase().includes(query) ||
      endpoint.method.toLowerCase().includes(query) ||
      endpoint.description.toLowerCase().includes(query)
    );
    this.filteredEndpoints.set(filtered);
  }

  toggleEndpoint(key: string) {
    const expanded = new Set(this.expandedEndpoints());
    if (expanded.has(key)) {
      expanded.delete(key);
    } else {
      expanded.add(key);
    }
    this.expandedEndpoints.set(expanded);
  }

  getMethodClass(method: string): string {
    const base = 'px-3 py-1 text-xs font-bold rounded uppercase';
    switch (method) {
      case 'GET':
        return `${base} bg-blue-100 text-blue-800`;
      case 'POST':
        return `${base} bg-green-100 text-green-800`;
      case 'PUT':
        return `${base} bg-yellow-100 text-yellow-800`;
      case 'DELETE':
        return `${base} bg-red-100 text-red-800`;
      case 'PATCH':
        return `${base} bg-purple-100 text-purple-800`;
      default:
        return `${base} bg-gray-100 text-gray-800`;
    }
  }

  getStatusClass(status: number): string {
    const base = 'px-2 py-1 text-xs font-bold rounded';
    if (status >= 200 && status < 300) {
      return `${base} bg-green-100 text-green-800`;
    } else if (status >= 400 && status < 500) {
      return `${base} bg-yellow-100 text-yellow-800`;
    } else if (status >= 500) {
      return `${base} bg-red-100 text-red-800`;
    }
    return `${base} bg-gray-100 text-gray-800`;
  }

  formatJson(obj: any): string {
    return JSON.stringify(obj, null, 2);
  }
}