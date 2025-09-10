import OpenAI from 'openai';
import { imageUploadService } from './imageUpload';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

export interface GenerationResult {
  type: 'html' | 'error';
  content: string;
  description?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateWithOpenAI(
  prompt: string, 
  existingHtml?: string, 
  chatHistory?: ChatMessage[]
): Promise<GenerationResult> {
  try {
    const systemPrompt = `You are an expert web developer that generates complete, production-ready HTML pages based on user descriptions.

IMPORTANT RULES:
1. Generate COMPLETE HTML documents with <!DOCTYPE html>, <html>, <head>, and <body> tags
2. Include modern CSS styling using embedded <style> tags in the <head>
3. Make designs responsive and mobile-friendly
4. Use modern CSS features like flexbox, grid, and gradients
5. Include appropriate meta tags for viewport and charset
6. Make interactive elements functional with JavaScript when needed
7. Use beautiful, modern design with good typography and spacing
8. Include hover effects and smooth transitions
9. Use semantic HTML elements
10. For forms, add onsubmit="event.preventDefault(); return false;" to prevent navigation
11. For links, add onclick="event.preventDefault(); return false;" to prevent navigation
12. Make buttons functional with JavaScript but don't navigate away from the page
13. Use event.preventDefault() for all interactive elements that might cause navigation

IMAGE HANDLING:
- When users request images, use placeholder image elements with descriptive alt text
- Create visually appealing CSS-based placeholders using gradients, shapes, and colors
- Use emoji or CSS graphics instead of external images when possible
- For image placeholders, use this format: <div class="image-placeholder" style="width: 300px; height: 200px; background: linear-gradient(45deg, #f0f0f0, #e0e0e0); display: flex; align-items: center; justify-content: center; border-radius: 8px; color: #666; font-size: 14px;">Image: [Description]</div>

CONTEXT AWARENESS:
- Remember previous requests and build upon them
- If user refers to "that page" or "the previous design", use context from conversation history
- Maintain consistency with previous design choices unless explicitly asked to change

${existingHtml ? `EXISTING HTML TO MODIFY/EXTEND:\n${existingHtml}\n\n` : ''}

Generate complete, self-contained HTML that can be safely displayed in an iframe without navigation issues.`;

    // Build message history for context
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt }
    ];

    // Add conversation history for context (limit to last 10 messages to avoid token limits)
    if (chatHistory && chatHistory.length > 0) {
      const recentHistory = chatHistory.slice(-10);
      recentHistory.forEach(msg => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
    }

    // Add the current prompt
    messages.push({ role: 'user', content: prompt });

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: messages,
      temperature: 0.7,
      max_tokens: 4000
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      return {
        type: 'error',
        content: 'No response generated'
      };
    }

    // Extract HTML from the response (remove markdown code blocks if present)
    let htmlContent = content;
    const htmlMatch = content.match(/```html\n([\s\S]*?)\n```/);
    if (htmlMatch) {
      htmlContent = htmlMatch[1];
    } else if (content.includes('```')) {
      // Remove any other code block markers
      htmlContent = content.replace(/```[\s\S]*?\n([\s\S]*?)\n```/g, '$1');
    }

    return {
      type: 'html',
      content: htmlContent.trim(),
      description: `Generated based on: "${prompt}"`
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Check if it's a rate limit error (429) or quota exceeded
    const isRateLimitError = error instanceof Error && 
      (error.message.includes('429') || 
       error.message.includes('quota') || 
       error.message.includes('rate limit') ||
       error.message.includes('Too Many Requests'));
    
    if (isRateLimitError) {
      console.warn('OpenAI API quota exceeded, falling back to template system');
      // Import the template fallback system
      const { generateTemplateBasedContent } = await import('./websiteLayout');
      return await generateTemplateBasedContent(prompt, existingHtml);
    }
    
    return {
      type: 'error',
      content: 'Failed to generate content. Please check your API key and try again.'
    };
  }
}

export interface ImageGenerationResult {
  type: 'image' | 'error';
  content: string; // URL for image, error message for error
  description?: string;
}

