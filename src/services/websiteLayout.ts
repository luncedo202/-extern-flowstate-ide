export interface PageInfo {
  id: string;
  name: string;
  description: string;
  order: number;
  priority: 'high' | 'medium' | 'low';
  isMainNav: boolean;
  pageType: string;
  conversionGoal?: string;
}

export interface WebsiteConfig {
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  font: string;
  pages: PageInfo[];
}

// DataButton-style page hierarchy optimized for conversion
export function getOptimalPageOrder(): PageInfo[] {
  return [
    {
      id: 'home',
      name: 'Home',
      description: 'Landing page with clear value proposition',
      order: 1,
      priority: 'high',
      isMainNav: true,
      pageType: 'landing',
      conversionGoal: 'Capture attention and communicate value'
    },
    {
      id: 'about',
      name: 'About',
      description: 'Build trust and credibility',
      order: 2,
      priority: 'high',
      isMainNav: true,
      pageType: 'about',
      conversionGoal: 'Establish credibility and trust'
    },
    {
      id: 'services',
      name: 'Services',
      description: 'Core offerings and solutions',
      order: 3,
      priority: 'high',
      isMainNav: true,
      pageType: 'services',
      conversionGoal: 'Showcase solutions and benefits'
    },
    {
      id: 'products',
      name: 'Products',
      description: 'Product catalog and features',
      order: 4,
      priority: 'medium',
      isMainNav: true,
      pageType: 'products',
      conversionGoal: 'Product discovery and interest'
    },
    {
      id: 'pricing',
      name: 'Pricing',
      description: 'Transparent pricing and packages',
      order: 5,
      priority: 'high',
      isMainNav: true,
      pageType: 'pricing',
      conversionGoal: 'Convert interest to decision'
    },
    {
      id: 'testimonials',
      name: 'Testimonials',
      description: 'Social proof and case studies',
      order: 6,
      priority: 'medium',
      isMainNav: false,
      pageType: 'testimonials',
      conversionGoal: 'Provide social proof'
    },
    {
      id: 'blog',
      name: 'Blog',
      description: 'Content marketing and insights',
      order: 7,
      priority: 'low',
      isMainNav: true,
      pageType: 'blog',
      conversionGoal: 'Engage and educate'
    },
    {
      id: 'contact',
      name: 'Contact',
      description: 'Contact form and information',
      order: 8,
      priority: 'high',
      isMainNav: true,
      pageType: 'contact',
      conversionGoal: 'Capture leads and facilitate contact'
    }
  ];
}

// Generate page structure based on business type
export function generatePageStructure(businessType: string): PageInfo[] {
  const basePages = getOptimalPageOrder();
  
  switch (businessType.toLowerCase()) {
    case 'saas':
      return [
        ...basePages.filter(p => ['home', 'pricing', 'contact'].includes(p.id)),
        {
          id: 'features',
          name: 'Features',
          description: 'Product features and capabilities',
          order: 2.5,
          priority: 'high' as const,
          isMainNav: true,
          pageType: 'features',
          conversionGoal: 'Demonstrate product value'
        },
        {
          id: 'demo',
          name: 'Demo',
          description: 'Live product demonstration',
          order: 3.5,
          priority: 'high' as const,
          isMainNav: true,
          pageType: 'demo',
          conversionGoal: 'Show product in action'
        }
      ].sort((a, b) => a.order - b.order);
      
    case 'ecommerce':
      return [
        ...basePages.filter(p => ['home', 'products', 'about', 'contact'].includes(p.id)),
        {
          id: 'cart',
          name: 'Cart',
          description: 'Shopping cart',
          order: 4.5,
          priority: 'high' as const,
          isMainNav: false,
          pageType: 'cart',
          conversionGoal: 'Complete purchase'
        },
        {
          id: 'checkout',
          name: 'Checkout',
          description: 'Checkout process',
          order: 4.6,
          priority: 'high' as const,
          isMainNav: false,
          pageType: 'checkout',
          conversionGoal: 'Finalize transaction'
        }
      ].sort((a, b) => a.order - b.order);
      
    default:
      return basePages.filter(p => p.priority === 'high' || p.isMainNav);
  }
}

