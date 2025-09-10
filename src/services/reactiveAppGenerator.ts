import { WebAppSpec, InteractivePageSpec, PageFlow } from './interactiveAppBuilder';

export class ReactiveAppGenerator {
  static generateInteractiveApp(spec: WebAppSpec): { [pageId: string]: string } {
    const pages: { [pageId: string]: string } = {};
    
    // Generate each page with interactive functionality
    for (const pageSpec of spec.pages) {
      pages[pageSpec.id] = this.generateInteractivePage(pageSpec, spec);
    }
    
    return pages;
  }

  static generateInteractivePage(pageSpec: InteractivePageSpec, appSpec: WebAppSpec): string {
    const pageFlows = appSpec.flows.filter(flow => flow.from === pageSpec.id);
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageSpec.name}</title>
    <style>
        ${this.generatePageStyles(pageSpec)}
    </style>
</head>
<body>
    <div id="app">
        ${this.generatePageContent(pageSpec, appSpec)}
    </div>
    
    <script>
        ${this.generatePageScript(pageSpec, appSpec, pageFlows)}
    </script>
</body>
</html>`;
  }

  static generatePageStyles(pageSpec: InteractivePageSpec): string {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        
        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.2s ease;
            text-decoration: none;
            display: inline-block;
            text-align: center;
        }
        
        .btn-primary {
            background: #0969da;
            color: white;
        }
        
        .btn-primary:hover {
            background: #0860ca;
            transform: translateY(-1px);
        }
        
        .btn-secondary {
            background: transparent;
            color: #0969da;
            border: 1px solid #0969da;
        }
        
        .btn-secondary:hover {
            background: #0969da;
            color: white;
        }
        
        .btn-sm {
            padding: 8px 16px;
            font-size: 12px;
        }
        
        .btn-full {
            width: 100%;
        }
        
        .form-group {
            margin-bottom: 16px;
        }
        
        .form-group input {
            width: 100%;
            padding: 12px;
            border: 1px solid #d1d9e0;
            border-radius: 6px;
            font-size: 14px;
        }
        
        .form-group input:focus {
            outline: none;
            border-color: #0969da;
            box-shadow: 0 0 0 3px rgba(9, 105, 218, 0.1);
        }
        
        ${this.getPageSpecificStyles(pageSpec)}
    `;
  }

  static getPageSpecificStyles(pageSpec: InteractivePageSpec): string {
    switch (pageSpec.type) {
      case 'landing':
        return `
          .landing-container {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
          }
          
          .hero-section {
              flex: 1;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
              padding: 40px 20px;
              color: white;
          }
          
          .hero-section h1 {
              font-size: 48px;
              margin-bottom: 16px;
              font-weight: 700;
          }
          
          .hero-section p {
              font-size: 20px;
              margin-bottom: 32px;
              opacity: 0.9;
          }
          
          .cta-buttons {
              display: flex;
              gap: 16px;
              flex-wrap: wrap;
              justify-content: center;
          }
          
          .features {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
              gap: 32px;
              padding: 60px 20px;
              background: rgba(255, 255, 255, 0.1);
              backdrop-filter: blur(10px);
          }
          
          .feature {
              text-align: center;
              color: white;
          }
          
          .feature h3 {
              font-size: 24px;
              margin-bottom: 12px;
          }
        `;
        
      case 'auth':
        return `
          .auth-container {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 20px;
          }
          
          .auth-card {
              background: white;
              padding: 40px;
              border-radius: 12px;
              box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
              width: 100%;
              max-width: 400px;
          }
          
          .auth-card h2 {
              text-align: center;
              margin-bottom: 32px;
              color: #24292f;
          }
          
          .auth-footer {
              text-align: center;
              margin-top: 24px;
              color: #656d76;
          }
          
          .auth-footer a {
              color: #0969da;
              text-decoration: none;
          }
        `;
        
      case 'dashboard':
        return `
          .dashboard-container {
              display: flex;
              min-height: 100vh;
              background: #f6f8fa;
          }
          
          .sidebar {
              width: 250px;
              background: #24292f;
              color: white;
              padding: 0;
          }
          
          .sidebar-header {
              padding: 20px;
              border-bottom: 1px solid #30363d;
          }
          
          .sidebar-header h3 {
              margin: 0;
          }
          
          .nav-menu {
              list-style: none;
              padding: 0;
              margin: 0;
          }
          
          .nav-item {
              width: 100%;
              padding: 16px 20px;
              background: none;
              border: none;
              color: #f0f6fc;
              text-align: left;
              cursor: pointer;
              transition: background 0.2s ease;
              font-size: 14px;
          }
          
          .nav-item:hover {
              background: #30363d;
          }
          
          .nav-item.active {
              background: #0969da;
          }
          
          .main-content {
              flex: 1;
              padding: 0;
          }
          
          .content-header {
              background: white;
              padding: 20px 32px;
              border-bottom: 1px solid #d1d9e0;
              display: flex;
              justify-content: space-between;
              align-items: center;
          }
          
          .content-header h2 {
              margin: 0;
              color: #24292f;
          }
          
          .user-info {
              display: flex;
              align-items: center;
              gap: 16px;
          }
          
          .dashboard-cards {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
              gap: 24px;
              padding: 32px;
          }
          
          .card {
              background: white;
              padding: 24px;
              border-radius: 8px;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
              border: 1px solid #d1d9e0;
          }
          
          .card h3 {
              margin: 0 0 8px 0;
              color: #24292f;
          }
          
          .card p {
              margin: 0;
              color: #656d76;
          }
        `;
        
      case 'feed':
        return `
          .feed-container {
              display: flex;
              min-height: 100vh;
              background: #f6f8fa;
          }
          
          .feed-main {
              flex: 1;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
          }
          
          .post-composer {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 20px;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .composer-form textarea {
              width: 100%;
              border: none;
              resize: none;
              font-size: 16px;
              font-family: inherit;
              margin-bottom: 12px;
          }
          
          .composer-form textarea:focus {
              outline: none;
          }
          
          .composer-actions {
              display: flex;
              justify-content: space-between;
              align-items: center;
          }
          
          .news-feed {
              display: flex;
              flex-direction: column;
              gap: 20px;
          }
          
          .post {
              background: white;
              border-radius: 8px;
              padding: 20px;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .post-header {
              display: flex;
              align-items: center;
              margin-bottom: 16px;
          }
          
          .avatar {
              width: 40px;
              height: 40px;
              border-radius: 50%;
              margin-right: 12px;
          }
          
          .post-meta h4 {
              margin: 0 0 4px 0;
              font-size: 16px;
          }
          
          .post-meta span {
              color: #656d76;
              font-size: 14px;
          }
          
          .post-content p {
              margin: 0 0 16px 0;
              line-height: 1.5;
          }
          
          .post-image {
              width: 100%;
              border-radius: 8px;
              margin-bottom: 16px;
          }
          
          .post-actions {
              display: flex;
              gap: 16px;
              padding-top: 16px;
              border-top: 1px solid #d1d9e0;
          }
        `;
        
      default:
        return `
          .page-content {
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              background: white;
              min-height: 100vh;
          }
        `;
    }
  }

  static generatePageContent(pageSpec: InteractivePageSpec, appSpec: WebAppSpec): string {
    switch (pageSpec.type) {
      case 'landing':
        return this.generateLandingPageContent(pageSpec);
      case 'auth':
        return this.generateAuthPageContent(pageSpec);
      case 'dashboard':
        return this.generateDashboardContent(pageSpec);
      case 'feed':
        return this.generateFeedContent(pageSpec);
      default:
        return this.generateCustomContent(pageSpec);
    }
  }

  static generateLandingPageContent(pageSpec: InteractivePageSpec): string {
    const signUpBtn = pageSpec.elements.find(el => el.id === 'signup-btn');
    const loginBtn = pageSpec.elements.find(el => el.id === 'login-btn');
    
    return `
      <div class="landing-container">
        <header class="hero-section">
          <h1>Connect with friends and the world around you</h1>
          <p>Share what matters to you with the people who matter to you</p>
          <div class="cta-buttons">
            <button id="${signUpBtn?.id}" class="btn btn-primary">
              ${signUpBtn?.properties.text || 'Sign Up'}
            </button>
            <button id="${loginBtn?.id}" class="btn btn-secondary">
              ${loginBtn?.properties.text || 'Log In'}
            </button>
          </div>
        </header>
        
        <section class="features">
          <div class="feature">
            <h3>📰 Stay Connected</h3>
            <p>Keep up with friends and family</p>
          </div>
          <div class="feature">
            <h3>📷 Share Moments</h3>
            <p>Post photos and updates</p>
          </div>
          <div class="feature">
            <h3>💬 Chat</h3>
            <p>Message friends instantly</p>
          </div>
        </section>
      </div>`;
  }

  static generateAuthPageContent(pageSpec: InteractivePageSpec): string {
    return `
      <div class="auth-container">
        <div class="auth-card">
          <h2>Create Your Account</h2>
          <form id="auth-form" class="auth-form">
            <div class="form-group">
              <input type="email" id="email" placeholder="Email address" required>
            </div>
            <div class="form-group">
              <input type="password" id="password" placeholder="Password" required>
            </div>
            <div class="form-group">
              <input type="password" id="confirmPassword" placeholder="Confirm Password" required>
            </div>
            <button type="submit" class="btn btn-primary btn-full">Sign Up</button>
          </form>
          
          <div class="auth-footer">
            <p>Already have an account? <a href="#" id="switch-to-login">Log in</a></p>
          </div>
        </div>
      </div>`;
  }

  static generateDashboardContent(pageSpec: InteractivePageSpec): string {
    return `
      <div class="dashboard-container">
        <nav class="sidebar">
          <div class="sidebar-header">
            <h3>📱 Social App</h3>
          </div>
          <ul class="nav-menu">
            <li><button id="dashboard-home" class="nav-item active">🏠 Dashboard</button></li>
            <li><button id="newsfeed-icon" class="nav-item">📰 News Feed</button></li>
            <li><button id="profile-icon" class="nav-item">👤 Profile</button></li>
            <li><button id="messages-icon" class="nav-item">💬 Messages</button></li>
            <li><button id="settings-icon" class="nav-item">⚙️ Settings</button></li>
          </ul>
        </nav>
        
        <main class="main-content">
          <header class="content-header">
            <h2>Dashboard</h2>
            <div class="user-info">
              <span>Welcome back, User!</span>
              <button class="btn btn-sm" onclick="logout()">Logout</button>
            </div>
          </header>
          
          <div class="dashboard-cards">
            <div class="card">
              <h3>Recent Activity</h3>
              <p>5 new notifications</p>
            </div>
            <div class="card">
              <h3>Friends Online</h3>
              <p>12 friends active</p>
            </div>
            <div class="card">
              <h3>Messages</h3>
              <p>3 unread messages</p>
            </div>
          </div>
        </main>
      </div>`;
  }

  static generateFeedContent(pageSpec: InteractivePageSpec): string {
    return `
      <div class="feed-container">
        <nav class="sidebar">
          <div class="sidebar-header">
            <h3>📱 Social App</h3>
          </div>
          <ul class="nav-menu">
            <li><button id="dashboard-icon" class="nav-item">🏠 Dashboard</button></li>
            <li><button id="newsfeed-icon" class="nav-item active">📰 News Feed</button></li>
            <li><button id="profile-icon" class="nav-item">👤 Profile</button></li>
          </ul>
        </nav>
        
        <main class="feed-main">
          <div class="post-composer">
            <form id="post-composer" class="composer-form">
              <textarea placeholder="What's on your mind?" rows="3"></textarea>
              <div class="composer-actions">
                <div>
                  <button type="button" class="btn btn-sm">📷 Photo</button>
                  <button type="button" class="btn btn-sm">😊 Feeling</button>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Post</button>
              </div>
            </form>
          </div>
          
          <div class="news-feed">
            <div class="post">
              <div class="post-header">
                <img src="https://picsum.photos/40/40?random=1" class="avatar" alt="User">
                <div class="post-meta">
                  <h4>John Doe</h4>
                  <span>2 hours ago</span>
                </div>
              </div>
              <div class="post-content">
                <p>Just launched my new website! Check it out 🚀</p>
                <img src="https://picsum.photos/500/300?random=1" class="post-image" alt="Post">
              </div>
              <div class="post-actions">
                <button class="btn btn-sm">👍 Like</button>
                <button class="btn btn-sm">💬 Comment</button>
                <button class="btn btn-sm">🔄 Share</button>
              </div>
            </div>
            
            <div class="post">
              <div class="post-header">
                <img src="https://picsum.photos/40/40?random=2" class="avatar" alt="User">
                <div class="post-meta">
                  <h4>Jane Smith</h4>
                  <span>4 hours ago</span>
                </div>
              </div>
              <div class="post-content">
                <p>Beautiful sunset today! 🌅</p>
                <img src="https://picsum.photos/500/300?random=2" class="post-image" alt="Sunset">
              </div>
              <div class="post-actions">
                <button class="btn btn-sm">👍 Like</button>
                <button class="btn btn-sm">💬 Comment</button>
                <button class="btn btn-sm">🔄 Share</button>
              </div>
            </div>
          </div>
        </main>
      </div>`;
  }

  static generateCustomContent(pageSpec: InteractivePageSpec): string {
    return `<div class="page-content">
      <h1>${pageSpec.name}</h1>
      <p>Custom page content will be generated here</p>
    </div>`;
  }

  static generatePageScript(pageSpec: InteractivePageSpec, appSpec: WebAppSpec, flows: PageFlow[]): string {
    return `
      // App State Management
      class AppState {
        constructor() {
          this.state = ${JSON.stringify(appSpec.globalState)};
          this.listeners = [];
        }
        
        setState(newState) {
          this.state = { ...this.state, ...newState };
          this.listeners.forEach(listener => listener(this.state));
          localStorage.setItem('appState', JSON.stringify(this.state));
        }
        
        getState() {
          return this.state;
        }
        
        subscribe(listener) {
          this.listeners.push(listener);
        }
      }
      
      // Initialize app state
      const appState = new AppState();
      
      // Load persisted state
      const persistedState = localStorage.getItem('appState');
      if (persistedState) {
        try {
          appState.setState(JSON.parse(persistedState));
        } catch (e) {
          console.warn('Could not load persisted state');
        }
      }
      
      // Navigation system
      function navigateToPage(pageId) {
        console.log('Navigating to:', pageId);
        appState.setState({ currentPage: pageId });
        
        // Page mapping
        const pageFiles = {
          'landing': 'index.html',
          'auth': 'auth.html', 
          'dashboard': 'dashboard.html',
          'newsfeed': 'newsfeed.html',
          'profile': 'profile.html',
          'home': 'index.html'
        };
        
        if (pageFiles[pageId]) {
          // Create smooth transition
          document.body.style.opacity = '0.8';
          setTimeout(() => {
            window.location.href = pageFiles[pageId];
          }, 150);
        }
      }
      
      // Authentication system
      function authenticate(email, password) {
        // Simple authentication simulation
        if (email && password) {
          const user = {
            id: 'user_' + Date.now(),
            email: email,
            name: email.split('@')[0],
            avatar: 'https://picsum.photos/40/40?random=' + Math.floor(Math.random() * 100)
          };
          
          appState.setState({
            user: user,
            isAuthenticated: true
          });
          
          return true;
        }
        return false;
      }
      
      function logout() {
        appState.setState({
          user: null,
          isAuthenticated: false,
          currentPage: 'landing'
        });
        navigateToPage('landing');
      }
      
      // Form submission handler
      function handleFormSubmit(formId, targetPage) {
        const form = document.getElementById(formId);
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          
          if (formId === 'auth-form') {
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (authenticate(email, password)) {
              alert('Welcome! Redirecting to dashboard...');
              setTimeout(() => navigateToPage(targetPage), 1000);
            } else {
              alert('Please fill in all fields');
            }
          } else if (formId === 'post-composer') {
            const textarea = form.querySelector('textarea');
            if (textarea.value.trim()) {
              alert('Post created! ' + textarea.value);
              textarea.value = '';
            }
          }
        });
      }
      
      // Button click handlers
      function setupButtonHandlers() {
        ${this.generateButtonHandlers(pageSpec, flows)}
      }
      
      // Initialize page
      document.addEventListener('DOMContentLoaded', () => {
        setupButtonHandlers();
        
        // Setup form handlers
        ${flows.map(flow => 
          flow.trigger.includes('form') ? 
          `handleFormSubmit('${flow.trigger}', '${flow.to}');` : ''
        ).join('\n        ')}
        
        // Check authentication requirements
        const currentPage = '${pageSpec.id}';
        const requiresAuth = ${JSON.stringify(pageSpec.navRequirements || [])}.includes('authenticated');
        
        if (requiresAuth && !appState.getState().isAuthenticated) {
          alert('You need to log in first');
          navigateToPage('landing');
        }
      });
      
      // Add smooth animations
      document.body.style.opacity = '0';
      window.addEventListener('load', () => {
        document.body.style.transition = 'opacity 0.3s ease';
        document.body.style.opacity = '1';
      });
    `;
  }

  static generateButtonHandlers(pageSpec: InteractivePageSpec, flows: PageFlow[]): string {
    return pageSpec.elements
      .filter(el => el.type === 'button')
      .map(element => {
        const flow = flows.find(f => f.trigger === element.id);
        if (flow) {
          return `
        const ${element.id} = document.getElementById('${element.id}');
        if (${element.id}) {
          ${element.id}.addEventListener('click', () => {
            navigateToPage('${flow.to}');
          });
        }`;
        }
        return '';
      }).join('\n        ') + `
        
        // Setup navigation buttons
        const dashboardIcon = document.getElementById('dashboard-icon');
        if (dashboardIcon) {
          dashboardIcon.addEventListener('click', () => navigateToPage('dashboard'));
        }
        
        const newsfeedIcon = document.getElementById('newsfeed-icon');
        if (newsfeedIcon) {
          newsfeedIcon.addEventListener('click', () => navigateToPage('newsfeed'));
        }
        
        const profileIcon = document.getElementById('profile-icon');
        if (profileIcon) {
          profileIcon.addEventListener('click', () => navigateToPage('profile'));
        }`;
  }
}
