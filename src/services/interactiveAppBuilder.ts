export type AppType = 'social-media' | 'e-commerce' | 'interactive-app' | 'simple-website';

export interface PageFlow {
  id: string;
  from: string;
  to: string;
  trigger: string; // button ID, form submission, etc.
  description: string;
  condition?: string; // optional condition for the navigation
}

export interface InteractiveElement {
  id: string;
  type: 'button' | 'form' | 'link' | 'component';
  action: 'navigate' | 'submit' | 'toggle' | 'api-call';
  target: string; // page ID or function name
  properties: Record<string, any>;
}

export interface WebAppSpec {
  name: string;
  type: AppType;
  description: string;
  pages: InteractivePageSpec[];
  flows: PageFlow[];
  globalState: Record<string, any>;
  apiEndpoints?: string[];
}

export interface InteractivePageSpec {
  id: string;
  name: string;
  description: string;
  type: 'landing' | 'auth' | 'dashboard' | 'feed' | 'profile' | 'settings' | 'custom';
  elements: InteractiveElement[];
  sections?: PageSection[];
  navRequirements?: string[]; // what navigation this page needs
}

export interface PageSection {
  id: string;
  type: 'hero' | 'form' | 'feed' | 'sidebar' | 'header' | 'footer' | 'custom';
  content: string;
  interactive: boolean;
  elements?: InteractiveElement[];
}

export class InteractiveWebAppBuilder {
  analyzeAppType(prompt: string): AppType {
    const lowerPrompt = prompt.toLowerCase();
    
    // Check for social media keywords
    if (lowerPrompt.includes('facebook') || lowerPrompt.includes('social') || 
        lowerPrompt.includes('feed') || lowerPrompt.includes('post') ||
        lowerPrompt.includes('friends') || lowerPrompt.includes('timeline')) {
      return 'social-media';
    }
    
    // Check for e-commerce keywords
    if (lowerPrompt.includes('shop') || lowerPrompt.includes('store') ||
        lowerPrompt.includes('cart') || lowerPrompt.includes('buy') ||
        lowerPrompt.includes('product') || lowerPrompt.includes('checkout')) {
      return 'e-commerce';
    }
    
    // Check for interactive app keywords (login, dashboard, navigation flow)
    if (lowerPrompt.includes('login') || lowerPrompt.includes('dashboard') ||
        lowerPrompt.includes('authentication') || lowerPrompt.includes('sign up') ||
        lowerPrompt.includes('user') || lowerPrompt.includes('interactive') ||
        lowerPrompt.includes('flow') || lowerPrompt.includes('navigate')) {
      return 'interactive-app';
    }
    
    return 'simple-website';
  }

  generateAppSpec(prompt: string, appType: AppType): WebAppSpec {
    switch (appType) {
      case 'social-media':
        return this.generateSocialMediaSpec(prompt);
      case 'e-commerce':
        return this.generateECommerceSpec(prompt);
      case 'interactive-app':
        return this.generateInteractiveAppSpec(prompt);
      default:
        return this.generateSimpleWebsiteSpec(prompt);
    }
  }

  private generateSocialMediaSpec(prompt: string): WebAppSpec {
    return {
      name: "Social Media Platform",
      type: "social-media",
      description: "A social media platform with user authentication and news feed",
      pages: [
        {
          id: "landing",
          name: "Landing Page",
          description: "Welcome page with sign up and login options",
          type: "landing",
          elements: [
            {
              id: "signup-btn",
              type: "button",
              action: "navigate",
              target: "auth",
              properties: { text: "Sign Up" }
            },
            {
              id: "login-btn", 
              type: "button",
              action: "navigate",
              target: "auth",
              properties: { text: "Log In" }
            }
          ],
          navRequirements: []
        },
        {
          id: "auth",
          name: "Authentication",
          description: "User registration and login page",
          type: "auth",
          elements: [
            {
              id: "auth-form",
              type: "form",
              action: "submit",
              target: "dashboard",
              properties: { fields: ["email", "password"] }
            }
          ],
          navRequirements: []
        },
        {
          id: "dashboard",
          name: "Dashboard",
          description: "User dashboard with overview and navigation",
          type: "dashboard",
          elements: [
            {
              id: "newsfeed-nav",
              type: "button",
              action: "navigate",
              target: "newsfeed",
              properties: { text: "News Feed" }
            }
          ],
          navRequirements: ["authenticated"]
        },
        {
          id: "newsfeed",
          name: "News Feed",
          description: "Social media feed with posts and interactions",
          type: "feed",
          elements: [
            {
              id: "post-composer",
              type: "form",
              action: "api-call",
              target: "create-post",
              properties: { fields: ["content"] }
            }
          ],
          navRequirements: ["authenticated"]
        }
      ],
      flows: [
        {
          id: "landing-to-auth",
          from: "landing",
          to: "auth",
          trigger: "signup-btn",
          description: "User clicks sign up"
        },
        {
          id: "auth-to-dashboard",
          from: "auth", 
          to: "dashboard",
          trigger: "auth-form",
          description: "Successful authentication"
        },
        {
          id: "dashboard-to-feed",
          from: "dashboard",
          to: "newsfeed", 
          trigger: "newsfeed-nav",
          description: "Navigate to news feed"
        }
      ],
      globalState: {
        user: null,
        isAuthenticated: false,
        currentPage: "landing"
      }
    };
  }

