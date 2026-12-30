# AGENTS.md — Chatwoot MCP

## 1. Missão e âmbito

Este repositório é um servidor Model Context Protocol (MCP) que traduz operações da API do Chatwoot em ferramentas utilizáveis por agentes de IA. O objetivo é ampliar progressivamente a cobertura da API até incluir todos os endpoints públicos e documentados que sejam aplicáveis à versão do Chatwoot suportada, com o nível de autenticação correspondente.

A tarefa principal do agente é **implementar somente as operações ainda não expostas pelo MCP**, seguindo a arquitetura, as convenções e o padrão já implementados. Não reconstruir o servidor do zero, não substituir a stack, não alterar os contratos das ferramentas existentes nem introduzir uma segunda implementação da mesma operação. Correções indispensáveis para suporte a um novo endpoint devem ser pequenas, justificadas e testadas. Não desenvolver a aplicação Chatwoot nem a infraestrutura de deploy neste repositório.

Este é o fork independente [elmojerry88/chatwoot-mcp](https://github.com/elmojerry88/chatwoot-mcp), baseado no [projeto original de Hugo Blanc](https://github.com/hugoblanc/chatwoot-mcp). Preservar créditos e licença MIT. Nunca enviar alterações diretamente ao upstream.

## 2. Fontes de verdade e inventário de cobertura

- [Documentação oficial da API do Chatwoot](https://developers.chatwoot.com/api-reference/introduction): consultar o índice, a versão de destino e a página de cada operação antes de a implementar.
- `swagger.json`: especificação OpenAPI local; é a base dos tipos do cliente. Não assumir que está actualizada ou livre de inconsistências.
- `src/chatwoot-types.ts`: tipos gerados de `swagger.json`. Não editar manualmente; regenerar com `npm run generate-types` após uma revisão deliberada da especificação.
- `src/index.ts` e `src/tools/`: inventário efetivo das ferramentas registadas e respetivos métodos HTTP. O README complementa, mas não substitui o código.

Na revisão inicial do commit `76a6f35`, a especificação local tinha 82 caminhos e 131 combinações método/caminho, e havia quatro ferramentas registadas:

| Ferramenta atual | Operação HTTP |
| --- | --- |
| `chatwoot_list_conversations` | GET `/api/v1/accounts/{account_id}/conversations` |
| `chatwoot_get_conversation` | GET `/api/v1/accounts/{account_id}/conversations/{conversation_id}` |
| `chatwoot_list_messages` | GET `/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages` |
| `chatwoot_create_message` | POST `/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages` |

Este ponto de partida não equivale ao total definitivo da API: a documentação pode ter novas operações, duplicatas, métodos depreciados, diferenças de versão ou funcionalidades dependentes da edição do Chatwoot.

Antes de escrever código, auditar os endpoints por **método + caminho + família de API**, cruzando documentação, Swagger, ferramentas registadas e funções reais. Manter uma matriz de cobertura versionada (por exemplo, `docs/api-coverage.md`) com:
- família e recurso, método, caminho e referência oficial;
- nome da ferramenta MCP existente ou a criar;
- autenticação, permissões e requisitos da versão/edição;
- estado: implementado e testado, por implementar, bloqueado ou não aplicável, com motivo verificável.

Não contar ferramentas duplicadas, nem presumir cobertura só porque existe um tipo OpenAPI. Verificar discrepâncias com a documentação e, quando necessário, com uma instância de teste compatível. Não inventar rotas, respostas ou parâmetros.

## 3. Arquitetura existente e responsabilidades

A stack é Node.js (módulos ESM), TypeScript, SDK MCP, `openapi-fetch`, `openapi-typescript`, Zod, dotenv e Vitest. Preservar os imports locais com extensão `.js`, a forma de execução e as dependências existentes.

| Caminho | Responsabilidade |
| --- | --- |
| `src/index.ts` | Entrada do servidor: carrega o ambiente, valida a configuração, inicializa o cliente, cria o `McpServer`, importa e regista as ferramentas por domínio e liga o transporte stdio. Não concentrar a lógica de negócio aqui. |
| `src/constants.ts` | Constantes e enumerações partilhadas: `ResponseFormat` (markdown/json), `CHARACTER_LIMIT`, limites de paginação. Reutilizar quando forem aplicáveis. |
| `src/chatwoot-types.ts` | Tipos TypeScript gerados da especificação OpenAPI, incluindo `paths`. |
| `src/schemas/common.ts` | Schemas Zod reutilizáveis: `AccountIdSchema`, `PaginationSchema`, `ResponseFormatSchema`. Compor schemas em vez de duplicar validação. |
| `src/services/chatwoot-client.ts` | Cliente HTTP tipado via `openapi-fetch<paths>`; configuração e middleware API token/JWT; `initializeClient` e `getClient`. Centralizar aqui as chamadas e o tratamento de autenticação, sem criar clientes independentes em cada ferramenta. |
| `src/services/chatwoot-auth.ts` | Autenticação JWT via `/auth/sign_in`, extração dos cabeçalhos de autenticação e verificação de expiração. |
| `src/services/token-cache.ts` | Cache JWT com diretório/ficheiro do utilizador em modos 0700/0600, proprietário/permissões preexistentes verificados e escrita atómica. Falhar fechado se a plataforma não permitir verificar o proprietário; não expor o conteúdo do cache. |
| `src/services/output-safety.ts` | Sanitização central de credenciais em objetos, erros, URLs e strings, e limite coerente de texto/`structuredContent` no limite MCP. |
| `src/schemas/upload.ts` | Contrato de upload inline em base64 com tamanho e nome limitados; nunca resolver caminhos locais. |
| `src/services/error-handler.ts` | `handleApiError`: converte erros HTTP e de rede em mensagens úteis. Reutilizar e ampliar apenas quando necessário. |
| `src/tools/conversations.ts` | Schemas, tipos de entrada e funções de conversas. Referência para listagens, filtros, paginação e consultas individuais. |
| `src/tools/messages.ts` | Schemas, tipos e funções de mensagens. Referência para listagem, envio e nota privada. |
| `src/tools/<dominio>/<operacao>/index.ts` | Local para ferramentas novas por recurso (contactos, etiquetas, agentes, equipas, caixas de entrada, automações, relatórios, webhooks, etc.). Manter funções relacionadas no mesmo módulo; dividir apenas quando melhora a modularidade. |
| `test/chatwoot-client.test.ts` | Testes de integração do cliente: token, chamadas à API e erros de autenticação/conta. |
| `test/setup.ts`, `vitest.config.ts` | Configuração da suite Vitest e carregamento de variáveis para integração. Acrescentar testes de ferramentas por domínio. |
| `swagger.json` | Contratos HTTP OpenAPI locais. |
| `package.json`, `tsconfig.json` | Scripts, dependências, configurações de build e tipos. Não alterar por conveniência. |
| `.env.example`, `.gitignore` | Configuração de exemplo e proteção de ficheiros locais. Nunca versionar credenciais. |
| `README.md`, `LICENSE` | Instalação, configuração, catálogo público de ferramentas, créditos e licença. Atualizar a lista de ferramentas à medida que forem implementadas. |
| `dist/` | Saída gerada pelo build TypeScript; não escrever manualmente. |

## 4. Padrão obrigatório para adicionar uma ferramenta

1. Identificar a operação HTTP ainda não coberta e confirmar o contrato oficial: método, caminho, parâmetros de caminho/consulta, cabeçalhos, corpo, tipos, campos obrigatórios/opcionais, paginação e respostas. Registar o endpoint na matriz de cobertura.
2. Na subpasta da operação em `src/tools/<dominio>/<operacao>/`, exportar um schema Zod com nome `<Operacao>Schema`, usando `AccountIdSchema`, `PaginationSchema` e `ResponseFormatSchema` quando relevantes. Compor com `.extend()`/`.merge()`, terminar com `.strict()` quando apropriado e inferir o tipo com `z.infer<typeof ...>`. Incluir descrições e validações conforme a API. Não impor parâmetros de uma família de API a outra.
3. Exportar uma função assíncrona camelCase com entrada tipada. Seguir o padrão de `listConversations`, `getConversation`, `listMessages` e `createMessage`: obter `getClient()`, executar o método tipado sobre o caminho OpenAPI, separar `params.path`, `params.query` e `body`, verificar `data`, `error` e `response`, e tratar exceções usando `handleApiError`. Evitar novos `as any`; usar os tipos gerados. Respostas sem conteúdo (por exemplo, 204) exigem tratamento explícito, não devem ser falsamente classificadas como erro.
4. Normalizar o resultado para dados úteis, tipados e estruturados. Retornar `content: [{ type: "text", text: ... }]` e `structuredContent` conforme as ferramentas existentes. Onde fizer sentido, oferecer markdown legível e JSON estável via `ResponseFormat`. O wrapper MCP aplica a mesma política de redação e limite de caracteres aos dois campos, com metadados explícitos quando a estrutura é truncada. Respeitar paginação e não despejar segredos ou dados de outros clientes.
5. Importar schema e função em `src/index.ts` e chamar `server.registerTool` segundo a estrutura existente. Nome único `chatwoot_<verbo>_<recurso>` em snake_case; em colisão, diferenciar as famílias de API sem renomear ferramentas existentes. Manter nomes técnicos e descrições em inglês, com título, finalidade, argumentos, retorno e exemplos desenvolvidos a partir do contrato real.
6. Declarar explicitamente as anotações MCP: `readOnlyHint`, `destructiveHint`, `idempotentHint` e `openWorldHint`. Consultas são apenas leitura quando não modificam estado; não tratar updates, envio de mensagens, eliminação, mudanças de permissões ou operações administrativas como consultas. Idempotência só quando demonstrada pela semântica da operação. As anotações não substituem autorização real.
7. Criar testes por domínio, atualizar README e matriz de cobertura. Verificar que a ferramenta aparece em `tools/list` e que uma chamada de teste percorre exatamente o método e o caminho esperados.

### Exemplo de organização para novos domínios

Usar `src/tools/contacts/`, `src/tools/inboxes/`, `src/tools/teams/` e as restantes pastas de domínio preparadas, com um guia AGENTS.md e subpastas de cada operação. Os ficheiros vazios são destinos de implementação; os dois ficheiros originais permanecem intactos. Se partir um módulo for necessário, manter a interface pública. Extrair helpers comuns apenas após identificar duplicação real. O ficheiro de entrada continua a registar ferramentas, e os módulos de domínio continuam responsáveis pelos respectivos schemas e funções.

## 5. Famílias da API e autenticação

A documentação oficial distingue:
- **Application API:** funções de agentes/admin de uma conta, com token de acesso do utilizador. Começar pelas operações ausentes desta família; reutilizar o cliente existente.
- **Client API:** interface de chat do cliente, com identificadores de inbox/contacto. Tratar como âmbito e identidade distintos; não usar token privilegiado por defeito nem revelar conversas de outro contacto.
- **Platform API:** administração de instalações self-hosted/managed, com credenciais próprias da Platform App e acesso limitado aos recursos permitidos. Não assumir que o token de utilizador ou JWT existente tem privilégios administrativos; manter configuração e ativação explícitas e separadas quando necessário.

A meta abrange todas as famílias documentadas, mas cada ferramenta deve ser implementada com autenticação apropriada e ficar indisponível de forma segura se a instância, edição ou credencial não suportar essa operação. Distinguir integração disponível de operação efetivamente validada. Não alargar permissões de credenciais existentes, não contornar controlos de acesso, não adicionar credenciais aos parâmetros livremente fornecidos pelos agentes. Preservar o transporte stdio e preferir logging em stderr (`console.error`), sem poluir stdout com logs.

O `openapi-fetch` define JSON para objetos, gera o boundary multipart para `FormData` e aceita form-urlencoded através de serializador localizado. Uploads MCP aceitam apenas base64 inline validado, sem leitura de caminhos. Nunca aceitar destinos HTTP arbitrários fornecidos pelo agente em lugar dos caminhos documentados. A URL da instância e os segredos devem permanecer em configuração segura. Não ler, imprimir, transmitir nem adicionar ao Git tokens, passwords, ficheiros `.env`, caches JWT ou dados reais de clientes.

## 6. Ordem de trabalho

1. Inventariar e validar todas as operações da versão escolhida.
2. Completar, por pequenos lotes, conversas e mensagens (incluindo operações ausentes), depois contactos e etiquetas, agentes, equipas, inboxes, atributos, respostas rápidas, filtros, automações, integrações, webhooks, help center, perfil, relatórios e demais grupos oficiais. Ajustar a ordem conforme o inventário atualizado.
3. Completar Client API e Platform API em lotes próprios, com os respetivos requisitos e testes de identidade, isolamento e permissões. Priorizar o suporte real em vez de uma contagem de ferramentas.
4. Manter o catálogo de cobertura e o README coerentes em cada lote. A API pode evoluir: reavaliar a fonte oficial antes de concluir que não existem mais lacunas.

## 7. Validação e definição de concluído

Comandos existentes:
```sh
npm install
npm run generate-types # apenas quando swagger.json mudar
npm run build
npm test
npm run dev
```

Usar uma versão do Node compatível com as dependências e respeitar o gerenciador e scripts do projeto. Verificar os requisitos da suite existente: os testes de integração do cliente precisam de `CHATWOOT_BASE_URL` e `CHATWOOT_API_TOKEN` e assumem atualmente uma conta de teste. Não executar testes de envio, edição, eliminação ou administração contra uma instância real com dados de clientes. Usar mocks/fixtures e, quando autorizado, uma instância de desenvolvimento descartável com credenciais limitadas. Não mascarar falhas, nem remover testes que falhem.

Para cada ferramenta nova:
- schema: campos obrigatórios, opcionais, tipos, enums, limites e entradas inválidas;
- contrato HTTP: método, rota, path/query/body, resposta normal, vazia, 4xx/5xx e erros de rede;
- saída MCP: estrutura e formatos válidos, mensagens úteis e anotações corretas;
- autenticação, isolamento entre contas/identidades e ausência de efeitos laterais inesperados;
- registo MCP e descoberta, sem regressões nas quatro ferramentas originais.

Um lote só fica concluído se o build compilar, os testes relevantes passarem, a matriz indicar a cobertura validada e a documentação estiver actualizada. Se testes de integração não puderem correr, indicar explicitamente o bloqueio e não afirmar que o endpoint funciona em produção. Não declarar cobertura completa enquanto houver endpoints documentados ausentes, divergências por resolver ou requisitos sem validação.

## 8. Fluxo Git

Trabalhar neste fork, em branches de desenvolvimento pequenas e específicas por domínio. Antes de iniciar, verificar branch e alterações existentes. Não sobrescrever trabalho alheio. Usar commits focados, preservar histórico, atribuição e licença. Revisar os diffs e executar as verificações antes de enviar qualquer branch; não publicar pacotes npm, releases ou fazer merge na main como consequência automática de adicionar ferramentas. Limitar estas alterações ao projeto MCP, sem incluir configurações ou segredos da aplicação Chatwoot.


## 9. Organização de contexto e versão de destino (30/12/2026)

A documentação detalhada está em [src/tools/AGENTS.md](src/tools/AGENTS.md). O release alvo é Chatwoot v4.21.0; usar V1 e V2 conforme cada operação oficial. O snapshot local `swagger.json` corresponde byte a byte ao Swagger oficial verificado e os tipos foram regenerados. O inventário tem 166 operações Swagger em 32 módulos; 161 ferramentas adicionadas às quatro originais estão registadas, incluindo a operação V2 de métricas de agente. Há 165 operações implementadas, uma não aplicável e zero bloqueadas: o DELETE de account user exige `user_id` positivo, seletor confirmado no controller e omitido pelo Swagger, mais confirmação MCP local; a rota de mensagens sem versão não existe nas rotas oficiais v4.21.0 e não é duplicada como V1. Um HTTP 200 no DELETE não prova que a associação existia ou foi removida. A barra final V2 tem contrato de métricas por agente próprio e não é alias da métrica de conta. As sete diferenças de assinatura entre o Swagger do fork e v4.21.0 continuam documentadas na tabela de correspondências. As quatro ferramentas originais mantêm nomes e campos anteriores; os parâmetros e campos adicionais expostos são os opcionais documentados no Swagger, além da extensão de DELETE validada pelo controller.

**Estado validado em 30/12/2026.** As 11 operações antes parciais foram completadas com parâmetros/campos documentados, upload multipart a partir de bytes inline e limites/sanitização centrais. O DELETE de account user foi implementado com `user_id` confirmado pelo controller oficial, confirmação semântica local e resultado que não afirma remoção com base apenas no HTTP 200. A rota de mensagens sem versão é não aplicável por não existir nas rotas oficiais; não duplicar V1.

Trabalhar por módulos e contratos, com alterações focadas e testes isolados. O coordenador integra os ficheiros partilhados; cada implementador escreve apenas no módulo e nos testes de que é responsável. Verificar todas as limitações documentadas antes de declarar uma operação implementada.
