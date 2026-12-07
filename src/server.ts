/** Servidor MCP com uma ferramenta só de leitura: pesquisar nos documentos. */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { formatar, pesquisar } from "./rag.js";

export function criarServidor(procurar: typeof pesquisar = pesquisar): McpServer {
  const servidor = new McpServer({ name: "carreira-rag", version: "0.1.0" });
  servidor.registerTool(
    "pesquisar_documentos",
    {
      description:
        "Pesquisa por significado nos documentos sobre o percurso profissional e devolve excertos com a fonte.",
      inputSchema: {
        pergunta: z.string().trim().min(1).describe("O que procurar"),
        k: z.number().int().min(1).max(10).default(4).describe("Quantos excertos devolver"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ pergunta, k }) => {
      try {
        return { content: [{ type: "text", text: formatar(await procurar(pergunta, k)) }] };
      } catch (erro) {
        return { isError: true, content: [{ type: "text", text: (erro as Error).message }] };
      }
    },
  );
  return servidor;
}
