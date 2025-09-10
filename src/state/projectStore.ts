import { create, StateCreator } from 'zustand';
import { nanoid } from '../utils/nanoid';

export type Element = {
  id: string;
  type: string;
  x: number;
  y: number;
  text?: string;
  width?: number;
  height?: number;
  props?: Record<string, any>;
};

interface ProjectState {
  elements: Element[];
  selectedId?: string;
  addElement: (partial: Partial<Element>) => void;
  select: (id?: string) => void;
  update: (id: string, patch: Partial<Element>) => void;
  remove: (id: string) => void;
  clear: () => void;
  exportHtml: () => string;
}

const STORAGE_KEY = 'nonCoderIDE.elements.v1';

const loadInitial = (): Element[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Element[];
    return [];
  } catch {
    return [];
  }
};

const creator: StateCreator<ProjectState, [], [], ProjectState> = (set: any, get: any) => ({
  elements: loadInitial(),
  selectedId: undefined,
  addElement: (partial: Partial<Element>) => set((state: ProjectState) => ({ 
    elements: [...state.elements, { 
      id: nanoid(), 
      type: partial.type || 'text', 
      x: partial.x || 40, 
      y: partial.y || 40, 
      text: partial.text || 'Text', 
      width: partial.width, 
      height: partial.height, 
      props: partial.props || {} 
    }] 
  })),
  select: (id?: string) => set({ selectedId: id }),
  update: (id: string, patch: Partial<Element>) => set((state: ProjectState) => ({ 
    elements: state.elements.map((el: Element) => el.id === id ? { ...el, ...patch } : el) 
  })),
  remove: (id: string) => set((state: ProjectState) => ({ 
    elements: state.elements.filter((el: Element) => el.id !== id), 
    selectedId: state.selectedId === id ? undefined : state.selectedId 
  })),
  clear: () => set({ elements: [], selectedId: undefined }),
  exportHtml: () => {
    const elements = get().elements;
    if (!elements || elements.length === 0) {
      return `<!doctype html><html><head><meta charset="utf-8"/><title>Generated Website</title><meta name="viewport" content="width=device-width,initial-scale=1"/><style>body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8f9fa;min-height:100vh;display:flex;align-items:center;justify-content:center;}.empty-state{text-align:center;color:#6c757d;max-width:500px;padding:2rem;}.empty-state h2{color:#495057;margin-bottom:1rem;}</style></head><body><div class="empty-state"><h2>🎨 Start Building</h2><p>Your generated website will appear here. Use the AI assistant to create amazing web content!</p></div></body></html>`;
    }
    
    // If we have HTML elements, extract and clean the content
    const htmlElements = elements.filter((el: Element) => el.type === 'html');
    if (htmlElements.length > 0) {
      const latestHtml = htmlElements[htmlElements.length - 1];
      const rawHtml = latestHtml.props?.content || latestHtml.props?.html || '';
      
      // Extract only the body content to avoid duplication
      const bodyMatch = rawHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      const bodyContent = bodyMatch ? bodyMatch[1] : rawHtml;
      
      // Extract head content (styles, etc.) if present
      const headMatch = rawHtml.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
      const headContent = headMatch ? headMatch[1] : '';
      
      // Create clean HTML structure
      return `<!doctype html><html><head><meta charset="utf-8"/><title>Generated Website</title><meta name="viewport" content="width=device-width,initial-scale=1"/>${headContent}</head><body>${bodyContent}</body></html>`;
    }
    
    // Fallback to legacy element rendering
    const els = elements.map((el: Element) => {
      if (el.type === 'button') return `<button style="position:absolute;left:${el.x}px;top:${el.y}px;">${el.text || 'Button'}</button>`;
      if (el.type === 'image') return `<img style="position:absolute;left:${el.x}px;top:${el.y}px;max-width:200px;" src="${el.props?.src || 'https://placehold.co/200x120'}" alt=""/>`;
      return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;font-family:sans-serif;">${el.text || ''}</div>`;
    }).join('\n');
    return `<!doctype html><html><head><meta charset="utf-8"/><title>Export</title><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;min-height:100vh;position:relative;">${els}</body></html>`;
  }
});

export const useProjectStore = create<ProjectState>(creator);

// Persistence subscription (debounced by microtask naturally)
if (typeof window !== 'undefined') {
  useProjectStore.subscribe((state: ProjectState) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.elements)); } catch { /* ignore */ }
  });
}
