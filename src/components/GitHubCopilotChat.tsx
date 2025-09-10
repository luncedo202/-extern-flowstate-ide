import React, { useState, useRef, useEffect } from 'react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  imageData?: {
    url: string;
    alt: string;
    thumbnail?: string;
  };
}


export interface GitHubCopilotChatProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string, imageData?: { url: string; alt: string; thumbnail?: string }) => void;
  mode?: 'create' | 'edit';
  isGenerating?: boolean;
  generationStatus?: string;
  abortController?: AbortController | null;
}

export const GitHubCopilotChat: React.FC<GitHubCopilotChatProps> = ({
  chatHistory,
  onSendMessage,
  mode = 'create',
  isGenerating = false,
  generationStatus = '',
  abortController = null
}) => {

  const [message, setMessage] = useState('');
  const [draggedImage, setDraggedImage] = useState<{ url: string; alt: string; thumbnail?: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isGenerating) {
      onSendMessage(message.trim(), draggedImage || undefined);
      setMessage('');
      setDraggedImage(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const url = e.dataTransfer.getData('image-url') || e.dataTransfer.getData('text/plain');
    if (url && url.startsWith('http')) {
      setDraggedImage({ url, alt: 'Dropped image' });
    }
    // For file uploads, you could add logic here
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  return (
    <div style={{ position: 'relative', height: '100%', background: '#23272f', borderRadius: 16, boxShadow: '0 2px 16px #23272f22', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Branding header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 20px 12px 20px', borderBottom: '1px solid #2d3340', background: '#23272f' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#7f9cf5,#22d3ee,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: 18, boxShadow: '0 2px 8px #7f9cf522' }}>E</div>
        <span style={{ fontWeight: 700, fontSize: 18, color: '#fff', letterSpacing: 1 }}>Extern Flowstate</span>
        <span style={{ fontWeight: 500, fontSize: 13, color: '#7f9cf5', marginLeft: 'auto' }}>Copilot Chat</span>
      </div>

      {/* Drag overlay */}
      {isDragOver && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(127,156,245,0.12)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'bounce 1s infinite' }}>🤖💬</div>
          <div style={{ fontSize: '20px', fontWeight: 600, color: '#0969da', textAlign: 'center' }}>Drop image here to discuss with AI</div>
          <div style={{ fontSize: '14px', color: '#7d8590', textAlign: 'center', marginTop: '8px' }}>The AI will help you incorporate this image into your website</div>
        </div>
      )}

      {/* Chat messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px 0 20px', background: '#23272f' }}>
        {chatHistory.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#7d8590', fontSize: 15, marginTop: 32 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
            <div>Ready to help you build!</div>
          </div>
        ) : (
          chatHistory.map((msg: ChatMessage) => (
            <div key={msg.id} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 18,
            }}>
              <div style={{
                background: msg.role === 'user' ? 'linear-gradient(135deg,#7f9cf5,#22d3ee)' : '#23272f',
                color: msg.role === 'user' ? '#fff' : '#e5e7eb',
                borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                padding: '12px 18px',
                fontSize: 15,
                boxShadow: msg.role === 'user' ? '0 2px 8px #7f9cf522' : '0 1px 4px #0001',
                maxWidth: '80%',
                minWidth: 80,
                wordBreak: 'break-word',
                whiteSpace: 'pre-line',
                position: 'relative',
              }}>
                {msg.content}
                {msg.imageData && msg.imageData.url && (
                  <img src={msg.imageData.url} alt={msg.imageData.alt} style={{ maxWidth: 120, maxHeight: 80, borderRadius: 8, marginTop: 8, boxShadow: '0 2px 8px #7f9cf522' }} />
                )}
              </div>
              <span style={{ fontSize: 11, color: '#7d8590', marginTop: 4, marginLeft: msg.role === 'user' ? 0 : 8 }}>{msg.timestamp.toLocaleTimeString()}</span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Streaming indicator */}
      {isGenerating && (
        <div style={{ textAlign: 'center', color: '#7f9cf5', fontSize: 13, margin: '8px 0' }}>
          <span className="extern-flowstate-streaming">
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#7f9cf5', margin: '0 2px', animation: 'streamDot 1.2s infinite alternate' }} />
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#7f9cf5', margin: '0 2px', animation: 'streamDot 1.2s 0.4s infinite alternate' }} />
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#7f9cf5', margin: '0 2px', animation: 'streamDot 1.2s 0.8s infinite alternate' }} />
            <span style={{ marginLeft: 8 }}>{generationStatus || 'Streaming...'}</span>
          </span>
        </div>
      )}

      {/* Input form */}
      <div style={{ position: 'sticky', bottom: 0, background: '#23272f', zIndex: 2, borderTop: '1px solid #2d3340', padding: '0 0 8px 0' }}>
        {draggedImage && (
          <div style={{ display: 'flex', alignItems: 'center', padding: '8px 20px 0 20px' }}>
            <img src={draggedImage.url} alt={draggedImage.alt} style={{ maxWidth: 64, maxHeight: 64, borderRadius: 8, border: '1.5px solid #7f9cf5', background: '#fff', marginRight: 8 }} />
            <button type="button" onClick={() => setDraggedImage(null)} style={{ background: '#23272f', border: '1.5px solid #7f9cf5', borderRadius: '50%', width: 22, height: 22, fontSize: 14, color: '#7f9cf5', cursor: 'pointer', lineHeight: 1, padding: 0 }}>×</button>
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px 10px 20px', background: '#23272f' }}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragLeave={handleDragLeave}
        >
          {isGenerating && (
            <button
              type="button"
              onClick={() => abortController && abortController.abort()}
              style={{
                background: '#f87171',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '12px 22px',
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
                marginRight: 8
              }}
            >
              Stop
            </button>
          )}
          <input
            type="text"
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder={isGenerating ? 'AI is thinking...' : 'Type your message...'}
            disabled={isGenerating}
            style={{ flex: 1, padding: '12px 14px', borderRadius: 8, border: '1.5px solid #7f9cf5', fontSize: 15, background: '#23272f', color: '#fff', outline: isDragOver ? '2px solid #7f9cf5' : undefined }}
          />
          <button type="submit" disabled={isGenerating || !message.trim()} style={{ background: '#7f9cf5', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 22px', fontWeight: 600, fontSize: 15, cursor: isGenerating ? 'not-allowed' : 'pointer', opacity: isGenerating ? 0.7 : 1, boxShadow: '0 2px 8px #7f9cf522' }}>Send</button>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes streamDot {
          0% { opacity: 0.2; transform: scale(0.8); }
          100% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default GitHubCopilotChat;
