import React from 'react';

interface Page {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'complete';
  content: string;
}

interface FullScreenReviewProps {
  selectedPage: Page;
  pages: Page[];
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export const FullScreenReview: React.FC<FullScreenReviewProps> = ({
  selectedPage,
  pages,
  onClose,
  onNavigate
}) => {
  const setDeviceView = (deviceType: 'mobile' | 'tablet' | 'desktop') => {
    const iframe = document.querySelector('#fullscreen-iframe') as HTMLIFrameElement;
    if (!iframe) return;

    switch (deviceType) {
      case 'mobile':
        iframe.style.width = '375px';
        iframe.style.height = '667px';
        iframe.style.margin = '20px auto';
        iframe.style.borderRadius = '12px';
        iframe.style.border = '8px solid #333';
        iframe.style.boxShadow = '0 12px 48px rgba(0, 0, 0, 0.5)';
        break;
      case 'tablet':
        iframe.style.width = '768px';
        iframe.style.height = '1024px';
        iframe.style.margin = '20px auto';
        iframe.style.borderRadius = '8px';
        iframe.style.border = '4px solid #333';
        iframe.style.boxShadow = '0 16px 64px rgba(0, 0, 0, 0.4)';
        break;
      case 'desktop':
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.margin = '0';
        iframe.style.borderRadius = '0';
        iframe.style.border = 'none';
        iframe.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
        break;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000000',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Full-screen Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
            boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
          }}>
            <span style={{ 
              color: 'white', 
              fontSize: '16px', 
              fontWeight: 'bold'
            }}>E</span>
          </div>
          <h1 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 600,
            color: '#ffffff'
          }}>
            {selectedPage.name} - Full Review
          </h1>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Page Navigation */}
          {pages.length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '16px' }}>
              <button
                onClick={() => onNavigate('prev')}
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                ← Prev
              </button>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.7)', 
                fontSize: '12px',
                minWidth: '60px',
                textAlign: 'center'
              }}>
                {pages.findIndex(p => p.id === selectedPage.id) + 1} of {pages.length}
              </span>
              <button
                onClick={() => onNavigate('next')}
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                Next →
              </button>
            </div>
          )}
          
          {/* Device View Toggles */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '16px' }}>
            <button
              onClick={() => setDeviceView('mobile')}
              style={{
                padding: '6px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500
              }}
            >
              📱 Mobile
            </button>
            <button
              onClick={() => setDeviceView('tablet')}
              style={{
                padding: '6px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500
              }}
            >
              💻 Tablet
            </button>
            <button
              onClick={() => setDeviceView('desktop')}
              style={{
                padding: '6px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500
              }}
            >
              🖥️ Desktop
            </button>
          </div>
          
          {/* Action Buttons */}
          <button
            onClick={() => {
              const blob = new Blob([selectedPage.content], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${selectedPage.name.toLowerCase().replace(/\s+/g, '-')}.html`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#238636',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            💾 Export
          </button>
          
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            ✕ Close
          </button>
        </div>
      </div>
      
      {/* Full-screen Preview */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          backgroundColor: '#000000'
        }}
      >
        <iframe
          id="fullscreen-iframe"
          src={`data:text/html;charset=utf-8,${encodeURIComponent(selectedPage.content)}`}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            borderRadius: '0',
            backgroundColor: '#ffffff',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          title={`Full Review: ${selectedPage.name}`}
        />
      </div>
      
      {/* Keyboard Shortcut Hint */}
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: '12px',
          textAlign: 'center'
        }}
      >
        Press <kbd style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.1)', 
          padding: '2px 6px', 
          borderRadius: '4px',
          fontFamily: 'monospace'
        }}>ESC</kbd> to exit full review
      </div>
    </div>
  );
};
