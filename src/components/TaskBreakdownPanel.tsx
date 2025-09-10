import React, { useState } from 'react';

export interface Task {
  id: string;
  description: string;
  status: 'idle' | 'building' | 'done' | 'error';
  output?: string;
}

interface TaskBreakdownPanelProps {
  onGenerateCode: (task: Task) => Promise<string>;
}

const TaskBreakdownPanel: React.FC<TaskBreakdownPanelProps> = ({ onGenerateCode }) => {
  const [projectDescription, setProjectDescription] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [error, setError] = useState('');

  const handleBreakdown = async () => {
    setIsBreakingDown(true);
    setError('');
    try {
      // Call AI to break down tasks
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
              content: "You are an expert project manager and web developer. Break down the following project description into a concise, actionable list of web development tasks. Only return the list of tasks, no explanations.",
            },
            {
              role: "user",
              content: projectDescription,
            },
          ],
          max_tokens: 1024,
          temperature: 0.3,
          stream: false,
        }),
      });
      const data = await response.json();
      let raw = data.choices?.[0]?.message?.content || "";
  let taskList = raw.split(/\r?\n|\d+\. /).map((t: string) => t.trim()).filter((t: string) => t.length > 0);
  setTasks(taskList.map((desc: string, idx: number) => ({ id: `${idx}`, description: desc, status: 'idle' })));
    } catch (e) {
      setError('Failed to break down tasks.');
    }
    setIsBreakingDown(false);
  };

  const handleBuildTask = async (task: Task) => {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'building' } : t));
    try {
      const output = await onGenerateCode(task);
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'done', output } : t));
    } catch {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'error' } : t));
    }
  };

  return (
    <div style={{ padding: 16, color: '#a0aec0', fontSize: 15 }}>
      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12, color: '#fff' }}>Project Description</div>
      <textarea
        placeholder="Describe what you want to build..."
        value={projectDescription}
        onChange={e => setProjectDescription(e.target.value)}
        style={{ width: '100%', minHeight: 60, borderRadius: 8, border: '1px solid #7f9cf5', padding: 8, fontSize: 15, marginBottom: 12, resize: 'vertical', color: '#23272f' }}
      />
      <button
        style={{ background: '#7f9cf5', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 15, boxShadow: '0 2px 8px #0002', cursor: isBreakingDown ? 'not-allowed' : 'pointer', marginBottom: 18, opacity: isBreakingDown ? 0.6 : 1 }}
        disabled={isBreakingDown || !projectDescription}
        onClick={handleBreakdown}
      >
        {isBreakingDown ? "Breaking Down..." : "Break Down Tasks"}
      </button>
      {error && <div style={{ color: '#ff4f4f', marginBottom: 12 }}>{error}</div>}
      <div style={{ marginTop: 18, color: '#fff', fontSize: 15 }}>
        {tasks.length === 0 ? (
          <div style={{ marginBottom: 8, fontWeight: 500 }}>Tasks will appear here...</div>
        ) : (
          <div>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>Project Tasks:</div>
            <ul style={{ paddingLeft: 18 }}>
              {tasks.map(task => (
                <li key={task.id} style={{ marginBottom: 8, background: '#23272f', border: '1px solid #7f9cf5', borderRadius: 6, padding: '8px 10px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{task.description}</span>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button
                      style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontWeight: 600, fontSize: 13, cursor: task.status === 'building' ? 'not-allowed' : 'pointer', marginLeft: 10, opacity: task.status === 'building' ? 0.6 : 1 }}
                      disabled={task.status === 'building'}
                      onClick={() => handleBuildTask(task)}
                    >
                      {task.status === 'building' ? 'Building...' : task.status === 'done' ? 'Done!' : task.status === 'error' ? 'Error' : 'Build'}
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

export default TaskBreakdownPanel;
