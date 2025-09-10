export interface ImagePlacement {
  position: 'hero' | 'content' | 'gallery' | 'background' | 'icon';
  size: 'small' | 'medium' | 'large' | 'full-width';
  alignment: 'left' | 'center' | 'right';
  style: 'rounded' | 'circular' | 'square' | 'shadow';
}

export interface WebsiteImage {
  id: string;
  url: string;
  alt: string;
  title: string;
  placement: ImagePlacement;
  metadata: {
    width: number;
    height: number;
    source: string;
    uploadedAt?: Date;
    fileSize?: number;
  };
}

export class ImageIntegrationService {
  private static instance: ImageIntegrationService;
  private images: WebsiteImage[] = [];

  static getInstance(): ImageIntegrationService {
    if (!ImageIntegrationService.instance) {
      ImageIntegrationService.instance = new ImageIntegrationService();
    }
    return ImageIntegrationService.instance;
  }

  addImage(
    url: string, 
    alt: string, 
    title: string, 
    metadata: WebsiteImage['metadata'],
    placement?: Partial<ImagePlacement>
  ): WebsiteImage {
    const defaultPlacement: ImagePlacement = {
      position: 'content',
      size: 'medium',
      alignment: 'center',
      style: 'rounded'
    };

    const image: WebsiteImage = {
      id: Date.now().toString(),
      url,
      alt,
      title,
      placement: { ...defaultPlacement, ...placement },
      metadata
    };

    this.images.push(image);
    return image;
  }

  generateImageHTML(image: WebsiteImage): string {
    const { placement, url, alt, title } = image;
    
    // Generate responsive, accessible HTML based on placement
    switch (placement.position) {
      case 'hero':
        return this.generateHeroImage(image);
      case 'gallery':
        return this.generateGalleryImage(image);
      case 'background':
        return this.generateBackgroundImage(image);
      case 'icon':
        return this.generateIconImage(image);
      default:
        return this.generateContentImage(image);
    }
  }

  private generateHeroImage(image: WebsiteImage): string {
    const { url, alt, title } = image;
    return `
    <section class="hero-section" style="
      position: relative;
      height: 60vh;
      min-height: 400px;
      background: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('${url}');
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
        <h1 style="font-size: 3rem; margin-bottom: 1rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">${title}</h1>
        <p style="font-size: 1.2rem; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">${alt}</p>
      </div>
    </section>`;
  }

  private generateContentImage(image: WebsiteImage): string {
    const { url, alt, title, placement } = image;
    
    const sizeStyles = {
      small: 'max-width: 300px;',
      medium: 'max-width: 600px;',
      large: 'max-width: 800px;',
      'full-width': 'width: 100%;'
    };

    const alignmentStyles = {
      left: 'margin: 20px auto 20px 0;',
      center: 'margin: 20px auto;',
      right: 'margin: 20px 0 20px auto;'
    };

    const styleClasses = {
      rounded: 'border-radius: 12px;',
      circular: 'border-radius: 50%; aspect-ratio: 1;',
      square: 'border-radius: 0;',
      shadow: 'box-shadow: 0 10px 30px rgba(0,0,0,0.2);'
    };

    return `
    <figure style="
      ${alignmentStyles[placement.alignment]}
      text-align: ${placement.alignment};
      background: #f8f9fa;
      padding: 20px;
      border-radius: 15px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    ">
      <img 
        src="${url}" 
        alt="${alt}"
        style="
          ${sizeStyles[placement.size]}
          height: auto;
          ${styleClasses[placement.style]}
          ${placement.style === 'shadow' ? styleClasses.shadow : ''}
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          cursor: pointer;
        "
        onmouseover="this.style.transform='scale(1.05)'; this.style.boxShadow='0 15px 40px rgba(0,0,0,0.3)';"
        onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='${placement.style === 'shadow' ? '0 10px 30px rgba(0,0,0,0.2)' : 'none'}';"
        onclick="window.open('${url}', '_blank')"
      />
      <figcaption style="
        margin-top: 15px;
        font-size: 14px;
        color: #666;
        font-style: italic;
        line-height: 1.4;
      ">${title}</figcaption>
    </figure>`;
  }

  private generateGalleryImage(image: WebsiteImage): string {
    const { url, alt, title } = image;
    return `
    <div class="gallery-item" style="
      position: relative;
      overflow: hidden;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      transition: transform 0.3s ease;
      cursor: pointer;
    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
      <img src="${url}" alt="${alt}" style="
        width: 100%;
        height: 250px;
        object-fit: cover;
        transition: opacity 0.3s ease;
      " />
      <div style="
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(transparent, rgba(0,0,0,0.8));
        color: white;
        padding: 20px;
        transform: translateY(100%);
        transition: transform 0.3s ease;
      " class="gallery-overlay">
        <h4 style="margin: 0 0 5px 0; font-size: 16px;">${title}</h4>
        <p style="margin: 0; font-size: 12px; opacity: 0.9;">${alt}</p>
      </div>
    </div>
    <style>
      .gallery-item:hover .gallery-overlay {
        transform: translateY(0);
      }
    </style>`;
  }

  private generateBackgroundImage(image: WebsiteImage): string {
    const { url } = image;
    return `
    <section style="
      background: linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url('${url}');
      background-size: cover;
      background-position: center;
      background-attachment: fixed;
      min-height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: white;
      padding: 60px 20px;
    ">
      <div style="
        max-width: 600px;
        background: rgba(255,255,255,0.1);
        backdrop-filter: blur(10px);
        padding: 30px;
        border-radius: 15px;
        border: 1px solid rgba(255,255,255,0.2);
      ">
        <!-- Your content here -->
      </div>
    </section>`;
  }

  private generateIconImage(image: WebsiteImage): string {
    const { url, alt } = image;
    return `
    <img src="${url}" alt="${alt}" style="
      width: 48px;
      height: 48px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      vertical-align: middle;
      margin-right: 12px;
    " />`;
  }

  smartImagePlacement(htmlContent: string, imageType: string): ImagePlacement {
    const content = htmlContent.toLowerCase();
    
    // Analyze content to suggest best placement
    if (content.includes('hero') || content.includes('banner') || content.includes('<h1>')) {
      return {
        position: 'hero',
        size: 'full-width',
        alignment: 'center',
        style: 'shadow'
      };
    }
    
    if (content.includes('gallery') || content.includes('portfolio')) {
      return {
        position: 'gallery',
        size: 'medium',
        alignment: 'center',
        style: 'rounded'
      };
    }
    
    if (imageType.includes('icon') || imageType.includes('logo')) {
      return {
        position: 'icon',
        size: 'small',
        alignment: 'left',
        style: 'rounded'
      };
    }
    
    return {
      position: 'content',
      size: 'medium',
      alignment: 'center',
      style: 'rounded'
    };
  }

  getAllImages(): WebsiteImage[] {
    return this.images;
  }

  clearImages(): void {
    this.images = [];
  }
}

export default ImageIntegrationService;
