/**
 * Simple Express backend that accepts essay text and returns analysis.
 * It calls analyze.py (a Python script that uses llama-cpp-python) to generate analysis.
 * If analyze.py or a model isn't available, it returns a demo/mock response.
 */
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json({limit: '2mb'}));

app.post('/api/analyze', async (req, res) => {
  const { essay, mode } = req.body;
  if (!essay) return res.status(400).json({ error: 'essay is required' });

  // Try the enhanced model server first
  const modelServer = spawn('python', [path.join(__dirname, 'model_server.py')], { env: process.env });
  let stdout = '';
  let stderr = '';

  modelServer.stdin.write(JSON.stringify({ essay, mode: mode || 'auto' }));
  modelServer.stdin.end();

  modelServer.stdout.on('data', (data) => { stdout += data.toString(); });
  modelServer.stderr.on('data', (data) => { stderr += data.toString(); });

  modelServer.on('close', (code) => {
    if (stdout) {
      try {
        const obj = JSON.parse(stdout);
        return res.json(obj);
      } catch (e) {
        console.log('Model server failed, trying original analyzer...');
        // Fall back to original analyze.py
        const py = spawn('python', [path.join(__dirname, 'analyze.py')], { env: process.env });
        let pyStdout = '';
        let pyStderr = '';

        py.stdin.write(JSON.stringify({ essay, mode: mode || 'auto' }));
        py.stdin.end();

        py.stdout.on('data', (data) => { pyStdout += data.toString(); });
        py.stderr.on('data', (data) => { pyStderr += data.toString(); });

        py.on('close', (pyCode) => {
          if (pyStdout) {
            try {
              const pyObj = JSON.parse(pyStdout);
              return res.json(pyObj);
            } catch (pyE) {
              return res.status(500).json({ error: 'Invalid JSON from analyzer', raw: pyStdout, stderr: pyStderr });
            }
          } else {
            // Final fallback demo response
            return res.json({
              model: null,
              demo: true,
              grammar: [
                { issue: "Its -> It's", suggestion: "Change 'Its' to 'It's' when meaning 'It is'." }
              ],
              structure: [
                { issue: "Weak thesis", suggestion: "Make the thesis statement more specific and place it at the end of the introduction." }
              ],
              tone: [
                { issue: "Informal contractions", suggestion: "Avoid contractions in academic essays (e.g., use 'do not' instead of 'don't')." }
              ],
              score: 72
            });
          }
        });
      }
    } else {
      // Model server failed, try original analyzer
      console.log('Model server failed, trying original analyzer...');
      const py = spawn('python', [path.join(__dirname, 'analyze.py')], { env: process.env });
      let pyStdout = '';
      let pyStderr = '';

      py.stdin.write(JSON.stringify({ essay, mode: mode || 'auto' }));
      py.stdin.end();

      py.stdout.on('data', (data) => { pyStdout += data.toString(); });
      py.stderr.on('data', (data) => { pyStderr += data.toString(); });

      py.on('close', (pyCode) => {
        if (pyStdout) {
          try {
            const pyObj = JSON.parse(pyStdout);
            return res.json(pyObj);
          } catch (pyE) {
            return res.status(500).json({ error: 'Invalid JSON from analyzer', raw: pyStdout, stderr: pyStderr });
          }
        } else {
          // Final fallback demo response
          return res.json({
            model: null,
            demo: true,
            grammar: [
              { issue: "Its -> It's", suggestion: "Change 'Its' to 'It's' when meaning 'It is'." }
            ],
            structure: [
              { issue: "Weak thesis", suggestion: "Make the thesis statement more specific and place it at the end of the introduction." }
            ],
            tone: [
              { issue: "Informal contractions", suggestion: "Avoid contractions in academic essays (e.g., use 'do not' instead of 'don't')." }
            ],
            score: 72
          });
        }
      });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Essay Feedback backend running on http://localhost:${PORT}`);
});
