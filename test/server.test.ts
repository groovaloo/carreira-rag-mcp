import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { formatar, pesquisar } from "../src/rag.js";
import { criarServidor } from "../src/server.js";

const EXEMPLO = [{ fonte: "a.md", secao: "Intro", similaridade: 0.9, texto: "Usa Python." }];

async function ligar(procurar: typeof pesquisar) {
  const [doCliente, doServidor] = InMemoryTransport.createLinkedPair();
  const cliente = new Client({ name: "teste", version: "0" });
  await Promise.all([criarServidor(procurar).connect(doServidor), cliente.connect(doCliente)]);
  return cliente;
}

test("o cliente HTTP constrói o pedido e valida a resposta", async () => {
  let visto = "";
  const falso = (async (url: URL) => {
    visto = String(url);
    return Response.json({ resultados: EXEMPLO });
  }) as unknown as typeof fetch;
  assert.deepEqual(await pesquisar("o quê?", 2, "http://x", falso), EXEMPLO);
  assert.equal(visto, "http://x/ask?q=o+qu%C3%AA%3F&k=2");
});

test("resposta com formato errado é recusada", async () => {
  const falso = (async () => Response.json({ outra: 1 })) as unknown as typeof fetch;
  await assert.rejects(pesquisar("a", 1, "http://x", falso));
});

test("formatar sem resultados", () => assert.equal(formatar([]), "Sem resultados."));

test("a ferramenta MCP devolve os excertos com a fonte", async () => {
  const cliente = await ligar(async () => EXEMPLO);
  assert.equal((await cliente.listTools()).tools[0]?.name, "pesquisar_documentos");
  const r = await cliente.callTool({ name: "pesquisar_documentos", arguments: { pergunta: "Python" } });
  assert.match(JSON.stringify(r.content), /a\.md › Intro/);
  await cliente.close();
});

test("serviço em baixo dá erro legível e não rebenta", async () => {
  const cliente = await ligar(async () => {
    throw new Error("não consegui falar com o carreira-rag");
  });
  const r = await cliente.callTool({ name: "pesquisar_documentos", arguments: { pergunta: "x" } });
  assert.equal(r.isError, true);
  await cliente.close();
});
