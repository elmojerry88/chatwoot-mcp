# AGENTS.md — automation-rule

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/automation_rules](get-account-automation-rule/AGENTS.md)

- Responsabilidade: List all automation rules in an account
- Nome MCP proposto: `chatwoot_get_account_automation_rule`
- Entrada: path account_id:integer*; query page:integer (default 1); sem body
- Respostas: 200 application/json: automation_rule; 403 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/automation_rules](add-new-automation-rule-to-account/AGENTS.md)

- Responsabilidade: Add a new automation rule
- Nome MCP proposto: `chatwoot_add_new_automation_rule_to_account`
- Entrada: path account_id:integer*; application/json: automation_rule_create_update_payload
- Respostas: 200 application/json: automation_rule; 403 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/automation_rules/{id}](get-details-of-a-single-automation-rule/AGENTS.md)

- Responsabilidade: Get a automation rule details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_automation_rule`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: automation_rule; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/automation_rules/{id}](update-automation-rule-in-account/AGENTS.md)

- Responsabilidade: Update automation rule in Account
- Nome MCP proposto: `chatwoot_update_automation_rule_in_account`
- Entrada: path account_id:integer*; path id:integer*; application/json: automation_rule_create_update_payload
- Respostas: 200 application/json: automation_rule; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/automation_rules/{id}](delete-automation-rule-from-account/AGENTS.md)

- Responsabilidade: Remove a automation rule from account
- Nome MCP proposto: `chatwoot_delete_automation_rule_from_account`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
