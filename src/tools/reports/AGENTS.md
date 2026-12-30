# AGENTS.md — reports

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/reporting_events](get-account-reporting-events/AGENTS.md)

- Responsabilidade: Account Reporting Events
- Nome MCP proposto: `chatwoot_get_account_reporting_events`
- Entrada: path account_id:integer*; query page:integer (default 1); query since:string; query until:string; query inbox_id:number; query user_id:number; query name:string; sem body
- Respostas: 200 application/json: reporting_events_list_response; 403 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v2/accounts/{account_id}/reports](list-all-conversation-statistics/AGENTS.md)

- Responsabilidade: Get Account reports
- Nome MCP proposto: `chatwoot_list_all_conversation_statistics`
- Entrada: path account_id:integer*; query metric:string [conversations_count, incoming_messages_count, outgoing_messages_count, avg_first_response_time, avg_resolution_time, resolutions_count]*; query type:string [account, agent, inbox, label, team]*; query id:string; query since:string; query until:string; sem body
- Respostas: 200 application/json: array<object>; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v2/accounts/{account_id}/reports/summary](list-all-conversation-statistics-summary/AGENTS.md)

- Responsabilidade: Get Account reports summary
- Nome MCP proposto: `chatwoot_list_all_conversation_statistics_summary`
- Entrada: path account_id:integer*; query type:string [account, agent, inbox, label, team]*; query id:string; query since:string; query until:string; sem body
- Respostas: 200 application/json: account_summary; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v2/accounts/{account_id}/reports/conversations_summary](downloadconversationsummary/AGENTS.md)

- Responsabilidade: Download aggregate conversation metrics as CSV
- Nome MCP proposto: `chatwoot_download_conversation_summary`
- Entrada: path account_id:integer*; query since:integer*; query until:integer*; query business_hours:boolean; sem body
- Respostas: 200 text/csv: string; 401 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/reports/conversations](get-account-conversation-metrics/AGENTS.md)

- Responsabilidade: Account Conversation Metrics
- Nome MCP proposto: `chatwoot_get_account_conversation_metrics`
- Entrada: path account_id:integer*; query type:string [account]*; sem body
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v2/accounts/{account_id}/reports/conversations/](get-agent-conversation-metrics/AGENTS.md)

- Responsabilidade: Agent Conversation Metrics
- Nome MCP proposto: `chatwoot_get_agent_conversation_metrics`
- Entrada: path account_id:integer*; query type:string [agent]*; query user_id:string; sem body
- Respostas: 200 application/json: array<agent_conversation_metrics>; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado como contrato de métricas por agente, distinto da rota sem barra de métricas por conta; testes mockados cobrem query e resposta.

### [GET /api/v2/accounts/{account_id}/summary_reports/channel](get-channel-summary-report/AGENTS.md)

- Responsabilidade: Get conversation statistics grouped by channel type
- Nome MCP proposto: `chatwoot_get_channel_summary_report`
- Entrada: path account_id:integer*; query since:string; query until:string; sem body
- Respostas: 200 application/json: channel_summary; 400 application/json: bad_request_error; 403 application/json: bad_request_error
- Estado: implementado como contrato de métricas por agente, distinto da rota sem barra de métricas por conta; testes mockados cobrem query e resposta.

### [GET /api/v2/accounts/{account_id}/summary_reports/inbox](get-inbox-summary-report/AGENTS.md)

- Responsabilidade: Get conversation statistics grouped by inbox
- Nome MCP proposto: `chatwoot_get_inbox_summary_report`
- Entrada: path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body
- Respostas: 200 application/json: inbox_summary; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/summary_reports/agent](get-agent-summary-report/AGENTS.md)

- Responsabilidade: Get conversation statistics grouped by agent
- Nome MCP proposto: `chatwoot_get_agent_summary_report`
- Entrada: path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body
- Respostas: 200 application/json: agent_summary; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/summary_reports/team](get-team-summary-report/AGENTS.md)

- Responsabilidade: Get conversation statistics grouped by team
- Nome MCP proposto: `chatwoot_get_team_summary_report`
- Entrada: path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body
- Respostas: 200 application/json: team_summary; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/reports/first_response_time_distribution](get-first-response-time-distribution/AGENTS.md)

- Responsabilidade: Get first response time distribution by channel
- Nome MCP proposto: `chatwoot_get_first_response_time_distribution`
- Entrada: path account_id:integer*; query since:string; query until:string; sem body
- Respostas: 200 application/json: first_response_time_distribution; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/reports/inbox_label_matrix](get-inbox-label-matrix/AGENTS.md)

- Responsabilidade: Get inbox-label matrix report
- Nome MCP proposto: `chatwoot_get_inbox_label_matrix`
- Entrada: path account_id:integer*; query since:string; query until:string; query inbox_ids:array<integer>; query label_ids:array<integer>; sem body
- Respostas: 200 application/json: inbox_label_matrix; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v2/accounts/{account_id}/reports/outgoing_messages_count](get-outgoing-messages-count/AGENTS.md)

- Responsabilidade: Get outgoing messages count grouped by entity
- Nome MCP proposto: `chatwoot_get_outgoing_messages_count`
- Entrada: path account_id:integer*; query since:string; query until:string; query group_by:string [agent, team, inbox, label]*; sem body
- Respostas: 200 application/json: outgoing_messages_count; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.
