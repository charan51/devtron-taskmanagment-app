import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HelpModuleService } from '../help.service';
import { SupportTicket, CreateSupportTicket, TicketResponse } from '../models/help.model';
import { SupportTicketFormComponent } from '../components/support-ticket-form.component';
import { TicketListComponent } from '../components/ticket-list.component';

@Component({
  selector: 'app-support-ticket',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SupportTicketFormComponent,
    TicketListComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Support Tickets</h1>
              <p class="text-gray-600 mt-1">Manage your support requests</p>
            </div>
            <div class="flex items-center space-x-4">
              <a
                routerLink="/help"
                class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                Back to Help Center
              </a>
              @if (!showForm() && !selectedTicket()) {
                <button
                  (click)="showForm.set(true)"
                  class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                  New Ticket
                </button>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        @if (showForm()) {
          <!-- Ticket Form -->
          <div class="max-w-3xl mx-auto">
            <app-support-ticket-form
              (submit)="onSubmitTicket($event)"
              (cancel)="showForm.set(false)"
            />
          </div>
        } @else if (selectedTicket()) {
          <!-- Ticket Detail View -->
          <div class="max-w-4xl mx-auto">
            <div class="bg-white rounded-lg shadow-sm">
              <!-- Ticket Header -->
              <div class="border-b border-gray-200 px-6 py-4">
                <div class="flex items-center justify-between mb-4">
                  <button
                    (click)="selectedTicket.set(null)"
                    class="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
                  >
                    <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to tickets
                  </button>
                  <span [class]="getStatusClass(selectedTicket()!.status)">
                    {{ selectedTicket()!.status }}
                  </span>
                </div>
                <h2 class="text-2xl font-bold text-gray-900">{{ selectedTicket()!.subject }}</h2>
                <div class="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span>{{ selectedTicket()!.category }}</span>
                  <span>•</span>
                  <span [class]="getPriorityClass(selectedTicket()!.priority)">
                    {{ selectedTicket()!.priority | uppercase }} Priority
                  </span>
                  <span>•</span>
                  <span>Created {{ formatDate(selectedTicket()!.createdAt) }}</span>
                </div>
              </div>

              <!-- Ticket Description -->
              <div class="px-6 py-6 border-b border-gray-200">
                <h3 class="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                <p class="text-gray-700 whitespace-pre-wrap">{{ selectedTicket()!.description }}</p>
              </div>

              <!-- Responses -->
              <div class="px-6 py-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Responses</h3>
                @if (ticketResponses().length === 0) {
                  <p class="text-gray-500 text-center py-8">No responses yet</p>
                } @else {
                  <div class="space-y-4">
                    @for (response of ticketResponses(); track response.id) {
                      <div [class]="response.isStaff ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'" class="border rounded-lg p-4">
                        <div class="flex items-center justify-between mb-2">
                          <div class="flex items-center space-x-2">
                            <span class="font-medium text-gray-900">{{ response.userName }}</span>
                            @if (response.isStaff) {
                              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                Staff
                              </span>
                            }
                          </div>
                          <span class="text-sm text-gray-500">{{ formatDate(response.createdAt) }}</span>
                        </div>
                        <p class="text-gray-700">{{ response.message }}</p>
                      </div>
                    }
                  </div>
                }

                <!-- Add Response Form -->
                @if (selectedTicket()!.status !== 'closed') {
                  <div class="mt-6 pt-6 border-t border-gray-200">
                    <h4 class="text-sm font-semibold text-gray-900 mb-3">Add Response</h4>
                    <textarea
                      [(ngModel)]="responseMessage"
                      rows="4"
                      class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Type your response..."
                    ></textarea>
                    <div class="mt-3 flex justify-end">
                      <button
                        (click)="onAddResponse()"
                        [disabled]="!responseMessage.trim() || submittingResponse()"
                        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        @if (submittingResponse()) {
                          <span class="inline-flex items-center">
                            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Sending...
                          </span>
                        } @else {
                          Send Response
                        }
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        } @else {
          <!-- Ticket List -->
          <div class="max-w-5xl mx-auto">
            <!-- Filter Tabs -->
            <div class="bg-white rounded-lg shadow-sm mb-6">
              <div class="border-b border-gray-200">
                <nav class="flex space-x-8 px-6" aria-label="Tabs">
                  <button
                    (click)="filterStatus.set('all')"
                    [class.border-blue-500]="filterStatus() === 'all'"
                    [class.text-blue-600]="filterStatus() === 'all'"
                    [class.border-transparent]="filterStatus() !== 'all'"
                    [class.text-gray-500]="filterStatus() !== 'all'"
                    class="py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
                  >
                    All Tickets ({{ tickets().length }})
                  </button>
                  <button
                    (click)="filterStatus.set('open')"
                    [class.border-blue-500]="filterStatus() === 'open'"
                    [class.text-blue-600]="filterStatus() === 'open'"
                    [class.border-transparent]="filterStatus() !== 'open'"
                    [class.text-gray-500]="filterStatus() !== 'open'"
                    class="py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
                  >
                    Open ({{ getTicketCountByStatus('open') }})
                  </button>
                  <button
                    (click)="filterStatus.set('in-progress')"
                    [class.border-blue-500]="filterStatus() === 'in-progress'"
                    [class.text-blue-600]="filterStatus() === 'in-progress'"
                    [class.border-transparent]="filterStatus() !== 'in-progress'"
                    [class.text-gray-500]="filterStatus() !== 'in-progress'"
                    class="py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
                  >
                    In Progress ({{ getTicketCountByStatus('in-progress') }})
                  </button>
                  <button
                    (click)="filterStatus.set('resolved')"
                    [class.border-blue-500]="filterStatus() === 'resolved'"
                    [class.text-blue-600]="filterStatus() === 'resolved'"
                    [class.border-transparent]="filterStatus() !== 'resolved'"
                    [class.text-gray-500]="filterStatus() !== 'resolved'"
                    class="py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
                  >
                    Resolved ({{ getTicketCountByStatus('resolved') }})
                  </button>
                </nav>
              </div>
            </div>

            <app-ticket-list
              [tickets]="filteredTickets()"
              [loading]="loading()"
              (selectTicket)="onSelectTicket($event)"
            />
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SupportTicketComponent implements OnInit {
  private helpService = inject(HelpModuleService);
  private router = inject(Router);

  tickets = signal<SupportTicket[]>([]);
  selectedTicket = signal<SupportTicket | null>(null);
  ticketResponses = signal<TicketResponse[]>([]);
  showForm = signal(false);
  loading = signal(false);
  filterStatus = signal<string>('all');
  responseMessage = '';
  submittingResponse = signal(false);

  filteredTickets = signal<SupportTicket[]>([]);

  async ngOnInit() {
    await this.loadTickets();
  }

  async loadTickets() {
    this.loading.set(true);
    try {
      const tickets = await this.helpService.getAllTickets();
      this.tickets.set(tickets);
      this.updateFilteredTickets();
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      this.loading.set(false);
    }
  }

  updateFilteredTickets() {
    const status = this.filterStatus();
    if (status === 'all') {
      this.filteredTickets.set(this.tickets());
    } else {
      this.filteredTickets.set(this.tickets().filter(t => t.status === status));
    }
  }

  async onSubmitTicket(data: CreateSupportTicket) {
    try {
      const ticket = await this.helpService.createTicket(data);
      this.tickets.update(tickets => [ticket, ...tickets]);
      this.showForm.set(false);
      this.updateFilteredTickets();
    } catch (error) {
      console.error('Failed to create ticket:', error);
    }
  }

  async onSelectTicket(ticket: SupportTicket) {
    this.selectedTicket.set(ticket);
    await this.loadTicketResponses(ticket.id);
  }

  async loadTicketResponses(ticketId: string) {
    try {
      const responses = await this.helpService.getTicketResponses(ticketId);
      this.ticketResponses.set(responses);
    } catch (error) {
      console.error('Failed to load ticket responses:', error);
    }
  }

  async onAddResponse() {
    if (!this.responseMessage.trim() || !this.selectedTicket()) return;

    this.submittingResponse.set(true);
    try {
      const response = await this.helpService.addTicketResponse(
        this.selectedTicket()!.id,
        this.responseMessage
      );
      this.ticketResponses.update(responses => [...responses, response]);
      this.responseMessage = '';
    } catch (error) {
      console.error('Failed to add response:', error);
    } finally {
      this.submittingResponse.set(false);
    }
  }

  getTicketCountByStatus(status: string): number {
    return this.tickets().filter(t => t.status === status).length;
  }

  getStatusClass(status: string): string {
    const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium';
    switch (status) {
      case 'open':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'in-progress':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'resolved':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'closed':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  getPriorityClass(priority: string): string {
    const baseClasses = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium';
    switch (priority) {
      case 'urgent':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'high':
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case 'medium':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low':
        return `${baseClasses} bg-green-100 text-green-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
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
    return date.toLocaleDateString();
  }
}