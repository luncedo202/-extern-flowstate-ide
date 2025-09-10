// Test script to verify IPC handlers work
console.log('Testing IPC handlers...');

// Test code for generating backend
const testCode = `const express = require('express');
const app = express();
const PORT = 4000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Hello from generated backend!' });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`;

// This would be called by the React app via IPC
const testData = {
  code: testCode,
  filename: 'test-generated-server.js'
};

console.log('Test data prepared:', testData.filename);
