export interface PageGenerationPlan {
  primaryPage: {
    name: string;
    type: string;
    description: string;
  };
  relatedPages: Array<{
    name: string;
    type: string;
    description: string;
    navigationTrigger: string;
  }>;
  navigationFlow: Array<{
    from: string;
    to: string;
    trigger: string;
    element: string;
  }>;
}

export class IntelligentPageGenerator {
  static analyzePrompt(prompt: string): PageGenerationPlan {
    const lowercasePrompt = prompt.toLowerCase();
    
    // Define page relationships and navigation patterns
    const pagePatterns = [
      {
        keywords: ['signup', 'sign up', 'register', 'registration', 'create account'],
        primaryPage: { name: 'Signup', type: 'auth', description: 'User registration form with validation' },
        relatedPages: [
          { 
            name: 'Dashboard', 
            type: 'dashboard', 
            description: 'User dashboard with welcome message and main features after successful signup',
            navigationTrigger: 'successful form submission'
          },
          {
            name: 'Login',
            type: 'auth',
            description: 'Login page for existing users with forgot password option',
            navigationTrigger: 'already have account link'
          }
        ]
      },
      {
        keywords: ['login', 'sign in', 'signin', 'authenticate'],
        primaryPage: { name: 'Login', type: 'auth', description: 'User login form with validation' },
        relatedPages: [
          {
            name: 'Dashboard',
            type: 'dashboard',
            description: 'User dashboard with navigation menu and main content after successful login',
            navigationTrigger: 'successful authentication'
          },
          {
            name: 'Signup',
            type: 'auth',
            description: 'Registration page for new users',
            navigationTrigger: 'create account link'
          },
          {
            name: 'Forgot Password',
            type: 'auth',
            description: 'Password reset form',
            navigationTrigger: 'forgot password link'
          }
        ]
      },
      {
        keywords: ['dashboard', 'admin panel', 'user panel', 'control panel'],
        primaryPage: { name: 'Dashboard', type: 'dashboard', description: 'User dashboard interface with navigation and widgets' },
        relatedPages: [
          {
            name: 'Profile',
            type: 'profile',
            description: 'User profile management page with personal information editing',
            navigationTrigger: 'profile menu click'
          },
          {
            name: 'Settings',
            type: 'settings',
            description: 'User settings and preferences page',
            navigationTrigger: 'settings menu click'
          },
          {
            name: 'Analytics',
            type: 'analytics',
            description: 'Analytics and statistics page with charts',
            navigationTrigger: 'analytics menu click'
          }
        ]
      },
      {
        keywords: ['e-commerce', 'shop', 'store', 'product', 'buy', 'sell'],
        primaryPage: { name: 'Products', type: 'ecommerce', description: 'Product listing page with search and filters' },
        relatedPages: [
          {
            name: 'Product Detail',
            type: 'ecommerce',
            description: 'Individual product detail page with images, description, and add to cart',
            navigationTrigger: 'product click'
          },
          {
            name: 'Shopping Cart',
            type: 'ecommerce',
            description: 'Shopping cart page with item management and totals',
            navigationTrigger: 'add to cart button'
          },
          {
            name: 'Checkout',
            type: 'ecommerce',
            description: 'Checkout process page with payment and shipping forms',
            navigationTrigger: 'proceed to checkout'
          }
        ]
      },
      {
        keywords: ['contact', 'contact us', 'get in touch', 'support'],
        primaryPage: { name: 'Contact', type: 'contact', description: 'Contact form page with multiple contact methods' },
        relatedPages: [
          {
            name: 'Thank You',
            type: 'confirmation',
            description: 'Thank you page after successful form submission',
            navigationTrigger: 'successful form submission'
          }
        ]
      },
      {
        keywords: ['blog', 'articles', 'news', 'posts'],
        primaryPage: { name: 'Blog', type: 'blog', description: 'Blog listing page with article previews' },
        relatedPages: [
          {
            name: 'Article',
            type: 'blog',
            description: 'Individual blog post page with full content and comments',
            navigationTrigger: 'article click'
          }
        ]
      },
      {
        keywords: ['pricing', 'plans', 'subscription', 'packages'],
        primaryPage: { name: 'Pricing', type: 'pricing', description: 'Pricing plans comparison page' },
        relatedPages: [
          {
            name: 'Signup',
            type: 'auth',
            description: 'Registration page for plan selection',
            navigationTrigger: 'plan selection'
          },
          {
            name: 'Billing',
            type: 'billing',
            description: 'Billing and payment management page',
            navigationTrigger: 'manage billing'
          }
        ]
      },
      {
        keywords: ['portfolio', 'projects', 'work', 'showcase'],
        primaryPage: { name: 'Portfolio', type: 'portfolio', description: 'Portfolio showcase with project grid' },
        relatedPages: [
          {
            name: 'Project Detail',
            type: 'portfolio',
            description: 'Individual project case study page',
            navigationTrigger: 'project click'
          }
        ]
      }
    ];

    // Find matching pattern
    const matchedPattern = pagePatterns.find(pattern =>
      pattern.keywords.some(keyword => lowercasePrompt.includes(keyword))
    );

    if (matchedPattern) {
      return {
        primaryPage: matchedPattern.primaryPage,
        relatedPages: matchedPattern.relatedPages,
        navigationFlow: this.generateNavigationFlow(matchedPattern)
      };
    }

    // Default single page for general requests
    return {
      primaryPage: { name: 'Custom Page', type: 'general', description: 'Custom page based on user request' },
      relatedPages: [],
      navigationFlow: []
    };
  }

