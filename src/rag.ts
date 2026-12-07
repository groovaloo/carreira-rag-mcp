/** Cliente do serviço HTTP do carreira-rag (GET /ask). */
import { z } from "zod";

const Resposta = z.object({
  resultados: z.array(
    z.object({ fonte: z.string(), secao: z.string(), similaridade: z.number(), texto: z.string() }),
  ),
});
export type Resultado = z.infer<typeof Resposta>["resultados"][number];

export const URL_PADRAO = "http://127.0.0.1:8000";

export async function pesquisar(
  pergunta: string,
  k = 4,
  base = process.env.RAG_URL ?? URL_PADRAO,
  pedir: typeof fetch = fetch,
): Promise<Resultado[]> {
  const url = new URL("/ask", base);
  url.searchParams.set("q", pergunta);
  url.searchParams.set("k", String(k));
  let r: Response;
  try {
    r = await pedir(url, { signal: AbortSignal.timeout(60_000) });
  } catch (causa) {
    throw new Error(`não consegui falar com o carreira-rag em ${base}`, { cause: causa });
  }
  if (!r.ok) throw new Error(`o carreira-rag respondeu ${r.status}`);
  return Resposta.parse(await r.json()).resultados;
}

export function formatar(resultados: Resultado[]): string {
  if (resultados.length === 0) return "Sem resultados.";
  return resultados
    .map((x, i) => `[${i + 1}] ${x.fonte} › ${x.secao || "(sem secção)"} (${x.similaridade.toFixed(2)})\n${x.texto}`)
    .join("\n\n");
}
