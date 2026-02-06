import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HelpModuleService } from '../help.service';
import { HelpArticle, HelpCategory } from '../models/help.model';
import { HelpSearchBarComponent } from '../components/help-search-bar.component';
import { HelpArticleListComponent } from '../components/help-article-list.component';
import { HelpArticleViewerComponent } from '../components/help-article-viewer.component';

@Component({
  selector: 'app-help-center',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HelpSearchBarComponent,
    HelpArticleListComponent,
    HelpArticleViewerComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div class="container mx-auto px-4 py-16">
          <h1 class="text-4xl font-bold mb-4">Help Center</h1>
          <p class="text-xl text-blue-100 mb-8">Find answers and get support</p>
          
          <div class="max-w-2xl">
            <app-help-search-bar (search)="onSearch($event)" />
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        @if (selectedArticle()) {
          <!-- Article Viewer -->
          <app-help-article-viewer
            [article]="selectedArticle()"
            (back)="selectedArticle.set(null)"
            (feedback)="onArticleFeedback($event)"
          />
        } @else {
          <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <!-- Sidebar - Categories -->
            <div class="lg:col-span-1">
              <div class="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h2 class="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
                <nav class="space-y-2">
                  <button
                    (click)="selectCategory(null)"
                    [class.bg-blue-50]="!selectedCategory()"
                    [class.text-blue-700]="!selectedCategory()"
                    [class.font-medium]="!selectedCategory()"
                    class="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    All Articles
                  </button>
                  @for (category of categories(); track category.id) {
                    <button
                      (click)="selectCategory(category.id)"
                      [class.bg-blue-50]="selectedCategory() === category.id"
                      [class.text-blue-700]="selectedCategory() === category.id"
                      [class.font-medium]="selectedCategory() === category.id"
                      class="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <span>{{ category.name }}</span>
                      <span class="text-xs text-gray-500">{{ category.articleCount }}</span>
                    </button>
                  }
                </nav>

                <div class="mt-8 pt-6 border-t border-gray-200">
                  <h3 class="text-sm font-semibold text-gray-900 mb-3">Need More Help?</h3>
                  <a
                    routerLink="/help/support"
                    class="block w-full px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Submit a Ticket
                  </a>
                </div>
              </div>
            </div>

            <!-- Main Content - Articles -->
            <div class="lg:col-span-3">
              @if (searchQuery()) {
                <div class="mb-6">
                  <h2 class="text-2xl font-bold text-gray-900">
                    Search Results for "{{ searchQuery() }}"
                  </h2>
                  <p class="text-gray-600 mt-1">{{ articles().length }} articles found</p>
                </div>
              } @else if (selectedCategory()) {
                <div class="mb-6">
                  <h2 class="text-2xl font-bold text-gray-900">
                    {{ getCategoryName(selectedCategory()!) }}
                  </h2>
                </div>
              } @else {
                <div class="mb-6">
                  <h2 class="text-2xl font-bold text-gray-900">Popular Articles</h2>
                </div>
              }

              <app-help-article-list
                [articles]="articles()"
                [loading]="loading()"
                (selectArticle)="onSelectArticle($event)"
              />
            </div>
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
export class HelpCenterComponent implements OnInit {
  private helpService = inject(HelpModuleService);

  articles = signal<HelpArticle[]>([]);
  categories = signal<HelpCategory[]>([]);
  selectedArticle = signal<HelpArticle | null>(null);
  selectedCategory = signal<string | null>(null);
  searchQuery = signal<string>('');
  loading = signal(false);

  async ngOnInit() {
    await this.loadCategories();
    await this.loadArticles();
  }

  async loadCategories() {
    try {
      const categories = await this.helpService.getAllCategories();
      this.categories.set(categories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  }

  async loadArticles() {
    this.loading.set(true);
    try {
      const articles = await this.helpService.getAllArticles();
      this.articles.set(articles);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async selectCategory(categoryId: string | null) {
    this.selectedCategory.set(categoryId);
    this.searchQuery.set('');
    this.loading.set(true);

    try {
      if (categoryId) {
        const articles = await this.helpService.getArticlesByCategory(categoryId);
        this.articles.set(articles);
      } else {
        await this.loadArticles();
      }
    } catch (error) {
      console.error('Failed to load articles by category:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async onSearch(query: string) {
    this.searchQuery.set(query);
    this.selectedCategory.set(null);
    this.loading.set(true);

    try {
      const result = await this.helpService.searchArticles(query);
      this.articles.set(result.articles);
    } catch (error) {
      console.error('Failed to search articles:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async onSelectArticle(article: HelpArticle) {
    try {
      await this.helpService.incrementArticleViews(article.id);
      const fullArticle = await this.helpService.getArticleById(article.id);
      this.selectedArticle.set(fullArticle);
    } catch (error) {
      console.error('Failed to load article:', error);
    }
  }

  async onArticleFeedback(event: { articleId: string; helpful: boolean }) {
    try {
      await this.helpService.submitArticleFeedback(event);
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories().find(c => c.id === categoryId);
    return category?.name || 'Articles';
  }
}