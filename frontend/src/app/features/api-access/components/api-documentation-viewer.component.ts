import { Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiDocumentation, ApiEndpoint } from '../models/api-access.model';

@Component({
  selector: 'app-api-documentation-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 class="text-xl font-semibold text-gray-900">API Documentation</h3>
        @if (documentation()) {
          <p class="text-sm text-gray-600 mt-1">Version {{ documentation()!.version }}</p>
        }
      </div>
      
      @if (documentation()) {
        <div class="p-6">
          <p class="text-gray-700 mb-6">{{ documentation()!.description }}</p>
          
          <div class="space-y-6">
            @for (endpoint of documentation()!.endpoints; track endpoint.path + endpoint.method) {
              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <!-- Endpoint Header -->
                <button
                  (click)="toggleEndpoint(endpoint.path + endpoint.method)"
                  class="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                >
                  <div class="flex items-center gap-3">
                    <span [class]="getMethodClass(endpoint.method)">
                      {{ endpoint.method }}
                    </span>
                    <code class="text-sm font-mono text-gray-700">{{ endpoint.path }}</code>
                  </div>
                  <svg
                    class="h-5 w-5 text-gray-500 transition-transform"
                    [class.rotate-180]="isExpanded(endpoint.path + endpoint.method)"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                <!-- Endpoint Details -->
                @if (isExpanded(endpoint.path + endpoint.method)) {
                  <div class="p-4 space-y-4">
                    <p class="text-gray-700">{{ endpoint.description }}</p>
                    
                    <!-- Parameters -->
                    @if (endpoint.parameters && endpoint.parameters.length > 0) {
                      <div>
                        <h4 class="text-sm font-semibold text-gray-900 mb-2">Parameters</h4>
                        <div class="overflow-x-auto">
                          <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                              <tr>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">In</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Required</th>
                                <th class="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                              </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-200">
                              @for (param of endpoint.parameters; track param.name) {
                                <tr>
                                  <td class="px-3 py-2 text-sm font-mono text-gray-900">{{ param.name }}</td>
                                  <td class="px-3 py-2 text-sm text-gray-600">{{ param.in }}</td>
                                  <td class="px-3 py-2 text-sm text-gray-600">{{ param.type }}</td>
                                  <td class="px-3 py-2 text-sm">
                                    <span [class]="param.required ? 'text-red-600' : 'text-gray-400'">
                                      {{ param.required ? 'Yes' : 'No' }}
                                    </span>
                                  </td>
                                  <td class="px-3 py-2 text-sm text-gray-600">{{ param.description }}</td>
                                </tr>
                              }
                            </tbody>
                          </table>
                        </div>
                      </div>
                    }
                    
                    <!-- Request Body -->
                    @if (endpoint.requestBody) {
                      <div>
                        <h4 class="text-sm font-semibold text-gray-900 mb-2">Request Body</h4>
                        <p class="text-xs text-gray-600 mb-2">Content-Type: {{ endpoint.requestBody.contentType }}</p>
                        <pre class="bg-gray-900 text-gray-100 p-3 rounded text-xs overflow-x-auto">{{ formatJson(endpoint.requestBody.example) }}</pre>
                      </div>
                    }
                    
                    <!-- Responses -->
                    @if (endpoint.responses && endpoint.responses.length > 0) {
                      <div>
                        <h4 class="text-sm font-semibold text-gray-900 mb-2">Responses</h4>
                        <div class="space-y-2">
                          @for (response of endpoint.responses; track response.status) {
                            <div class="border border-gray-200 rounded p-3">
                              <div class="flex items-center gap-2 mb-2">
                                <span [class]="getStatusClass(response.status)">
                                  {{ response.status }}
                                </span>
                                <span class="text-sm text-gray-700">{{ response.description }}</span>
                              </div>
                              @if (response.example) {
                                <pre class="bg-gray-900 text-gray-100 p-2 rounded text-xs overflow-x-auto">{{ formatJson(response.example) }}</pre>
                              }
                            </div>
                          }
                        </div>
                      </div>
                    }
                    
                    <!-- Code Examples -->
                    @if (endpoint.examples && endpoint.examples.length > 0) {
                      <div>
                        <h4 class="text-sm font-semibold text-gray-900 mb-2">Code Examples</h4>
                        <div class="space-y-2">
                          @for (example of endpoint.examples; track example.language) {
                            <div>
                              <div class="flex items-center justify-between bg-gray-800 px-3 py-2 rounded-t">
                                <span class="text-xs font-medium text-gray-300">{{ example.language }}</span>
                                <button
                                  (click)="copyCode(example.code)"
                                  class="text-xs text-gray-400 hover:text-white transition-colors"
                                >
                                  {{ copiedCode() === example.code ? '✓ Copied' : 'Copy' }}
                                </button>
                              </div>
                              <pre class="bg-gray-900 text-gray-100 p-3 rounded-b text-xs overflow-x-auto">{{ example.code }}</pre>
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
        </div>
      } @else {
        <div class="p-8 text-center text-gray-500">
          <p>No documentation available</p>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class ApiDocumentationViewerComponent {
  documentation = input<ApiDocumentation | null>(null);
  
  expandedEndpoints = signal<Set<string>>(new Set());
  copiedCode = signal<string | null>(null);
  
  toggleEndpoint(key: string) {
    const expanded = new Set(this.expandedEndpoints());
    if (expanded.has(key)) {
      expanded.delete(key);
    } else {
      expanded.add(key);
    }
    this.expandedEndpoints.set(expanded);
  }
  
  isExpanded(key: string): boolean {
    return this.expandedEndpoints().has(key);
  }
  
  getMethodClass(method: string): string {
    const baseClasses = 'px-2 py-1 text-xs font-semibold rounded uppercase';
    switch (method) {
      case 'GET':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'POST':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'PUT':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'DELETE':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'PATCH':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }
  
  getStatusClass(status: number): string {
    const baseClasses = 'px-2 py-1 text-xs font-semibold rounded';
    if (status >= 200 && status < 300) {
      return `${baseClasses} bg-green-100 text-green-800`;
    } else if (status >= 400 && status < 500) {
      return `${baseClasses} bg-yellow-100 text-yellow-800`;
    } else if (status >= 500) {
      return `${baseClasses} bg-red-100 text-red-800`;
    }
    return `${baseClasses} bg-gray-100 text-gray-800`;
  }
  
  formatJson(obj: any): string {
    return JSON.stringify(obj, null, 2);
  }
  
  async copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      this.copiedCode.set(code);
      setTimeout(() => this.copiedCode.set(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }
}