# Ollama Prompt MCP

![Node.js](https://img.shields.io/badge/Node.js-ESM-339933) ![MCP](https://img.shields.io/badge/Model%20Context%20Protocol-server-blue)

An MCP server that turns JSON prompt templates into reusable prompts backed by a local Ollama model. It exposes a personalized greeting, a concept explainer, and a code review prompt.

## Features

- Loads prompt definitions from `prompts/`.
- Renders `{{variable}}` placeholders from prompt arguments.
- Sends rendered text to Ollama's local generation API.
- Keeps server diagnostics on stderr for stdio MCP clients.

## Tech stack

Node.js (ES modules), Model Context Protocol SDK, and Ollama.

## Setup

1. Install Node.js and [Ollama](https://ollama.com/), then pull a model (default: `llama3.2:3b`).
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env` and adjust the Ollama URL or model if needed. The server reads `OLLAMA_BASE_URL` and `OLLAMA_MODEL` from its environment; set them in your MCP client configuration.
4. Start Ollama and configure your MCP host to launch `node` with the absolute path to `src/server.js` and the project folder as its working directory.

## Usage

Run `npm start` to launch the stdio server from this project directory. Add JSON files with `id`, `title`, `description`, `template`, and `variables` fields to `prompts/` to add prompts. Prompt variables use `{{name}}` syntax.

## Screenshots

_Add screenshots here._


## Author

123gamal

