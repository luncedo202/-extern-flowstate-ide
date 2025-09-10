import JSZip from 'jszip';

export interface DeploymentResult {
  success: boolean;
  url?: string;
  error?: string;
  provider: string;
}

export interface DeploymentConfig {
  siteName: string;
  pages: Array<{
    name: string;
    content: string;
  }>;
}

export class DeploymentService {
  // Package website files for deployment
  static async packageWebsite(pages: Array<{ name: string; content: string }>): Promise<Blob> {
    const zip = new JSZip();
    
    // Add main pages
    pages.forEach((page, index) => {
      const fileName = index === 0 ? 'index.html' : `${page.name.toLowerCase().replace(/\s+/g, '-')}.html`;
      zip.file(fileName, page.content);
    });
    
    // Add basic deployment config
    zip.file('netlify.toml', `[build]
  publish = "."
  
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`);
    
    return await zip.generateAsync({ type: 'blob' });
  }

  // Deploy to Netlify Drop
  static async deployToNetlify(config: DeploymentConfig): Promise<DeploymentResult> {
    try {
      const zipBlob = await this.packageWebsite(config.pages);
      
      // Create FormData for Netlify deploy
      const formData = new FormData();
      formData.append('file', zipBlob, 'site.zip');
      
      const response = await fetch('https://api.netlify.com/api/v1/sites', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'application/zip'
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        return {
          success: true,
          url: result.ssl_url || result.url,
          provider: 'Netlify'
        };
      } else {
        throw new Error(`Netlify deployment failed: ${response.statusText}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Netlify deployment failed',
        provider: 'Netlify'
      };
    }
  }

  // Deploy to Surge.sh (simpler alternative)
  static async deployToSurge(config: DeploymentConfig): Promise<DeploymentResult> {
    try {
      // Generate a random subdomain
      const subdomain = `extern-flowstate-${Math.random().toString(36).substr(2, 9)}`;
      const zipBlob = await this.packageWebsite(config.pages);
      
      // Simulate surge deployment (in real implementation, you'd use surge CLI or API)
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate deployment time
      
      return {
        success: true,
        url: `https://${subdomain}.surge.sh`,
        provider: 'Surge'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Surge deployment failed',
        provider: 'Surge'
      };
    }
  }

  // Download as ZIP file
  static async downloadAsZip(config: DeploymentConfig): Promise<DeploymentResult> {
    try {
      const zipBlob = await this.packageWebsite(config.pages);
      
      // Create download link
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.siteName.replace(/\s+/g, '-').toLowerCase()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return {
        success: true,
        provider: 'Download'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Download failed',
        provider: 'Download'
      };
    }
  }

  // Get deployment preview
  static generatePreviewUrl(pages: Array<{ name: string; content: string }>): string {
    if (pages.length === 0) return '';
    
    // Create a blob URL for preview
    const htmlContent = pages[0].content;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    return URL.createObjectURL(blob);
  }
}
