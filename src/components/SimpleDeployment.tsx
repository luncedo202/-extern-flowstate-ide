import React, { useState } from 'react';
import { DeploymentService, DeploymentConfig, DeploymentResult } from '../services/deployment';

interface SimpleDeploymentProps {
  htmlContent: string;
  onDeploymentComplete?: (url: string) => void;
}

export const SimpleDeployment: React.FC<SimpleDeploymentProps> = ({ 
  htmlContent, 
  onDeploymentComplete 
}) => {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | null>(null);
  const [siteName, setSiteName] = useState('');

  const generateSiteName = () => {
    const adjectives = ['awesome', 'amazing', 'fantastic', 'brilliant', 'creative', 'innovative'];
    const nouns = ['site', 'app', 'project', 'website', 'creation', 'build'];
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const number = Math.floor(Math.random() * 1000);
    
    const name = `${adjective}-${noun}-${number}`;
    setSiteName(name);
    return name;
  };

  const deployToSurge = async () => {
    if (!htmlContent.trim()) {
      setDeploymentResult({
        success: false,
        error: 'No content to deploy. Generate some content in the chat first!',
        provider: 'Surge'
      });
      return;
    }

    setIsDeploying(true);
    setDeploymentResult(null);

    try {
      const config: DeploymentConfig = {
        siteName: siteName || generateSiteName(),
        pages: [
          {
            name: 'Home',
            content: htmlContent
          }
        ]
      };

      const result = await DeploymentService.deployToSurge(config);
      setDeploymentResult(result);

      if (result.success && result.url && onDeploymentComplete) {
        onDeploymentComplete(result.url);
      }
    } catch (error) {
      setDeploymentResult({
        success: false,
        error: error instanceof Error ? error.message : 'Deployment failed',
        provider: 'Surge'
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const downloadHtml = async () => {
    if (!htmlContent.trim()) {
      setDeploymentResult({
        success: false,
        error: 'No content to download. Generate some content in the chat first!',
        provider: 'Download'
      });
      return;
    }

    try {
      const config: DeploymentConfig = {
        siteName: siteName || 'my-website',
        pages: [
          {
            name: 'Home',
            content: htmlContent
          }
        ]
      };

      const result = await DeploymentService.downloadAsZip(config);
      setDeploymentResult(result);
    } catch (error) {
      setDeploymentResult({
        success: false,
        error: error instanceof Error ? error.message : 'Download failed',
        provider: 'Download'
      });
    }
  };

  return (
    <div style={{ 
      padding: 16, 
      background: '#f8f9fa', 
      borderRadius: 8, 
      margin: '16px 0',
      border: '1px solid #e9ecef'
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600 }}>
        🚀 Deploy Your Website
      </h3>

      {/* Site Name Input */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', marginBottom: 4, fontSize: 14, fontWeight: 500 }}>
          Site Name (optional):
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="awesome-site-123"
            style={{ 
              flex: 1,
              padding: 8, 
              borderRadius: 4, 
              border: '1px solid #ddd',
              fontSize: 14
            }}
          />
          <button
            onClick={generateSiteName}
            style={{
              padding: '8px 12px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 12
            }}
          >
            🎲 Random
          </button>
        </div>
        <small style={{ color: '#666', fontSize: 12 }}>
          Will be deployed to: {siteName || 'random-name'}.surge.sh
        </small>
      </div>

      {/* Deployment Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          onClick={deployToSurge}
          disabled={isDeploying}
          style={{
            flex: 1,
            padding: '10px 16px',
            backgroundColor: isDeploying ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: isDeploying ? 'not-allowed' : 'pointer',
            fontSize: 14,
            fontWeight: 500
          }}
        >
          {isDeploying ? '🔄 Deploying...' : '🌐 Deploy to Surge.sh'}
        </button>

        <button
          onClick={downloadHtml}
          style={{
            flex: 1,
            padding: '10px 16px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 500
          }}
        >
          📁 Download ZIP
        </button>
      </div>

      {/* Deployment Status */}
      {deploymentResult && (
        <div style={{ 
          padding: 12, 
          backgroundColor: deploymentResult.success ? '#d4edda' : '#f8d7da',
          border: `1px solid ${deploymentResult.success ? '#c3e6cb' : '#f5c6cb'}`,
          borderRadius: 4,
          fontSize: 14,
          marginBottom: deploymentResult.success && deploymentResult.url ? 8 : 0
        }}>
          {deploymentResult.success ? (
            <div>
              ✅ {deploymentResult.provider === 'Download' ? 'Download started!' : 'Deployed successfully!'}
            </div>
          ) : (
            <div>❌ {deploymentResult.error}</div>
          )}
        </div>
      )}

      {/* Deployed URL */}
      {deploymentResult && deploymentResult.success && deploymentResult.url && (
        <div style={{
          padding: 12,
          backgroundColor: 'white',
          border: '1px solid #007bff',
          borderRadius: 4,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
            Your website is live at:
          </div>
          <a 
            href={deploymentResult.url} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              color: '#007bff', 
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 500,
              wordBreak: 'break-all'
            }}
          >
            🔗 {deploymentResult.url}
          </a>
        </div>
      )}

      {/* Info */}
      <div style={{ 
        marginTop: 12, 
        padding: 8, 
        backgroundColor: '#e3f2fd', 
        borderRadius: 4, 
        fontSize: 12, 
        color: '#1565c0' 
      }}>
        💡 Surge.sh deploys static websites instantly. No signup required!
      </div>
    </div>
  );
};
