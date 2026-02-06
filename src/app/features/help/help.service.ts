import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  HelpArticle,
  HelpCategory,
  SupportTicket,
  CreateSupportTicket,
  UpdateSupportTicket,
  HelpSearchResult,
  ArticleFeedback,
  TicketResponse
} from './models/help.model';

@Injectable({ providedIn: 'root' })
export class HelpModuleService {
  private api = inject(ApiService);
  private basePath = '/api/helpmodule';

  // Help Articles
  getAllArticles() {
    return this.api.get<HelpArticle[]>(`${this.basePath}/articles`);
  }

  getArticleById(id: string) {
    return this.api.get<HelpArticle>(`${this.basePath}/articles/${id}`);
  }

  searchArticles(query: string) {
    return this.api.get<HelpSearchResult>(`${this.basePath}/articles/search`, { query });
  }

  getArticlesByCategory(category: string) {
    return this.api.get<HelpArticle[]>(`${this.basePath}/articles/category/${category}`);
  }

  submitArticleFeedback(feedback: ArticleFeedback) {
    return this.api.post<void>(`${this.basePath}/articles/${feedback.articleId}/feedback`, feedback);
  }

  incrementArticleViews(articleId: string) {
    return this.api.post<void>(`${this.basePath}/articles/${articleId}/view`, {});
  }

  // Categories
  getAllCategories() {
    return this.api.get<HelpCategory[]>(`${this.basePath}/categories`);
  }

  getCategoryById(id: string) {
    return this.api.get<HelpCategory>(`${this.basePath}/categories/${id}`);
  }

  // Support Tickets
  getAllTickets() {
    return this.api.get<SupportTicket[]>(`${this.basePath}/tickets`);
  }

  getTicketById(id: string) {
    return this.api.get<SupportTicket>(`${this.basePath}/tickets/${id}`);
  }

  createTicket(data: CreateSupportTicket) {
    return this.api.post<SupportTicket>(`${this.basePath}/tickets`, data);
  }

  updateTicket(id: string, data: UpdateSupportTicket) {
    return this.api.put<SupportTicket>(`${this.basePath}/tickets/${id}`, data);
  }

  deleteTicket(id: string) {
    return this.api.delete<void>(`${this.basePath}/tickets/${id}`);
  }

  getTicketResponses(ticketId: string) {
    return this.api.get<TicketResponse[]>(`${this.basePath}/tickets/${ticketId}/responses`);
  }

  addTicketResponse(ticketId: string, message: string) {
    return this.api.post<TicketResponse>(`${this.basePath}/tickets/${ticketId}/responses`, { message });
  }

  // Base CRUD operations (as per API spec)
  getAll() {
    return this.api.get<any[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<any>(`${this.basePath}/${id}`);
  }

  create(data: any) {
    return this.api.post<any>(this.basePath, data);
  }

  update(id: string, data: any) {
    return this.api.put<any>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }
}