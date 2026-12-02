# AI provider module

The only place in the codebase that talks to an LLM or embedding provider. Everything else
imports from here, so the provider can be swapped by changing this folder only.

Planned surface (built with the study buddy feature, not before):

- `embed(texts: string[]): Promise<number[][]>`: embeddings for note chunks and questions.
- `streamAnswer(input): AsyncIterable<string>` plus final usage (tokens, cost): a streamed answer for a question.

Provider keys come from env vars, which will be added to `server/.env.example` with that feature.