// Generate page templates optimized for conversion flow
export function generatePageTemplate(pageType: string): string {
  const templates: { [key: string]: string } = {
    landing: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333;">
        <header style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 80px 20px; text-align: center;">
          <h1 style="font-size: 3.5rem; font-weight: 700; margin-bottom: 1rem;">Transform Your Business</h1>
          <p style="font-size: 1.3rem; margin-bottom: 2rem; opacity: 0.9;">The solution you've been waiting for</p>
          <button style="background: #ff6b6b; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600; box-shadow: 0 4px 15px rgba(255,107,107,0.3);">Get Started Today</button>
        </header>
        <main style="max-width: 1200px; margin: 0 auto; padding: 60px 20px;">
          <section style="text-align: center; margin-bottom: 80px;">
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Why Choose Us?</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px; margin-top: 50px;">
              <div style="padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h3 style="color: #667eea; margin-bottom: 1rem;">Fast Results</h3>
                <p>See improvements in just 30 days with our proven methodology.</p>
              </div>
              <div style="padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h3 style="color: #667eea; margin-bottom: 1rem;">Expert Support</h3>
                <p>24/7 support from industry experts who care about your success.</p>
              </div>
              <div style="padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <h3 style="color: #667eea; margin-bottom: 1rem;">Proven Track Record</h3>
                <p>Over 10,000 satisfied customers and counting.</p>
              </div>
            </div>
          </section>
          <section style="background: #f8f9fa; padding: 60px 40px; border-radius: 15px; text-align: center;">
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Ready to Get Started?</h2>
            <p style="font-size: 1.2rem; margin-bottom: 2rem; color: #666;">Join thousands of satisfied customers today</p>
            <button style="background: #28a745; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600;">Start Your Journey</button>
          </section>
        </main>
      </div>
    `,
    
    about: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 40px 20px;">
        <header style="text-align: center; margin-bottom: 60px;">
          <h1 style="font-size: 3rem; color: #333; margin-bottom: 1rem;">About Our Company</h1>
          <p style="font-size: 1.2rem; color: #666; max-width: 600px; margin: 0 auto;">Building trust through transparency and proven results</p>
        </header>
        <main>
          <section style="margin-bottom: 60px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;">
              <div>
                <h2 style="font-size: 2.5rem; margin-bottom: 1rem; color: #667eea;">Our Story</h2>
                <p style="margin-bottom: 1.5rem;">Founded with a mission to transform businesses through innovative solutions, we've been helping companies achieve their goals for over a decade.</p>
                <p style="margin-bottom: 1.5rem;">Our team of experts combines deep industry knowledge with cutting-edge technology to deliver results that matter.</p>
                <div style="background: #e3f2fd; padding: 20px; border-radius: 10px; border-left: 4px solid #2196f3;">
                  <p style="margin: 0; font-style: italic;">"We believe in building long-term partnerships, not just transactions."</p>
                </div>
              </div>
              <div style="background: #f8f9fa; padding: 40px; border-radius: 15px; text-align: center;">
                <h3 style="font-size: 2rem; margin-bottom: 2rem; color: #333;">By the Numbers</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
                  <div>
                    <div style="font-size: 3rem; font-weight: 700; color: #667eea;">10K+</div>
                    <p style="margin: 0; color: #666;">Happy Customers</p>
                  </div>
                  <div>
                    <div style="font-size: 3rem; font-weight: 700; color: #667eea;">99%</div>
                    <p style="margin: 0; color: #666;">Success Rate</p>
                  </div>
                  <div>
                    <div style="font-size: 3rem; font-weight: 700; color: #667eea;">24/7</div>
                    <p style="margin: 0; color: #666;">Support</p>
                  </div>
                  <div>
                    <div style="font-size: 3rem; font-weight: 700; color: #667eea;">10+</div>
                    <p style="margin: 0; color: #666;">Years Experience</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section style="text-align: center; background: #667eea; color: white; padding: 60px 40px; border-radius: 15px;">
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Ready to Work Together?</h2>
            <p style="font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9;">Let's discuss how we can help your business grow</p>
            <button style="background: #ff6b6b; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600;">Contact Us Today</button>
          </section>
        </main>
      </div>
    `,
    
    services: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 40px 20px;">
        <header style="text-align: center; margin-bottom: 60px;">
          <h1 style="font-size: 3rem; color: #333; margin-bottom: 1rem;">Our Services</h1>
          <p style="font-size: 1.2rem; color: #666; max-width: 600px; margin: 0 auto;">Comprehensive solutions tailored to your business needs</p>
        </header>
        <main>
          <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 40px; margin-bottom: 60px;">
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center;">
              <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 2rem;">🚀</div>
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Strategy Consulting</h3>
              <p style="margin-bottom: 2rem; color: #666;">Develop winning strategies that drive growth and competitive advantage.</p>
              <button style="background: #667eea; color: white; border: none; padding: 12px 30px; border-radius: 25px; cursor: pointer; font-weight: 500;">Learn More</button>
            </div>
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center;">
              <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 2rem;">💡</div>
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Digital Transformation</h3>
              <p style="margin-bottom: 2rem; color: #666;">Modernize your business with cutting-edge digital solutions.</p>
              <button style="background: #667eea; color: white; border: none; padding: 12px 30px; border-radius: 25px; cursor: pointer; font-weight: 500;">Learn More</button>
            </div>
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center;">
              <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 2rem;">📈</div>
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Growth Optimization</h3>
              <p style="margin-bottom: 2rem; color: #666;">Optimize your operations for maximum efficiency and growth.</p>
              <button style="background: #667eea; color: white; border: none; padding: 12px 30px; border-radius: 25px; cursor: pointer; font-weight: 500;">Learn More</button>
            </div>
          </section>
          <section style="background: #f8f9fa; padding: 60px 40px; border-radius: 15px; text-align: center;">
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Need a Custom Solution?</h2>
            <p style="font-size: 1.2rem; margin-bottom: 2rem; color: #666;">We create tailored solutions for unique business challenges</p>
            <button style="background: #28a745; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600;">Get Custom Quote</button>
          </section>
        </main>
      </div>
    `,
    
    contact: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 40px 20px;">
        <header style="text-align: center; margin-bottom: 60px;">
          <h1 style="font-size: 3rem; color: #333; margin-bottom: 1rem;">Get In Touch</h1>
          <p style="font-size: 1.2rem; color: #666; max-width: 600px; margin: 0 auto;">Ready to start your journey? We'd love to hear from you.</p>
        </header>
        <main>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px;">
            <div>
              <h2 style="font-size: 2rem; margin-bottom: 2rem; color: #333;">Send us a message</h2>
              <form style="display: flex; flex-direction: column; gap: 20px;">
                <div>
                  <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #333;">Name *</label>
                  <input type="text" required style="width: 100%; padding: 15px; border: 2px solid #e9ecef; border-radius: 8px; font-size: 1rem; font-family: inherit;" placeholder="Your full name" />
                </div>
                <div>
                  <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #333;">Email *</label>
                  <input type="email" required style="width: 100%; padding: 15px; border: 2px solid #e9ecef; border-radius: 8px; font-size: 1rem; font-family: inherit;" placeholder="your@email.com" />
                </div>
                <div>
                  <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #333;">Company</label>
                  <input type="text" style="width: 100%; padding: 15px; border: 2px solid #e9ecef; border-radius: 8px; font-size: 1rem; font-family: inherit;" placeholder="Your company name" />
                </div>
                <div>
                  <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #333;">Message *</label>
                  <textarea required rows="5" style="width: 100%; padding: 15px; border: 2px solid #e9ecef; border-radius: 8px; font-size: 1rem; font-family: inherit; resize: vertical;" placeholder="Tell us about your project..."></textarea>
                </div>
                <button type="submit" style="background: #667eea; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 8px; cursor: pointer; font-weight: 600; align-self: start;">Send Message</button>
              </form>
            </div>
            <div>
              <h2 style="font-size: 2rem; margin-bottom: 2rem; color: #333;">Other ways to reach us</h2>
              <div style="display: flex; flex-direction: column; gap: 30px;">
                <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                  <h3 style="color: #667eea; margin-bottom: 1rem; display: flex; align-items: center; gap: 10px;">📞 Phone</h3>
                  <p style="margin: 0; color: #666;">+1 (555) 123-4567</p>
                  <p style="margin: 0; color: #666; font-size: 0.9rem;">Mon-Fri, 9AM-6PM EST</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                  <h3 style="color: #667eea; margin-bottom: 1rem; display: flex; align-items: center; gap: 10px;">✉️ Email</h3>
                  <p style="margin: 0; color: #666;">hello@company.com</p>
                  <p style="margin: 0; color: #666; font-size: 0.9rem;">We respond within 24 hours</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                  <h3 style="color: #667eea; margin-bottom: 1rem; display: flex; align-items: center; gap: 10px;">📍 Office</h3>
                  <p style="margin: 0; color: #666;">123 Business Street<br/>Suite 100<br/>New York, NY 10001</p>
                </div>
              </div>
            </div>
          </div>
          <section style="margin-top: 80px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 60px 40px; border-radius: 15px; text-align: center;">
            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Ready to Transform Your Business?</h2>
            <p style="font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9;">Schedule a free consultation call today</p>
            <button style="background: #ff6b6b; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600;">Schedule Free Call</button>
          </section>
        </main>
      </div>
    `,
    
    pricing: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; line-height: 1.6; color: #333; max-width: 1200px; margin: 0 auto; padding: 40px 20px;">
        <header style="text-align: center; margin-bottom: 60px;">
          <h1 style="font-size: 3rem; color: #333; margin-bottom: 1rem;">Simple, Transparent Pricing</h1>
          <p style="font-size: 1.2rem; color: #666; max-width: 600px; margin: 0 auto;">Choose the plan that's right for your business</p>
        </header>
        <main>
          <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px; margin-bottom: 60px;">
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; position: relative;">
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Starter</h3>
              <div style="font-size: 3rem; font-weight: 700; color: #667eea; margin-bottom: 0.5rem;">$99</div>
              <p style="color: #666; margin-bottom: 2rem;">per month</p>
              <ul style="list-style: none; padding: 0; margin-bottom: 2rem; text-align: left;">
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ Basic features</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ Email support</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ 5 users included</li>
                <li style="padding: 10px 0;">✓ 10GB storage</li>
              </ul>
              <button style="width: 100%; background: #667eea; color: white; border: none; padding: 15px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 1rem;">Get Started</button>
            </div>
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); text-align: center; position: relative; border: 3px solid #667eea;">
              <div style="position: absolute; top: -15px; left: 50%; transform: translateX(-50%); background: #667eea; color: white; padding: 8px 20px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">MOST POPULAR</div>
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Professional</h3>
              <div style="font-size: 3rem; font-weight: 700; color: #667eea; margin-bottom: 0.5rem;">$199</div>
              <p style="color: #666; margin-bottom: 2rem;">per month</p>
              <ul style="list-style: none; padding: 0; margin-bottom: 2rem; text-align: left;">
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ All Starter features</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ Priority support</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ 25 users included</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ 100GB storage</li>
                <li style="padding: 10px 0;">✓ Advanced analytics</li>
              </ul>
              <button style="width: 100%; background: #667eea; color: white; border: none; padding: 15px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 1rem;">Get Started</button>
            </div>
            <div style="background: white; padding: 40px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); text-align: center; position: relative;">
              <h3 style="font-size: 1.5rem; margin-bottom: 1rem; color: #333;">Enterprise</h3>
              <div style="font-size: 3rem; font-weight: 700; color: #667eea; margin-bottom: 0.5rem;">$499</div>
              <p style="color: #666; margin-bottom: 2rem;">per month</p>
              <ul style="list-style: none; padding: 0; margin-bottom: 2rem; text-align: left;">
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ All Professional features</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ 24/7 phone support</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ Unlimited users</li>
                <li style="padding: 10px 0; border-bottom: 1px solid #f0f0f0;">✓ 1TB storage</li>
                <li style="padding: 10px 0;">✓ Custom integrations</li>
              </ul>
              <button style="width: 100%; background: #667eea; color: white; border: none; padding: 15px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 1rem;">Contact Sales</button>
            </div>
          </section>
          <section style="background: #f8f9fa; padding: 60px 40px; border-radius: 15px; text-align: center;">
            <h2 style="font-size: 2rem; margin-bottom: 1rem;">Questions about pricing?</h2>
            <p style="font-size: 1.1rem; margin-bottom: 2rem; color: #666;">All plans include a 30-day money-back guarantee</p>
            <button style="background: #28a745; color: white; border: none; padding: 15px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600; margin-right: 20px;">Start Free Trial</button>
            <button style="background: transparent; color: #667eea; border: 2px solid #667eea; padding: 13px 40px; font-size: 1.1rem; border-radius: 50px; cursor: pointer; font-weight: 600;">Contact Sales</button>
          </section>
        </main>
      </div>
    `
  };

  return templates[pageType] || templates['landing'];
}

// Validate page flow for optimal conversion
export function validatePageFlow(pages: PageInfo[]): { isOptimal: boolean; suggestions: string[] } {
  const suggestions: string[] = [];
  const highPriorityPages = pages.filter(p => p.priority === 'high');
  const mainNavPages = pages.filter(p => p.isMainNav);
  
  // Check for essential pages
  const essentialPages = ['home', 'contact'];
  essentialPages.forEach(pageType => {
    if (!pages.find(p => p.pageType === pageType)) {
      suggestions.push(`Add a ${pageType} page for better conversion`);
    }
  });
  
  // Check navigation structure
  if (mainNavPages.length > 7) {
    suggestions.push('Consider reducing main navigation items to 7 or fewer for better UX');
  }
  
  // Check conversion flow
  const hasAbout = pages.find(p => p.pageType === 'about');
  const hasPricing = pages.find(p => p.pageType === 'pricing');
  if (hasAbout && hasPricing) {
    const aboutOrder = hasAbout.order;
    const pricingOrder = hasPricing.order;
    if (aboutOrder > pricingOrder) {
      suggestions.push('Consider placing About page before Pricing for better trust-building');
    }
  }
  
  return {
    isOptimal: suggestions.length === 0,
    suggestions
  };
}

// Generate navigation structure
export function generateNavigation(pages: PageInfo[]): string {
  const navPages = pages
    .filter(p => p.isMainNav)
    .sort((a, b) => a.order - b.order);
    
  return `
    <nav style="background: white; padding: 1rem 0; box-shadow: 0 2px 10px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 100;">
      <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 0 20px;">
        <div style="font-size: 1.5rem; font-weight: 700; color: #667eea;">YourBrand</div>
        <ul style="display: flex; list-style: none; margin: 0; padding: 0; gap: 2rem;">
          ${navPages.map(page => `
            <li><a href="#${page.id}" style="text-decoration: none; color: #333; font-weight: 500; transition: color 0.3s;">${page.name}</a></li>
          `).join('')}
        </ul>
        <button style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 25px; cursor: pointer; font-weight: 500;">Get Started</button>
      </div>
    </nav>
  `;
}

export function generateGlobalCSS(config: WebsiteConfig): string {
  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: ${config.font || '-apple-system, BlinkMacSystemFont, sans-serif'};
      line-height: 1.6;
      color: #333;
      background-color: #ffffff;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    .btn-primary {
      background: ${config.primaryColor || '#667eea'};
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 25px;
      cursor: pointer;
      font-weight: 600;
      text-decoration: none;
      display: inline-block;
      transition: all 0.3s ease;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
    }
    
    .btn-secondary {
      background: transparent;
      color: ${config.primaryColor || '#667eea'};
      border: 2px solid ${config.primaryColor || '#667eea'};
      padding: 10px 30px;
      border-radius: 25px;
      cursor: pointer;
      font-weight: 600;
      text-decoration: none;
      display: inline-block;
      transition: all 0.3s ease;
    }
    
    .btn-secondary:hover {
      background: ${config.primaryColor || '#667eea'};
      color: white;
    }
    
    section {
      padding: 80px 0;
    }
    
    h1, h2, h3, h4, h5, h6 {
      margin-bottom: 1rem;
      line-height: 1.2;
    }
    
    p {
      margin-bottom: 1rem;
    }
    
    @media (max-width: 768px) {
      section {
        padding: 40px 0;
      }
      
      h1 {
        font-size: 2rem;
      }
      
      h2 {
        font-size: 1.5rem;
      }
    }
  `;
}