export async function generateImageWithOpenAI(prompt: string): Promise<ImageGenerationResult> {
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard"
    });

    const imageUrl = response.data?.[0]?.url;
    
    if (!imageUrl) {
      return {
        type: 'error',
        content: 'No image generated'
      };
    }

    return {
      type: 'image',
      content: imageUrl,
      description: `Generated image: "${prompt}"`
    };

  } catch (error) {
    console.error('Image generation failed:', error);
    return {
      type: 'error',
      content: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export interface CombinedGenerationResult {
  type: 'html' | 'error';
  content: string;
  description?: string;
  images?: string[]; // URLs of generated images
}

export async function generateContentWithImages(
  prompt: string,
  existingHtml?: string,
  chatHistory?: ChatMessage[]
): Promise<CombinedGenerationResult> {
  try {
    // Check if the prompt requests specific uploaded images
    const uploadedImages = imageUploadService.getUploadedImages();
    const imageNames = uploadedImages.map(img => img.displayName.toLowerCase());
    const lowerPrompt = prompt.toLowerCase();
    
    // Check for references to uploaded images
    const referencedImages: Array<{name: string, url: string}> = [];
    for (const image of uploadedImages) {
      if (lowerPrompt.includes(image.displayName.toLowerCase()) || 
          lowerPrompt.includes(`"${image.displayName.toLowerCase()}"`) ||
          lowerPrompt.includes(`'${image.displayName.toLowerCase()}'`)) {
        referencedImages.push({
          name: image.displayName,
          url: image.url
        });
      }
    }

    // Check if the prompt explicitly requests new images
    const imageKeywords = ['generate image', 'create image', 'make image', 'draw', 'illustration'];
    const requestsNewImages = imageKeywords.some(keyword => prompt.toLowerCase().includes(keyword)) && 
                             !lowerPrompt.includes('use my') && 
                             !lowerPrompt.includes('use the') &&
                             !lowerPrompt.includes('uploaded');

    let generatedImages: string[] = [];

    // If new images are requested, generate them
    if (requestsNewImages) {
      // Extract image descriptions from the prompt
      const imagePrompts = extractImagePrompts(prompt);
      
      for (const imagePrompt of imagePrompts) {
        const imageResult = await generateImageWithOpenAI(imagePrompt);
        if (imageResult.type === 'image') {
          generatedImages.push(imageResult.content);
        }
      }
    }

    // Enhance prompt with available uploaded images info and specific image references
    let enhancedPrompt = prompt;
    
    if (uploadedImages.length > 0) {
      enhancedPrompt += `\n\nAVAILABLE UPLOADED IMAGES: ${imageUploadService.getImageNamesForAI()}`;
    }

    if (referencedImages.length > 0) {
      enhancedPrompt += `\n\nUSE THESE SPECIFIC UPLOADED IMAGES:
${referencedImages.map(img => `Image "${img.name}": ${img.url}`).join('\n')}

Include these images using proper <img> tags with the provided URLs. Make them responsive and well-styled.`;
    }

    if (generatedImages.length > 0) {
      enhancedPrompt += `\n\nINCLUDE THESE GENERATED IMAGES IN THE HTML:
${generatedImages.map((url, index) => `Generated Image ${index + 1}: ${url}`).join('\n')}

Use proper <img> tags with these URLs. Make sure images are responsive and well-styled.`;
    }

    const htmlResult = await generateWithOpenAI(enhancedPrompt, existingHtml, chatHistory);
    
    return {
      type: htmlResult.type,
      content: htmlResult.content,
      description: htmlResult.description,
      images: generatedImages
    };

  } catch (error) {
    console.error('Combined generation failed:', error);
    
    // Check if it's a rate limit error and try fallback
    const isRateLimitError = error instanceof Error && 
      (error.message.includes('429') || 
       error.message.includes('quota') || 
       error.message.includes('rate limit') ||
       error.message.includes('Too Many Requests'));
    
    if (isRateLimitError) {
      console.warn('OpenAI API quota exceeded in combined generation, falling back to template system');
      try {
        const { generateTemplateBasedContent } = await import('./websiteLayout');
        const fallbackResult = await generateTemplateBasedContent(prompt, existingHtml);
        return {
          type: fallbackResult.type,
          content: fallbackResult.content,
          description: fallbackResult.description,
          images: []
        };
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
      }
    }
    
    return {
      type: 'error',
      content: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

function extractImagePrompts(prompt: string): string[] {
  // Simple extraction - in a real app, you might use more sophisticated NLP
  const imagePrompts: string[] = [];
  
  // Look for explicit image requests
  const imageRequestPatterns = [
    /(?:image|picture|photo|illustration) of (.*?)(?:\.|,|$)/gi,
    /(?:generate|create|show) (?:an? |some )?(?:image|picture|photo|illustration) (?:of |showing |with )?(.*?)(?:\.|,|$)/gi,
    /(?:visual|artwork|graphic) (?:of |showing |with )?(.*?)(?:\.|,|$)/gi
  ];

  for (const pattern of imageRequestPatterns) {
    let match;
    while ((match = pattern.exec(prompt)) !== null) {
      imagePrompts.push(match[1].trim());
    }
  }

  // If no specific image descriptions found, use the whole prompt
  if (imagePrompts.length === 0 && 
      ['image', 'picture', 'photo', 'illustration', 'visual'].some(keyword => 
        prompt.toLowerCase().includes(keyword))) {
    imagePrompts.push(prompt);
  }

  return imagePrompts.slice(0, 3); // Limit to 3 images max
}
