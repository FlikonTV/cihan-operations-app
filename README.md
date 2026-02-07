# cihan-operations-app

Operations app for running Claude Opus 4.6 via the Anthropic API.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Set your Anthropic API key:

```bash
export ANTHROPIC_API_KEY=your-api-key-here
```

Or copy `.env.example` to `.env` and fill in your key.

## Usage

### Single prompt

```bash
npm start -- "What is the capital of France?"
```

### Interactive conversation

```bash
npm run run-model
```

This starts an interactive chat session with Opus 4.6. Type `exit` to quit.

### Single prompt (direct)

```bash
node src/run-model.js "Explain quantum computing in simple terms"
```

## API

```js
const { runModel } = require("./src/run-model");

const response = await runModel("Hello!", {
  maxTokens: 4096,
  systemPrompt: "You are a helpful assistant.",
  stream: true,
});
```
