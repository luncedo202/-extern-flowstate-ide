// OpenAI API configuration and utilities for Extern Flowstate-like code generation
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = import.meta.env.VITE_OPENAI_API_URL || 'https://api.openai.com/v1';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CodeSuggestion {
  id: string;
  type: 'code' | 'component' | 'feature';
  title: string;
  description: string;
  html?: string;
  css?: string;
  javascript?: string;
  action: () => void;
}

export class OpenAIService {
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY;
    this.apiUrl = OPENAI_API_URL;

    if (!this.apiKey) {
      console.warn('OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your .env file');
    }
  }

  async generateCode(prompt: string, context?: any): Promise<CodeSuggestion[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const systemPrompt = `You are Extern Flowstate for a visual website builder. Generate actual, working HTML/CSS/JavaScript code based on user requests.

    Current page elements: ${JSON.stringify(context || [])}
    
    When a user asks for something, generate complete, functional code including:
    1. Modern HTML5 structure
    2. Beautiful CSS styling with modern design principles
    3. Interactive JavaScript if needed
    4. Responsive design
    5. Accessibility features
    
    IMPORTANT: Always respond with valid JSON in this exact format:
    {
      "suggestions": [
        {
          "type": "feature",
          "title": "Feature Name",
          "description": "What this code creates",
          "html": "<div class='feature'>Complete HTML here</div>", 
          "css": ".feature { /* Complete CSS styles */ }",
          "javascript": "// JavaScript code if needed"
        }
      ]
    }
    
    Generate modern, professional-looking code with:
    - Clean, semantic HTML
    - Beautiful CSS with gradients, shadows, animations
    - Responsive design (mobile-first)
    - Modern color schemes
    - Proper spacing and typography
    - Interactive elements
    - Accessibility features (ARIA labels, focus states)
    
    Do NOT include explanations, just pure working code.`;

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Generate complete code for: ${prompt}` }
          ],
          max_tokens: 2000,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      try {
        const parsed = JSON.parse(content);
        return this.formatCodeSuggestions(parsed.suggestions || []);
      } catch (parseError) {
        console.log('Raw OpenAI response:', content);
        // Extract code from markdown format
        return this.extractCodeFromText(content, prompt);
      }
    } catch (error) {
      console.error('OpenAI API call failed:', error);
      throw error;
    }
  }

  private formatCodeSuggestions(suggestions: any[]): CodeSuggestion[] {
    return suggestions.map((suggestion, index) => ({
      id: `ai-${Date.now()}-${index}`,
      type: suggestion.type || 'feature',
      title: suggestion.title || 'Generated Feature',
      description: suggestion.description || 'AI-generated code',
      html: suggestion.html || '',
      css: suggestion.css || '',
      javascript: suggestion.javascript || '',
      action: () => this.injectCode(suggestion.html, suggestion.css, suggestion.javascript)
    }));
  }

  private extractCodeFromText(text: string, prompt: string): CodeSuggestion[] {
    const htmlMatch = text.match(/```html\n?([\s\S]*?)\n?```/i);
    const cssMatch = text.match(/```css\n?([\s\S]*?)\n?```/i);
    const jsMatch = text.match(/```javascript\n?([\s\S]*?)\n?```/i);
    
    let html = htmlMatch ? htmlMatch[1].trim() : `<div class="ai-feature">${text.substring(0, 200)}</div>`;
    let css = cssMatch ? cssMatch[1].trim() : this.generateDefaultStyles();
    let javascript = jsMatch ? jsMatch[1].trim() : '';

    // If no proper HTML found, create something from the text
    if (!htmlMatch && text.length < 500) {
      html = this.generateHtmlFromPrompt(prompt, text);
      css = this.generateStylesFromPrompt(prompt);
    }

    return [{
      id: `ai-${Date.now()}`,
      type: 'feature',
      title: `Generated: ${prompt.substring(0, 30)}...`,
      description: 'AI-generated code based on your request',
      html,
      css,
      javascript,
      action: () => this.injectCode(html, css, javascript)
    }];
  }

  private generateHtmlFromPrompt(prompt: string, content: string): string {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('button')) {
      return `<button class="ai-button">${content.includes('button') ? content.match(/button.+?["']([^"']+)["']/i)?.[1] || 'Click Me' : 'Click Me'}</button>`;
    }
    
    if (lowerPrompt.includes('header') || lowerPrompt.includes('navigation')) {
      return `
        <header class="ai-header">
          <nav class="ai-nav">
            <div class="ai-logo">Your Brand</div>
            <ul class="ai-nav-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
        </header>`;
    }
    
    if (lowerPrompt.includes('card') || lowerPrompt.includes('product')) {
      return `
        <div class="ai-card">
          <img src="https://picsum.photos/300/200" alt="Product" class="ai-card-image">
          <div class="ai-card-content">
            <h3 class="ai-card-title">Product Title</h3>
            <p class="ai-card-description">Amazing product description that sells itself.</p>
            <button class="ai-card-button">Learn More</button>
          </div>
        </div>`;
    }
    
    if (lowerPrompt.includes('hero') || lowerPrompt.includes('banner')) {
      return `
        <section class="ai-hero">
          <div class="ai-hero-content">
            <h1 class="ai-hero-title">Transform Your Vision Into Reality</h1>
            <p class="ai-hero-subtitle">Create stunning websites without writing a single line of code</p>
            <button class="ai-hero-cta">Get Started Now</button>
          </div>
        </section>`;
    }
    
    return `<div class="ai-content">${content}</div>`;
  }

  private generateStylesFromPrompt(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('button')) {
      return `
        .ai-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        .ai-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
        }`;
    }
    
    if (lowerPrompt.includes('header') || lowerPrompt.includes('navigation')) {
      return `
        .ai-header {
          background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
          padding: 1rem 2rem;
          box-shadow: 0 2px 20px rgba(0,0,0,0.1);
        }
        .ai-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1200px;
          margin: 0 auto;
        }
        .ai-logo {
          font-size: 1.5rem;
          font-weight: bold;
          color: white;
        }
        .ai-nav-links {
          display: flex;
          list-style: none;
          gap: 2rem;
          margin: 0;
          padding: 0;
        }
        .ai-nav-links a {
          color: white;
          text-decoration: none;
          transition: opacity 0.3s ease;
        }
        .ai-nav-links a:hover {
          opacity: 0.8;
        }`;
    }
    
    if (lowerPrompt.includes('card')) {
      return `
        .ai-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          overflow: hidden;
          transition: transform 0.3s ease;
          max-width: 350px;
        }
        .ai-card:hover {
          transform: translateY(-5px);
        }
        .ai-card-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
        }
        .ai-card-content {
          padding: 1.5rem;
        }
        .ai-card-title {
          margin: 0 0 0.5rem 0;
          color: #333;
        }
        .ai-card-description {
          color: #666;
          margin: 0 0 1rem 0;
        }
        .ai-card-button {
          background: #4f46e5;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }`;
    }
    
    if (lowerPrompt.includes('hero')) {
      return `
        .ai-hero {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 5rem 2rem;
          text-align: center;
          color: white;
        }
        .ai-hero-content {
          max-width: 800px;
          margin: 0 auto;
        }
        .ai-hero-title {
          font-size: 3rem;
          margin: 0 0 1rem 0;
          font-weight: bold;
        }
        .ai-hero-subtitle {
          font-size: 1.25rem;
          margin: 0 0 2rem 0;
          opacity: 0.9;
        }
        .ai-hero-cta {
          background: rgba(255,255,255,0.2);
          color: white;
          border: 2px solid white;
          padding: 1rem 2rem;
          border-radius: 50px;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .ai-hero-cta:hover {
          background: white;
          color: #667eea;
        }`;
    }
    
    return this.generateDefaultStyles();
  }

  private generateDefaultStyles(): string {
    return `
      .ai-content {
        padding: 20px;
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        border-radius: 12px;
        box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        color: #333;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }`;
  }

  private injectCode(html: string, css: string, javascript?: string): void {
    // Create a container for the generated code
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'absolute';
    container.style.left = Math.random() * 300 + 'px';
    container.style.top = Math.random() * 300 + 'px';
    container.style.zIndex = '1000';
    
    // Add CSS styles
    if (css) {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
    }
    
    // Add to canvas
    const canvas = document.querySelector('[data-canvas="true"]') || document.body;
    canvas.appendChild(container);
    
    // Execute JavaScript if provided
    if (javascript) {
      try {
        new Function(javascript)();
      } catch (error) {
        console.error('Error executing generated JavaScript:', error);
      }
    }
  }

  // Legacy method for compatibility
  async generateSuggestions(prompt: string, context?: any): Promise<any[]> {
    try {
      const codeSuggestions = await this.generateCode(prompt, context);
      return codeSuggestions;
    } catch (error) {
      console.error('Code generation failed:', error);
      throw error;
    }
  }

  async chat(messages: ChatMessage[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages,
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI chat failed:', error);
      throw error;
    }
  }
}

export const openAIService = new OpenAIService();