  private generateECommerceSpec(prompt: string): WebAppSpec {
    return {
      name: "E-Commerce Platform",
      type: "e-commerce",
      description: "An e-commerce platform with product browsing and shopping cart",
      pages: [
        {
          id: "landing",
          name: "Home Page",
          description: "Product showcase and store introduction",
          type: "landing",
          elements: [
            {
              id: "shop-btn",
              type: "button",
              action: "navigate",
              target: "products",
              properties: { text: "Shop Now" }
            }
          ],
          navRequirements: []
        },
        {
          id: "products",
          name: "Products",
          description: "Product listing and search",
          type: "custom",
          elements: [],
          navRequirements: []
        },
        {
          id: "cart",
          name: "Shopping Cart", 
          description: "Cart management and checkout",
          type: "custom",
          elements: [],
          navRequirements: []
        }
      ],
      flows: [
        {
          id: "home-to-products",
          from: "landing",
          to: "products",
          trigger: "shop-btn",
          description: "Browse products"
        }
      ],
      globalState: {
        cart: [],
        totalAmount: 0
      }
    };
  }

  private generateInteractiveAppSpec(prompt: string): WebAppSpec {
    return {
      name: "Interactive Web Application",
      type: "interactive-app",
      description: "An interactive web application with user authentication and dashboard",
      pages: [
        {
          id: "landing",
          name: "Landing Page", 
          description: "Welcome page with call-to-action",
          type: "landing",
          elements: [
            {
              id: "signup-btn",
              type: "button",
              action: "navigate",
              target: "auth",
              properties: { text: "Get Started" }
            },
            {
              id: "login-btn",
              type: "button",
              action: "navigate",
              target: "auth",
              properties: { text: "Sign In" }
            }
          ],
          navRequirements: []
        },
        {
          id: "auth",
          name: "Authentication",
          description: "User authentication page",
          type: "auth",
          elements: [
            {
              id: "auth-form",
              type: "form",
              action: "submit",
              target: "dashboard",
              properties: { fields: ["email", "password"] }
            }
          ],
          navRequirements: []
        },
        {
          id: "dashboard",
          name: "Dashboard",
          description: "Main application dashboard",
          type: "dashboard", 
          elements: [],
          navRequirements: ["authenticated"]
        }
      ],
      flows: [
        {
          id: "landing-to-auth",
          from: "landing",
          to: "auth",
          trigger: "signup-btn",
          description: "User wants to get started"
        },
        {
          id: "auth-to-dashboard", 
          from: "auth",
          to: "dashboard",
          trigger: "auth-form", 
          description: "User successfully authenticates"
        }
      ],
      globalState: {
        user: null,
        isAuthenticated: false,
        currentPage: "landing"
      }
    };
  }

  private generateSimpleWebsiteSpec(prompt: string): WebAppSpec {
    return {
      name: "Simple Website",
      type: "simple-website",
      description: "A simple website with basic content",
      pages: [
        {
          id: "home",
          name: "Home Page",
          description: "Main website page",
          type: "custom",
          elements: [],
          navRequirements: []
        }
      ],
      flows: [],
      globalState: {}
    };
  }
}