  private static generateNavigationFlow(pattern: any): Array<{from: string, to: string, trigger: string, element: string}> {
    const flows: Array<{from: string, to: string, trigger: string, element: string}> = [];
    
    pattern.relatedPages.forEach((relatedPage: any) => {
      flows.push({
        from: pattern.primaryPage.name,
        to: relatedPage.name,
        trigger: relatedPage.navigationTrigger,
        element: this.getTriggerElement(relatedPage.navigationTrigger)
      });
    });

    // Add reverse navigation where appropriate
    pattern.relatedPages.forEach((relatedPage: any) => {
      if (relatedPage.type === 'dashboard' || relatedPage.type === 'confirmation') {
        flows.push({
          from: relatedPage.name,
          to: pattern.primaryPage.name,
          trigger: 'back to main',
          element: 'backButton'
        });
      }
    });

    return flows;
  }

  private static getTriggerElement(trigger: string): string {
    const triggerMap: { [key: string]: string } = {
      'successful form submission': 'form',
      'successful authentication': 'loginForm',
      'already have account link': 'loginLink',
      'create account link': 'signupLink',
      'forgot password link': 'forgotPasswordLink',
      'profile menu click': 'profileButton',
      'settings menu click': 'settingsButton',
      'analytics menu click': 'analyticsButton',
      'product click': 'productCard',
      'add to cart button': 'addToCartBtn',
      'proceed to checkout': 'checkoutBtn',
      'article click': 'articleCard',
      'project click': 'projectCard',
      'plan selection': 'planButton',
      'manage billing': 'billingButton',
      'back to main': 'backButton'
    };

    return triggerMap[trigger] || 'button';
  }

  static generateNavigationInstructions(plan: PageGenerationPlan): string {
    if (plan.relatedPages.length === 0) {
      return '';
    }

    const instructions = plan.navigationFlow.map(flow => {
      switch (flow.trigger) {
        case 'successful form submission':
          return `When form is submitted successfully, redirect to ${flow.to} page.`;
        case 'successful authentication':
          return `After login validation, redirect to ${flow.to} page.`;
        case 'already have account link':
        case 'create account link':
          return `Add a "${flow.trigger}" link that navigates to ${flow.to} page.`;
        case 'product click':
        case 'article click':
        case 'project click':
          return `Make each ${flow.element} clickable to navigate to ${flow.to} page.`;
        default:
          return `Add navigation from ${flow.from} to ${flow.to} triggered by ${flow.trigger}.`;
      }
    }).join(' ');

    return `NAVIGATION INSTRUCTIONS: ${instructions}`;
  }
}