// Helper function to generate URL-friendly slug from page name
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Helper function to detect page type based on content and name
export function detectPageType(content: string, name: string): string {
  const lowercaseName = name.toLowerCase();
  const lowercaseContent = content.toLowerCase();
  
  if (lowercaseName.includes('home') || lowercaseName.includes('landing')) return 'home';
  if (lowercaseName.includes('about') || lowercaseContent.includes('about us')) return 'about';
  if (lowercaseName.includes('contact') || lowercaseContent.includes('contact')) return 'contact';
  if (lowercaseName.includes('service') || lowercaseContent.includes('service')) return 'services';
  if (lowercaseName.includes('blog') || lowercaseContent.includes('blog')) return 'blog';
  
  return 'custom';
}

// Helper function to wrap page content with layout
export function wrapPageWithLayout(
  content: string, 
  navigation: string, 
  globalCSS: string, 
  config: WebsiteConfig, 
  currentPage: PageInfo, 
  allPages: PageInfo[]
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${currentPage.name} - ${config.name}</title>
  <meta name="description" content="${currentPage.description}">
  <style>
    ${globalCSS}
  </style>
</head>
<body>
  ${navigation}
  <main>
    ${content}
  </main>
</body>
</html>`;
}

// Primary function used by the app to quickly generate a full HTML page based on a natural language prompt.
// This does NOT call OpenAI; it produces a deterministic scaffold which OpenAI content can later replace/augment.
export async function generateWebsiteLayout(prompt: string): Promise<string> {
  // Simple heuristic to pick a template
  const lower = prompt.toLowerCase();
  let pageType: string = 'landing';
  if (lower.includes('contact')) pageType = 'contact';
  else if (lower.includes('about')) pageType = 'about';
  else if (lower.includes('price')) pageType = 'pricing';
  else if (lower.includes('service')) pageType = 'services';

  const config: WebsiteConfig = {
    name: 'AI Site',
    description: 'Generated site',
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    font: '-apple-system, BlinkMacSystemFont, sans-serif',
    pages: [
      { id: 'home', name: 'Home', description: 'Home', order: 1, priority: 'high', isMainNav: true, pageType: 'home' },
      { id: 'about', name: 'About', description: 'About', order: 2, priority: 'high', isMainNav: true, pageType: 'about' },
      { id: 'services', name: 'Services', description: 'Services', order: 3, priority: 'high', isMainNav: true, pageType: 'services' },
      { id: 'contact', name: 'Contact', description: 'Contact', order: 4, priority: 'high', isMainNav: true, pageType: 'contact' }
    ]
  };

  const globalCSS = generateGlobalCSS(config);
  const navigation = generateNavigation(config.pages);
  const rawContent = generatePageTemplate(pageType);
  const current = config.pages.find(p => p.pageType === (pageType === 'landing' ? 'home' : pageType)) || config.pages[0];
  return wrapPageWithLayout(rawContent, navigation, globalCSS, config, current, config.pages);
}

// Fallback function for when OpenAI API is unavailable
export async function generateTemplateBasedContent(
  prompt: string, 
  existingHtml?: string
): Promise<{ type: 'html' | 'error'; content: string; description?: string }> {
  try {
    console.log('Using template fallback system for:', prompt);
    
    // Analyze the prompt to determine what type of content to generate
    const lowerPrompt = prompt.toLowerCase();
    
    // If it's editing existing content, try to make simple modifications
    if (existingHtml && (lowerPrompt.includes('add') || lowerPrompt.includes('change') || lowerPrompt.includes('modify'))) {
      let modifiedHtml = existingHtml;
      
      // Simple template-based modifications
      if (lowerPrompt.includes('contact') && lowerPrompt.includes('form')) {
        const contactForm = `
          <section style="padding: 40px 20px; background: #f8f9fa;">
            <div style="max-width: 600px; margin: 0 auto;">
              <h2 style="text-align: center; margin-bottom: 30px; color: #333;">Contact Us</h2>
              <form style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);" onsubmit="event.preventDefault(); alert('Thank you for your message!'); return false;">
                <div style="margin-bottom: 20px;">
                  <label style="display: block; margin-bottom: 5px; font-weight: bold;">Name:</label>
                  <input type="text" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="margin-bottom: 20px;">
                  <label style="display: block; margin-bottom: 5px; font-weight: bold;">Email:</label>
                  <input type="email" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                <div style="margin-bottom: 20px;">
                  <label style="display: block; margin-bottom: 5px; font-weight: bold;">Message:</label>
                  <textarea required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; height: 100px; resize: vertical;"></textarea>
                </div>
                <button type="submit" style="background: #007bff; color: white; padding: 12px 30px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px;">Send Message</button>
              </form>
            </div>
          </section>`;
        
        // Insert contact form before the closing body tag
        modifiedHtml = modifiedHtml.replace('</body>', contactForm + '\n</body>');
      }
      
      if (lowerPrompt.includes('about') && (lowerPrompt.includes('section') || lowerPrompt.includes('us'))) {
        const aboutSection = `
          <section style="padding: 60px 20px; background: #ffffff;">
            <div style="max-width: 800px; margin: 0 auto; text-align: center;">
              <h2 style="font-size: 2.5em; margin-bottom: 30px; color: #333;">About Us</h2>
              <p style="font-size: 1.2em; line-height: 1.6; color: #666; margin-bottom: 30px;">
                We are a dedicated team of professionals committed to delivering exceptional results. 
                With years of experience in our field, we pride ourselves on innovation, quality, and customer satisfaction.
              </p>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; margin-top: 40px;">
                <div style="padding: 20px;">
                  <h3 style="color: #007bff; margin-bottom: 15px;">Our Mission</h3>
                  <p style="color: #666; line-height: 1.6;">To provide innovative solutions that exceed expectations and drive success for our clients.</p>
                </div>
                <div style="padding: 20px;">
                  <h3 style="color: #007bff; margin-bottom: 15px;">Our Vision</h3>
                  <p style="color: #666; line-height: 1.6;">To be the leading provider in our industry, known for excellence and reliability.</p>
                </div>
                <div style="padding: 20px;">
                  <h3 style="color: #007bff; margin-bottom: 15px;">Our Values</h3>
                  <p style="color: #666; line-height: 1.6;">Integrity, innovation, and customer-first approach in everything we do.</p>
                </div>
              </div>
            </div>
          </section>`;
        
        modifiedHtml = modifiedHtml.replace('</body>', aboutSection + '\n</body>');
      }
      
      if (lowerPrompt.includes('professional') || lowerPrompt.includes('improve')) {
        // Add some professional styling improvements
        const professionalCSS = `
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            h1, h2, h3 { font-weight: 600; }
            button { transition: all 0.3s ease; }
            button:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
            section { position: relative; overflow: hidden; }
            section::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #007bff, transparent); }
          </style>`;
        
        modifiedHtml = modifiedHtml.replace('</head>', professionalCSS + '\n</head>');
      }

      // Handle image gallery requests
      if (lowerPrompt.includes('gallery') || lowerPrompt.includes('images')) {
        const imageGallery = `
          <section style="padding: 60px 20px; background: #f8f9fa;">
            <div style="max-width: 1200px; margin: 0 auto;">
              <h2 style="text-align: center; margin-bottom: 40px; color: #333; font-size: 2.5rem;">Image Gallery</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
                <div style="position: relative; overflow: hidden; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                  <img src="https://picsum.photos/400/300?random=1" alt="Gallery Image 1" style="width: 100%; height: 250px; object-fit: cover;" />
                  <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.8)); color: white; padding: 20px;">
                    <h4 style="margin: 0 0 5px 0;">Professional Photo 1</h4>
                    <p style="margin: 0; font-size: 12px; opacity: 0.9;">High-quality image for your website</p>
                  </div>
                </div>
                <div style="position: relative; overflow: hidden; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                  <img src="https://picsum.photos/400/300?random=2" alt="Gallery Image 2" style="width: 100%; height: 250px; object-fit: cover;" />
                  <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.8)); color: white; padding: 20px;">
                    <h4 style="margin: 0 0 5px 0;">Professional Photo 2</h4>
                    <p style="margin: 0; font-size: 12px; opacity: 0.9;">Beautiful imagery for your content</p>
                  </div>
                </div>
                <div style="position: relative; overflow: hidden; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                  <img src="https://picsum.photos/400/300?random=3" alt="Gallery Image 3" style="width: 100%; height: 250px; object-fit: cover;" />
                  <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.8)); color: white; padding: 20px;">
                    <h4 style="margin: 0 0 5px 0;">Professional Photo 3</h4>
                    <p style="margin: 0; font-size: 12px; opacity: 0.9;">Stunning visuals for impact</p>
                  </div>
                </div>
              </div>
            </div>
          </section>`;
        
        modifiedHtml = modifiedHtml.replace('</body>', imageGallery + '\n</body>');
      }

      // Handle hero image requests
      if (lowerPrompt.includes('hero') && lowerPrompt.includes('image')) {
        const heroSection = `
          <section style="
            position: relative;
            height: 60vh;
            min-height: 400px;
            background: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('https://picsum.photos/1200/600?random=hero');
            background-size: cover;
            background-position: center;
            background-attachment: fixed;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            color: white;
          ">
            <div style="
              max-width: 800px;
              padding: 40px 20px;
              background: rgba(255,255,255,0.1);
              backdrop-filter: blur(10px);
              border-radius: 20px;
              border: 1px solid rgba(255,255,255,0.2);
            ">
              <h1 style="font-size: 3rem; margin-bottom: 1rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">Welcome to Our Website</h1>
              <p style="font-size: 1.2rem; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">Professional, modern, and engaging content</p>
              <button style="
                background: #007bff;
                color: white;
                border: none;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 1rem;
                margin-top: 20px;
                cursor: pointer;
                transition: all 0.3s ease;
              " onmouseover="this.style.background='#0056b3'; this.style.transform='translateY(-2px)'" onmouseout="this.style.background='#007bff'; this.style.transform='translateY(0)'">Get Started</button>
            </div>
          </section>`;
        
        // Insert hero at the beginning of body content
        modifiedHtml = modifiedHtml.replace(/<body[^>]*>/, '$&\n' + heroSection);
      }
      
      return {
        type: 'html',
        content: modifiedHtml,
        description: `Modified using template system: ${prompt}`
      };
    }
    
    // For new content generation, determine the best template
    let pageType = 'landing';
    if (lowerPrompt.includes('about')) pageType = 'about';
    else if (lowerPrompt.includes('contact')) pageType = 'contact';
    else if (lowerPrompt.includes('service')) pageType = 'services';
    else if (lowerPrompt.includes('portfolio')) pageType = 'portfolio';
    else if (lowerPrompt.includes('blog')) pageType = 'blog';
    
    const content = await generateWebsiteLayout(prompt);
    
    return {
      type: 'html',
      content,
      description: `Generated ${pageType} page using template system (OpenAI API unavailable)`
    };
  } catch (error) {
    console.error('Template fallback error:', error);
    return {
      type: 'error',
      content: 'Failed to generate content using template system. Please try again later.'
    };
  }
}
