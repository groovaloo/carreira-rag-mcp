# carreira-rag-mcp

Servidor **MCP** em **TypeScript** que deixa um assistente de IA (por exemplo o Claude) pesquisar nos documentos indexados pelo [carreira-rag](https://github.com/groovaloo/carreira-rag). Também funciona como comando de terminal.

```
assistente ──MCP (stdio)──> carreira-rag-mcp ──HTTP /ask──> carreira-rag (Python, ChromaDB)
```

## Usar
Precisa de Node 22 ou superior e do serviço do carreira-rag ligado (`uvicorn rag.api:app`, porta 8000; outra morada em `RAG_URL`).

Instalado a partir do [npm](https://www.npmjs.com/package/carreira-rag-mcp):

```
npx carreira-rag-mcp pesquisar "Que experiência há com Docker?"
claude mcp add carreira-rag -- npx -y carreira-rag-mcp
```

A partir do código:

```
npm ci
npm run build
node dist/src/cli.js pesquisar "Que experiência há com Docker?"
claude mcp add carreira-rag -- node /caminho/absoluto/dist/src/cli.js
```

## O que há aqui
- Uma ferramenta, `pesquisar_documentos`, só de leitura, com os argumentos validados (zod).
- A resposta do serviço é validada antes de ser usada; se o serviço estiver em baixo, o assistente recebe um erro legível.
- Testes (`npm test`), incluindo um cliente MCP ligado ao servidor em memória, e CI no GitHub Actions.

Feito com ajuda do Claude.

## English
An MCP server and CLI in TypeScript that lets an AI assistant search documents indexed by carreira-rag. One read-only tool, validated input and output, readable errors, tests and CI. Built with help from Claude.
