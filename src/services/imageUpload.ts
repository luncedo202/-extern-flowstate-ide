export interface UploadedImage {
  id: string;
  name: string;
  displayName: string; // User-friendly name
  url: string;
  file: File;
  size: number;
  type: string;
  uploadedAt: Date;
}

export class ImageUploadService {
  private static instance: ImageUploadService;
  private uploadedImages: UploadedImage[] = [];

  static getInstance(): ImageUploadService {
    if (!ImageUploadService.instance) {
      ImageUploadService.instance = new ImageUploadService();
    }
    return ImageUploadService.instance;
  }

  async uploadImage(file: File, displayName?: string): Promise<UploadedImage> {
    return new Promise((resolve, reject) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        reject(new Error('File must be an image'));
        return;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        reject(new Error('Image must be smaller than 10MB'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          const uploadedImage: UploadedImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: file.name,
            displayName: displayName || file.name.replace(/\.[^/.]+$/, ""), // Remove file extension if no display name provided
            url: result,
            file: file,
            size: file.size,
            type: file.type,
            uploadedAt: new Date()
          };

          this.uploadedImages.push(uploadedImage);
          resolve(uploadedImage);
        } else {
          reject(new Error('Failed to read file'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsDataURL(file);
    });
  }

  getUploadedImages(): UploadedImage[] {
    return [...this.uploadedImages];
  }

  deleteImage(imageId: string): boolean {
    const index = this.uploadedImages.findIndex(img => img.id === imageId);
    if (index > -1) {
      this.uploadedImages.splice(index, 1);
      return true;
    }
    return false;
  }

  getImageById(imageId: string): UploadedImage | undefined {
    return this.uploadedImages.find(img => img.id === imageId);
  }

  getImageByName(displayName: string): UploadedImage | undefined {
    return this.uploadedImages.find(img => 
      img.displayName.toLowerCase() === displayName.toLowerCase()
    );
  }

  updateImageDisplayName(imageId: string, newDisplayName: string): boolean {
    const imageIndex = this.uploadedImages.findIndex(img => img.id === imageId);
    if (imageIndex > -1) {
      this.uploadedImages[imageIndex].displayName = newDisplayName;
      return true;
    }
    return false;
  }

  getImageNamesForAI(): string {
    if (this.uploadedImages.length === 0) {
      return "No images uploaded yet.";
    }
    
    return `Available uploaded images: ${this.uploadedImages.map(img => `"${img.displayName}"`).join(', ')}. Use these exact names to reference images.`;
  }

  findImageByPartialName(partialName: string): UploadedImage | undefined {
    const lowerPartial = partialName.toLowerCase();
    return this.uploadedImages.find(img => 
      img.displayName.toLowerCase().includes(lowerPartial)
    );
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  generateImageGalleryHTML(images: UploadedImage[]): string {
    if (images.length === 0) {
      return '<p style="text-align: center; color: #666; padding: 2rem;">No images uploaded yet.</p>';
    }

    const imageItems = images.map(image => `
      <div style="
        display: inline-block; 
        margin: 10px; 
        padding: 10px; 
        border: 1px solid #ddd; 
        border-radius: 8px; 
        background: white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        max-width: 200px;
        text-align: center;
      ">
        <img 
          src="${image.url}" 
          alt="${image.displayName}"
          style="
            width: 100%; 
            height: 150px; 
            object-fit: cover; 
            border-radius: 4px;
            margin-bottom: 8px;
          "
        />
        <div style="font-size: 12px; color: #333; font-weight: bold; margin-bottom: 4px;">
          ${image.displayName}
        </div>
        <div style="font-size: 10px; color: #666;">
          ${this.formatFileSize(image.size)}
        </div>
      </div>
    `).join('');

    return `
      <div style="padding: 20px;">
        <h2 style="text-align: center; color: #333; margin-bottom: 20px;">Image Gallery</h2>
        <div style="text-align: center;">
          ${imageItems}
        </div>
      </div>
    `;
  }

  insertImageIntoContent(content: string, imageUrl: string, altText: string = 'Uploaded image'): string {
    // Try to insert the image at a good location in the content
    const imageHTML = `<img src="${imageUrl}" alt="${altText}" style="max-width: 100%; height: auto; border-radius: 8px; margin: 20px 0;" />`;
    
    // If content has a specific structure, try to insert in a good spot
    if (content.includes('<div') && content.includes('</div>')) {
      // Find a good insertion point
      const lastDivIndex = content.lastIndexOf('</div>');
      if (lastDivIndex > -1) {
        return content.slice(0, lastDivIndex) + imageHTML + content.slice(lastDivIndex);
      }
    }
    
    // Fallback: append to the end
    return content + imageHTML;
  }

  insertImageByName(content: string, imageName: string): { success: boolean; content: string; message: string } {
    const image = this.getImageByName(imageName) || this.findImageByPartialName(imageName);
    
    if (!image) {
      return {
        success: false,
        content,
        message: `Image "${imageName}" not found. Available images: ${this.uploadedImages.map(img => img.displayName).join(', ')}`
      };
    }

    const updatedContent = this.insertImageIntoContent(content, image.url, image.displayName);
    
    return {
      success: true,
      content: updatedContent,
      message: `Successfully added image "${image.displayName}" to the content.`
    };
  }

  createImagePickerHTML(): string {
    const images = this.getUploadedImages();
    
    if (images.length === 0) {
      return `
        <div style="padding: 20px; text-align: center; border: 2px dashed #ddd; border-radius: 8px; margin: 20px;">
          <p style="color: #666; margin: 0;">No images uploaded yet. Upload some images first!</p>
        </div>
      `;
    }

    const imageOptions = images.map(image => `
      <div 
        onclick="selectImage('${image.url}', '${image.displayName}')"
        style="
          display: inline-block; 
          margin: 5px; 
          padding: 8px; 
          border: 2px solid transparent; 
          border-radius: 8px; 
          cursor: pointer;
          transition: border-color 0.2s;
        "
        onmouseover="this.style.borderColor='#007bff'"
        onmouseout="this.style.borderColor='transparent'"
      >
        <img 
          src="${image.url}" 
          alt="${image.displayName}"
          style="
            width: 80px; 
            height: 80px; 
            object-fit: cover; 
            border-radius: 4px;
          "
        />
        <div style="font-size: 10px; color: #333; text-align: center; margin-top: 4px; max-width: 80px; overflow: hidden; text-overflow: ellipsis;">
          ${image.displayName}
        </div>
      </div>
    `).join('');

    return `
      <div style="padding: 20px;">
        <h3 style="margin: 0 0 15px 0; color: #333;">Choose an image:</h3>
        <div style="max-height: 300px; overflow-y: auto; border: 1px solid #eee; padding: 10px; border-radius: 8px;">
          ${imageOptions}
        </div>
        <script>
          function selectImage(url, name) {
            if (window.parent) {
              window.parent.postMessage({
                type: 'imageSelected',
                imageUrl: url,
                imageName: name
              }, '*');
            }
          }
        </script>
      </div>
    `;
  }
}

export const imageUploadService = ImageUploadService.getInstance();
