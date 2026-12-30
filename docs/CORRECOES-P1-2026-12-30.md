# Correções P1 e métricas V2 — 30/12/2026

**Resultado: as cinco correções P1 e a operação V2 pedida foram implementadas e aprovadas nos testes sintéticos executados.** O DELETE de account user foi posteriormente implementado com `user_id` confirmado no controller oficial, confirmação MCP local e resultado sem alegação de remoção; evidências atualizadas estão em `CORRECOES-P2-P3-2026-12-30.md`. A rota de mensagens sem versão é não aplicável a v4.21.0 porque não existe nas rotas oficiais.

## Evidências por correção

1. **Dotenv e stdout MCP — aprovada.** `src/services/environment.ts:3-5` chama `dotenv.config({ quiet: true })`; `src/index.ts:30-33` carrega o ambiente e inicializa o cliente antes de ligar stdio. Executei o servidor compilado num cwd temporário, sem ficheiro de ambiente, com valores sintéticos e pedido MCP `initialize`: stdout teve exatamente uma linha, JSON-RPC válido com id 1; logs permaneceram em stderr. Nenhuma instância Chatwoot foi iniciada.

2. **Credencial Platform e DELETE de account user — aprovada.** `src/services/runtime-config.ts:6-30` inclui `CHATWOOT_PLATFORM_APP_TOKEN` no config usado pela entrada real (`src/index.ts:33`). Teste mockado executou `chatwoot_platform_create_a_user` e verificou rota, Bearer sintético separado e ausência do token Application. A operação DELETE exige `user_id` positivo e confirmação, usa apenas o cliente Platform e informa `deletion_confirmed: false` mesmo em 200; testes cobrem ausência do ID sem chamada, 200/401/404/500 e transporte sintético. A extensão e evidência oficial estão documentadas no relatório P2/P3 e no guia da operação.

3. **Erros MCP e redação — aprovada para handlers registados.** `src/tools/with-mcp-error-flag.ts:7-26` envolve as quatro ferramentas originais e todos os registos adicionais em `src/index.ts` e `src/tools/register-additional-tools.ts:423-432`; resultados de erro recebem `isError: true`, e exceções não tratadas tornam-se mensagem genérica. `src/services/error-handler.ts:35-47` e `src/services/chatwoot-auth.ts:41-43` já não copiam mensagens/corpos arbitrários que possam conter segredos. Testes verificam chamada MCP destrutiva que recebe HTTP 500 vazio, exceção sintética com token falso e erro de autenticação com corpo sintético sensível.

4. **CSV V2 — aprovada.** `src/tools/reports/downloadconversationsummary/index.ts:20-39` usa `parseAs: "text"`. O teste `test/reports/csv-transport.test.ts` passa pelo `openapi-fetch` real do pacote e por uma resposta Fetch sintética `text/csv`; confirma texto CSV e `structuredContent` corretos.

5. **HTTP não-ok vazio/falsy e sucesso falso — aprovada.** `src/services/chatwoot-client.ts:33-54` verifica `response.ok` no middleware partilhado e converte qualquer corpo de erro não-ok em objeto JSON genérico, sem repassar o corpo upstream. O middleware é aplicado às instâncias Application, Client e Platform (`:65`, `:165-181`). Testes cobrem DELETE 500 vazio, POST 422 `false`, GET 403 `null`, 401 com texto secreto e DELETE 204; uma chamada MCP real sobre mock de DELETE 500 não devolve sucesso e inclui `isError: true`. O tratamento 204 permanece bem-sucedido.

6. **Métricas V2 de agente — aprovada.** Nova ferramenta `chatwoot_get_agent_conversation_metrics` em `src/tools/reports/get-agent-conversation-metrics/index.ts:7-41`: exige `type="agent"`, aceita `user_id` opcional e usa a rota literal com barra final. Testes verificam query, path e array de métricas; a ferramenta aparece em `tools/list`. A ferramenta existente de métricas por conta e a rota sem barra mantêm o contrato `type="account"` e resposta objeto. A matriz e os guias foram atualizados.

## Validação executada

- `npm run build` — passou (TypeScript, código de saída 0).
- Vitest mockado e isolado — **38 ficheiros, 210 testes passaram**. O processo foi iniciado com `DOTENV_CONFIG_PATH=<isolated-directory>/absent.env`, `DOTENV_CONFIG_QUIET=true` e variáveis Chatwoot removidas, para impedir leitura de `.env` do pacote. O teste `test/chatwoot-client.test.ts` foi excluído deliberadamente porque usa `CHATWOOT_BASE_URL`/token e pode contactar uma instância real.
- Smoke de stdio — processo compilado, credenciais e host sintéticos, sem pedidos HTTP; uma resposta `initialize` JSON-RPC em stdout e saída 0.
- TDD observável: os testes iniciais falharam quando a operação V2/normalização ainda faltavam; a regressão de redação para um erro não-`Error` também falhou antes de generalizar a mensagem. As execuções finais acima passaram.

## Limites

Não foi feita chamada de rede à API nem testada compatibilidade com instância real. Não foi executado o teste de integração real citado acima. Os testes provam contratos locais e transporte com `Response` sintética, não comportamento interno do servidor Chatwoot. As restantes limitações/parciais descritas no relatório técnico continuam fora do escopo autorizado; a classificação de cobertura da matriz não substitui a revisão mais ampla. Não foram alteradas configurações privadas, dependências, aplicações, repositório raiz, nem foram feitos commit/push/deploy.
