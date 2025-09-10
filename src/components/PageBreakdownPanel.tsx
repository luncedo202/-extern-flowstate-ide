import React, { useState } from 'react';

export interface Page {
  name: string;
  status: 'pending' | 'building' | 'done' | 'error';
  html?: string;
}

interface PageBreakdownPanelProps {
  onBuildPage: (page: Page) => Promise<string>;
}

const PageBreakdownPanel: React.FC<PageBreakdownPanelProps> = ({ onBuildPage }) => {
  const [projectDesc, setProjectDesc] = useState('');
  const [pages, setPages] = useState<Page[]>([]);
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [error, setError] = useState('');

  const handleBreakdown = async () => {
    setIsBreakingDown(true);
    setError('');
    try {
      // Call AI to break down into pages
      const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer sk-6d1f6d7dc1994b629359c711f427be47`,
        },
        body: JSON.stringify({
          model: "deepseek-reasoner",
          messages: [
            {
              role: "system",
              content: "You are an expert web developer and project manager. Given the following website description, return a concise list of the actual web pages that should be built (e.g. Home, About, Contact, Products, Cart). Only return the list of page names, no explanations.",
            },
            {
              role: "user",
              content: projectDesc,
            },
          ],
          max_tokens: 512,
          temperature: 0.3,
          stream: false,
        }),
      });
      const data = await response.json();
      let raw = data.choices?.[0]?.message?.content || "";
      let pageList = raw.split(/\r?\n|\d+\. /).map((t: string) => t.trim()).filter((t: string) => t.length > 0);
      setPages(pageList.map((name: string) => ({ name, status: 'pending' })));
    } catch (e) {
      setError('Failed to break down pages.');
    }
    setIsBreakingDown(false);
  };

  const handleBuild = async (page: Page) => {
    setPages(prev => prev.map(p => p.name === page.name ? { ...p, status: 'building' } : p));
    try {
      const html = await onBuildPage(page);
      setPages(prev => prev.map(p => p.name === page.name ? { ...p, status: 'done', html } : p));
    } catch {
      setPages(prev => prev.map(p => p.name === page.name ? { ...p, status: 'error' } : p));
    }
  };

  return (
    <div style={{ padding: 16, color: '#a0aec0', fontSize: 15 }}>
      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12, color: '#fff' }}>Website Description</div>
      <textarea
        placeholder="Describe your website (e.g. 'Online store with cart and contact page')"
        value={projectDesc}
        onChange={e => setProjectDesc(e.target.value)}
        style={{ width: '100%', minHeight: 60, borderRadius: 8, border: '1px solid #7f9cf5', padding: 8, fontSize: 15, marginBottom: 12, resize: 'vertical', color: '#23272f' }}
      />
      <button
        style={{ background: '#7f9cf5', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 15, boxShadow: '0 2px 8px #0002', cursor: isBreakingDown ? 'not-allowed' : 'pointer', marginBottom: 18, opacity: isBreakingDown ? 0.6 : 1 }}
        disabled={isBreakingDown || !projectDesc}
        onClick={handleBreakdown}
      >
        {isBreakingDown ? "Breaking Down..." : "Break Down Pages"}
      </button>
      {error && <div style={{ color: '#ff4f4f', marginBottom: 12 }}>{error}</div>}
      <div style={{ marginTop: 18, color: '#fff', fontSize: 15 }}>
        {pages.length === 0 ? (
          <div style={{ marginBottom: 8, fontWeight: 500 }}>Pages will appear here...</div>
        ) : (
          <div>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>Website Pages:</div>
            <ul style={{ paddingLeft: 18 }}>
              {pages.map(page => (
                <li key={page.name} style={{ marginBottom: 8, background: '#23272f', border: '1px solid #7f9cf5', borderRadius: 6, padding: '8px 10px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{page.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button
                      style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontWeight: 600, fontSize: 13, cursor: page.status === 'building' ? 'not-allowed' : 'pointer', marginLeft: 10, opacity: page.status === 'building' ? 0.6 : 1 }}
                      disabled={page.status === 'building'}
                      onClick={() => handleBuild(page)}
                    >
                      {page.status === 'building' ? 'Building...' : page.status === 'done' ? 'Done!' : page.status === 'error' ? 'Error' : 'Build'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default PageBreakdownPanel;
