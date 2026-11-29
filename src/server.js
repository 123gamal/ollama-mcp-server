#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const promptsDir = path.join(projectDir, 'prompts');
const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const defaultModel = process.env.OLLAMA_MODEL || 'llama3.2:3b';

async function sendToOllama(prompt, model = defaultModel) {
  const response = await fetch(`${ollamaBaseUrl.replace(/\/$/, '')}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false })
  });
  if (!response.ok) throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
  const result = await response.json();
  if (typeof result.response !== 'string') throw new Error('Ollama returned no response text.');
  return result.response;
}

async function loadPrompts() {
  const files = (await fs.readdir(promptsDir)).filter(file => file.endsWith('.json')).sort();
  return Promise.all(files.map(async file => JSON.parse(await fs.readFile(path.join(promptsDir, file), 'utf8'))));
}

async function main() {
  const server = new McpServer({ name: 'ollama-prompt-mcp', version: '1.0.0' });
  const prompts = await loadPrompts();
  for (const prompt of prompts) {
    const argsSchema = Object.fromEntries((prompt.variables || []).map(variable => [variable.name, z.string().describe(variable.description)]));
    server.registerPrompt(prompt.id, {
      title: prompt.title,
      description: prompt.description,
      argsSchema
    }, async args => {
      const rendered = prompt.template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(args?.[key] ?? `[${key}]`));
      const answer = await sendToOllama(rendered);
      return { messages: [
        { role: 'user', content: { type: 'text', text: rendered } },
        { role: 'assistant', content: { type: 'text', text: answer } }
      ] };
    });
    console.error(`Registered prompt: ${prompt.id}`);
  }
  await server.connect(new StdioServerTransport());
}

main().catch(error => {
  console.error('Server error:', error);
  process.exitCode = 1;
});
