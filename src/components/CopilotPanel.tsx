import React, { useState, useEffect } from 'react';
import { openAIService } from '../utils/openai';
import { useProjectStore } from '../state/projectStore';

interface CopilotSuggestion {
  id: string;
  code: string;
  description: string;
  type: 'html' | 'css' | 'javascript' | 'component';
  confidence: number;
}

export const CopilotPanel: React.FC = () => {
  const { elements, addElement } = useProjectStore();
  const [isActive, setIsActive] = useState(false);
  const [currentSuggestions, setCurrentSuggestions] = useState<CopilotSuggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<CopilotSuggestion | null>(null);

  // Simulate Copilot continuously suggesting improvements
  useEffect(() => {
    if (!isActive) return;

    const generateContextualSuggestions = async () => {
      setIsGenerating(true);
      try {
        const suggestions = await openAIService.generateContextualSuggestions(elements);
        setCurrentSuggestions(suggestions.slice(0, 3)); // Show top 3 suggestions
      } catch (error) {
        console.error('Error generating contextual suggestions:', error);
        // Fallback suggestions
        setCurrentSuggestions([
          {
            id: '1',
            code: '<button class="cta-btn">Get Started</button>',
            description: 'Add a call-to-action button',
            type: 'html',
            confidence: 85
          },
          {
            id: '2',
            code: '.cta-btn { background: linear-gradient(45deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 24px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: transform 0.2s; } .cta-btn:hover { transform: translateY(-2px); }',
            description: 'Style the button with gradient',
            type: 'css',
            confidence: 78
          }
        ]);
      } finally {
        setIsGenerating(false);
      }
    };

    const interval = setInterval(generateContextualSuggestions, 5000); // Generate new suggestions every 5 seconds
    generateContextualSuggestions(); // Generate immediately

    return () => clearInterval(interval);
  }, [isActive, elements]);

  const applySuggestion = (suggestion: CopilotSuggestion) => {
    const newElement = {
      type: suggestion.type === 'css' ? 'style' : 'html',
      x: Math.random() * 300 + 50,
      y: Math.random() * 300 + 50,
      html: suggestion.code,
      text: suggestion.description,
      props: {
        copilotGenerated: true,
        confidence: suggestion.confidence
      }
    };

    addElement(newElement);

    // Apply CSS to the page if it's a CSS suggestion
    if (suggestion.type === 'css') {
      const styleElement = document.createElement('style');
      styleElement.textContent = suggestion.code;
      styleElement.id = `copilot-style-${suggestion.id}`;
      document.head.appendChild(styleElement);
    }

    // Remove the applied suggestion from the list
    setCurrentSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    
    // Auto-generate new suggestions
    setTimeout(() => {
      if (isActive) {
        generateNewSuggestion();
      }
    }, 1000);
  };

  const generateNewSuggestion = async () => {
    try {
      const newSuggestions = await openAIService.generateContextualSuggestions(elements);
      if (newSuggestions.length > 0) {
        setCurrentSuggestions(prev => [...prev, newSuggestions[0]].slice(0, 3));
      }
    } catch (error) {
      console.error('Error generating new suggestion:', error);
    }
  };

  const dismissSuggestion = (suggestionId: string) => {
    setCurrentSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };

  return (
    <div className="copilot-panel">
      <div className="copilot-header">
        <div className="copilot-status">
          <span className={`status-indicator ${isActive ? 'active' : 'inactive'}`}></span>
          <h3 style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            margin: 0 
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
              boxShadow: '0 2px 6px rgba(139, 92, 246, 0.3)'
            }}>
              <span style={{ 
                color: 'white', 
                fontSize: '14px', 
                fontWeight: 'bold',
                textShadow: '0 1px 2px rgba(0,0,0,0.5)'
              }}>E</span>
            </div>
            Extern Flowstate
          </h3>
          <button 
            className={`toggle-btn ${isActive ? 'active' : ''}`}
            onClick={() => setIsActive(!isActive)}
          >
            {isActive ? 'ON' : 'OFF'}
          </button>
        </div>
        {isGenerating && (
          <div className="generating-indicator">
            <span className="spinner"></span>
            Analyzing...
          </div>
        )}
      </div>

      {isActive && (
        <div className="suggestions-container">
          <div className="suggestions-header">
            <span>💡 AI Suggestions</span>
            <span className="suggestion-count">{currentSuggestions.length}</span>
          </div>

          {currentSuggestions.length === 0 ? (
            <div className="no-suggestions">
              <p>Start building to see AI suggestions...</p>
            </div>
          ) : (
            <div className="suggestions-list">
              {currentSuggestions.map((suggestion) => (
                <div key={suggestion.id} className="suggestion-item">
                  <div className="suggestion-header">
                    <span className={`suggestion-type ${suggestion.type}`}>
                      {suggestion.type.toUpperCase()}
                    </span>
                    <span className="confidence">
                      {suggestion.confidence}% confidence
                    </span>
                  </div>
                  
                  <div className="suggestion-description">
                    {suggestion.description}
                  </div>
                  
                  <div className="suggestion-code">
                    <pre><code>{suggestion.code}</code></pre>
                  </div>
                  
                  <div className="suggestion-actions">
                    <button 
                      className="accept-btn"
                      onClick={() => applySuggestion(suggestion)}
                    >
                      ✓ Apply
                    </button>
                    <button 
                      className="dismiss-btn"
                      onClick={() => dismissSuggestion(suggestion.id)}
                    >
                      ✕ Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="copilot-stats">
        <div className="stat">
          <span className="stat-value">{elements.filter(el => el.props?.copilotGenerated).length}</span>
          <span className="stat-label">AI Generated</span>
        </div>
        <div className="stat">
          <span className="stat-value">{currentSuggestions.length}</span>
          <span className="stat-label">Pending</span>
        </div>
      </div>
    </div>
  );
};
