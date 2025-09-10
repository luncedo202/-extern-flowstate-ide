import React, { useState } from 'react';
import { DeploymentService, DeploymentConfig, DeploymentResult } from '../services/deployment';

interface CompactDeploymentProps {
  htmlContent: string;
  onDeploymentComplete?: (url: string) => void;
  deployedUrls: string[];
}

export const CompactDeployment: React.FC<CompactDeploymentProps> = ({ 
  htmlContent, 
  onDeploymentComplete,
  deployedUrls 
}) => {
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentResult, setDeploymentResult] = useState<DeploymentResult | null>(null);
  const [siteName, setSiteName] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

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
        error: 'No content to deploy. Generate some content first!',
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
        error: 'No content to download. Generate some content first!',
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
      padding: '12px 16px', 
      background: 'linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%)', 
      borderBottom: '1px solid #dee2e6',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      flexWrap: 'wrap'
    }}>
      {/* Quick Deploy Buttons */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          onClick={deployToSurge}
          disabled={isDeploying}
          style={{
            padding: '6px 12px',
            backgroundColor: isDeploying ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: isDeploying ? 'not-allowed' : 'pointer',
            fontSize: 13,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          {isDeploying ? '⏳' : '🚀'} {isDeploying ? 'Deploying...' : 'Deploy Live'}
        </button>

        <button
          onClick={downloadHtml}
          style={{
            padding: '6px 12px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          📁 Download
        </button>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            padding: '6px 8px',
            backgroundColor: 'transparent',
            color: '#6c757d',
            border: '1px solid #dee2e6',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 12
          }}
        >
          ⚙️
        </button>
      </div>

      {/* Advanced Options (Collapsible) */}
      {showAdvanced && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="site-name"
            style={{ 
              padding: '4px 8px', 
              borderRadius: 4, 
              border: '1px solid #ddd',
              fontSize: 12,
              width: 120
            }}
          />
          <button
            onClick={generateSiteName}
            style={{
              padding: '4px 8px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 11
            }}
          >
            🎲
          </button>
          <small style={{ color: '#666', fontSize: 11 }}>
            → {siteName || 'random-name'}.surge.sh
          </small>
        </div>
      )}

      {/* Deployed URLs */}
      {deployedUrls.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          <span style={{ fontSize: 12, color: '#666' }}>Deployed:</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {deployedUrls.slice(-2).map((url, index) => (
              <a 
                key={index}
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: '#007bff', 
                  textDecoration: 'none',
                  fontSize: 11,
                  padding: '2px 6px',
                  backgroundColor: 'white',
                  borderRadius: 3,
                  border: '1px solid #dee2e6'
                }}
                title={url}
              >
                🔗 Live
              </a>
            ))}
            {deployedUrls.length > 2 && (
              <span style={{ fontSize: 11, color: '#666' }}>
                +{deployedUrls.length - 2} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Status Message */}
      {deploymentResult && (
        <div style={{ 
          fontSize: 11, 
          color: deploymentResult.success ? '#28a745' : '#dc3545',
          fontWeight: 500,
          marginLeft: deployedUrls.length === 0 ? 'auto' : 0
        }}>
          {deploymentResult.success ? '✅ Success!' : `❌ ${deploymentResult.error}`}
        </div>
      )}
    </div>
  );
};
