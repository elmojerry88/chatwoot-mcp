# AGENTS.md — platform-agentbots

Família: platform. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /platform/api/v1/agent_bots](list-all-agent-bots/AGENTS.md)

- Responsabilidade: List all AgentBots
- Nome MCP proposto: `chatwoot_platform_list_all_agent_bots`
- Entrada: sem parâmetros; sem body
- Respostas: 200 application/json: array<agent_bot>; 401 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [POST /platform/api/v1/agent_bots](create-an-agent-bot/AGENTS.md)

- Responsabilidade: Create an Agent Bot
- Nome MCP proposto: `chatwoot_platform_create_an_agent_bot`
- Entrada: sem parâmetros; application/json: platform_agent_bot_create_update_payload
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error
- Estado: implementado; mock-testado, incluindo avatar multipart inline.

### [GET /platform/api/v1/agent_bots/{id}](get-details-of-a-single-agent-bot/AGENTS.md)

- Responsabilidade: Get an agent bot details
- Nome MCP proposto: `chatwoot_platform_get_details_of_a_single_agent_bot`
- Entrada: path id:integer*; sem body
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [PATCH /platform/api/v1/agent_bots/{id}](update-an-agent-bot/AGENTS.md)

- Responsabilidade: Update an agent bot
- Nome MCP proposto: `chatwoot_platform_update_an_agent_bot`
- Entrada: path id:integer*; application/json: platform_agent_bot_create_update_payload
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error
- Estado: implementado; mock-testado, incluindo avatar multipart inline.

### [DELETE /platform/api/v1/agent_bots/{id}](delete-an-agent-bot/AGENTS.md)

- Responsabilidade: Delete an AgentBot
- Nome MCP proposto: `chatwoot_platform_delete_an_agent_bot`
- Entrada: path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.
