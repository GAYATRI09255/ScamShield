'use strict';
require('dotenv').config();
const { createApp } = require('./app');
const groq = require('./groq');
const port = Number(process.env.PORT) || 3000;
createApp().listen(port, () => {
  console.log(`ScamShield running at http://localhost:${port}`);
  console.log(groq.isConfigured() ? `AI enabled (model: ${groq.cfg().model})` : 'AI DISABLED: set GROQ_API_KEY in .env (the app falls back to local rules).');
});
