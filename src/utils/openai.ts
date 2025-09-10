// OpenAI API configuration and utilities
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = import.meta.env.VITE_OPENAI_API_URL || 'https://api.openai.com/v1';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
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

  async generateSuggestions(prompt: string, context?: any): Promise<any[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const systemPrompt = `You are an AI assistant for a no-code website builder. 
    Users describe what they want to build, and you suggest specific components and layouts.
    
    Current context: ${JSON.stringify(context || {})}
    
    Respond with a JSON array of suggestions in this format:
    [
      {
        "type": "component|layout|content", 
        "title": "Short descriptive title",
        "description": "What this suggestion does",
        "components": [
          {
            "type": "text|button|image",
            "x": 100,
            "y": 100, 
            "text": "Sample text",
            "props": {"src": "image_url"}
          }
        ]
      }
    ]`;

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          max_tokens: 1000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.error('Failed to parse OpenAI response:', content);
        return [];
      }
    } catch (error) {
      console.error('OpenAI API call failed:', error);
      throw error;
    }
  }

  // Extern Flowstate-like code completion
  async generateCodeCompletion(context: string, currentLine: string): Promise<string[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const systemPrompt = `You are Extern Flowstate for web development. 
    Based on the code context and current line, suggest 3-5 possible completions.
    Return ONLY valid HTML/CSS/JavaScript code completions, no explanations.
    
    Context:
    ${context}
    
    Current line: ${currentLine}
    
    Provide completions as a JSON array of strings: ["completion1", "completion2", ...]`;

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Complete this code: ${currentLine}` }
          ],
          max_tokens: 500,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      try {
        return JSON.parse(content);
      } catch (parseError) {
        // Fallback to basic completions if JSON parsing fails
        return [content.trim()];
      }
    } catch (error) {
      console.error('Code completion failed:', error);
      return [];
    }
  }

  // Generate contextual suggestions based on current elements
  async generateContextualSuggestions(elements: any[]): Promise<any[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const context = elements.map(el => ({
      type: el.type,
      text: el.text,
      position: { x: el.x, y: el.y }
    }));

    const systemPrompt = `You are Extern Flowstate for web development. 
    Analyze the current page elements and suggest 3 improvements or additions.
    
    Current elements: ${JSON.stringify(context)}
    
    Return suggestions as JSON array:
    [
      {
        "id": "unique_id",
        "code": "actual HTML/CSS/JS code",
        "description": "What this code does",
        "type": "html|css|javascript|component",
        "confidence": 85
      }
    ]`;

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Suggest improvements for this page' }
          ],
          max_tokens: 1500,
          temperature: 0.6,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.error('Failed to parse contextual suggestions:', content);
        return [];
      }
    } catch (error) {
      console.error('Contextual suggestions failed:', error);
      throw error;
    }
  }

  // Generate complete code sections
  async generateCompleteCode(prompt: string, existingCode: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const systemPrompt = `You are an expert web developer AI assistant. Generate clean, modern, responsive HTML/CSS/JavaScript code.
    
    Rules:
    1. Generate complete, working code
    2. Use modern CSS (flexbox, grid, etc.)
    3. Make it responsive and accessible
    4. Include proper semantic HTML
    5. Add interactive features when appropriate
    6. Return ONLY the code, no explanations
    
    Existing code context:
    ${existingCode.substring(0, 1000)}...
    
    User request: ${prompt}`;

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
            { role: 'user', content: prompt }
          ],
          max_tokens: 2000,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('Code generation failed:', error);
      throw error;
    }
  }

  async improveContent(text: string, context?: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is required');
    }

    const systemPrompt = `You are a copywriting assistant for a website builder. 
    Improve the given text to be more engaging, clear, and web-friendly.
    Context: ${context || 'General website content'}
    
    Return only the improved text, no explanations.`;

    try {
      const response = await fetch(`${this.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text }
          ],
          max_tokens: 200,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || text;
    } catch (error) {
      console.error('Content improvement failed:', error);
      return text;
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

export const openAIService = new OpenAIService();
