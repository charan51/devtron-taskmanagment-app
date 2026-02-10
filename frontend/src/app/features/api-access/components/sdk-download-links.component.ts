import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SdkDownload } from '../models/api-access.model';

@Component({
  selector: 'app-sdk-download-links',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 class="text-xl font-semibold text-gray-900">SDK Downloads</h3>
        <p class="text-sm text-gray-600 mt-1">Official SDKs for popular programming languages</p>
      </div>
      
      @if (sdks() && sdks()!.length > 0) {
        <div class="divide-y divide-gray-200">
          @for (sdk of sdks(); track sdk.language) {
            <div class="p-6 hover:bg-gray-50 transition-colors">
              <div class="flex items-start justify-between">
                <div class="flex items-start gap-4">
                  <div [class]="getLanguageIconClass(sdk.language)">
                    {{ getLanguageIcon(sdk.language) }}
                  </div>
                  <div>
                    <h4 class="text-lg font-semibold text-gray-900">{{ sdk.language }}</h4>
                    <p class="text-sm text-gray-600 mt-1">Version {{ sdk.version }}</p>
                    <p class="text-xs text-gray-500 mt-1">Size: {{ sdk.size }}</p>
                    
                    <div class="mt-3 flex gap-3">
                      <a
                        [href]="sdk.downloadUrl"
                        download
                        class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                      >
                        <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download
                      </a>
                      <a
                        [href]="sdk.documentation"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                      >
                        <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Documentation
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Quick Start Example -->
              <div class="mt-4 bg-gray-50 rounded-lg p-4">
                <h5 class="text-xs font-semibold text-gray-700 mb-2">Quick Start</h5>
                <pre class="text-xs text-gray-800 overflow-x-auto">{{ getQuickStartExample(sdk.language) }}</pre>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="p-8 text-center text-gray-500">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <p class="mt-2">No SDKs available</p>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class SdkDownloadLinksComponent {
  sdks = input<SdkDownload[] | null>(null);
  
  getLanguageIcon(language: string): string {
    const icons: Record<string, string> = {
      'JavaScript': '📜',
      'TypeScript': '📘',
      'Python': '🐍',
      'Java': '☕',
      'C#': '#️⃣',
      'Go': '🐹',
      'Ruby': '💎',
      'PHP': '🐘',
      'Swift': '🦅',
      'Kotlin': '🎯'
    };
    return icons[language] || '📦';
  }
  
  getLanguageIconClass(language: string): string {
    return 'flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-2xl';
  }
  
  getQuickStartExample(language: string): string {
    const examples: Record<string, string> = {
      'JavaScript': `npm install @yourapp/sdk

import { YourAppClient } from '@yourapp/sdk';

const client = new YourAppClient({
  apiKey: 'your-api-key'
});

const data = await client.getData();`,
      'TypeScript': `npm install @yourapp/sdk

import { YourAppClient } from '@yourapp/sdk';

const client = new YourAppClient({
  apiKey: 'your-api-key'
});

const data = await client.getData();`,
      'Python': `pip install yourapp-sdk

from yourapp import Client

client = Client(api_key='your-api-key')
data = client.get_data()`,
      'Java': `<dependency>
  <groupId>com.yourapp</groupId>
  <artifactId>sdk</artifactId>
  <version>1.0.0</version>
</dependency>

YourAppClient client = new YourAppClient("your-api-key");
Data data = client.getData();`,
      'C#': `dotnet add package YourApp.SDK

using YourApp.SDK;

var client = new YourAppClient("your-api-key");
var data = await client.GetDataAsync();`,
      'Go': `go get github.com/yourapp/sdk-go

import "github.com/yourapp/sdk-go"

client := sdk.NewClient("your-api-key")
data, err := client.GetData()`,
      'Ruby': `gem install yourapp-sdk

require 'yourapp'

client = YourApp::Client.new(api_key: 'your-api-key')
data = client.get_data`,
      'PHP': `composer require yourapp/sdk

use YourApp\\Client;

$client = new Client('your-api-key');
$data = $client->getData();`
    };
    return examples[language] || 'Installation and usage instructions available in documentation.';
  }
}