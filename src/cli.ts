#!/usr/bin/env node
/** `carreira-rag-mcp` arranca o servidor MCP (stdio); `... pesquisar "texto"` pesquisa no terminal. */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { formatar, pesquisar } from "./rag.js";
import { criarServidor } from "./server.js";

const [comando, ...resto] = process.argv.slice(2);

if (comando === undefined) {
  await criarServidor().connect(new StdioServerTransport());
} else if (comando === "pesquisar" && resto.join(" ").trim()) {
  try {
    console.log(formatar(await pesquisar(resto.join(" "))));
  } catch (erro) {
    console.error((erro as Error).message);
    process.exitCode = 1;
  }
} else {
  console.error('uso: carreira-rag-mcp [pesquisar "texto"]');
  process.exitCode = 2;
}
