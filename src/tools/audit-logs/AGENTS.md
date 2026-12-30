# AGENTS.md — audit-logs

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/audit_logs](get-account-audit-logs/AGENTS.md)

- Responsabilidade: List Audit Logs in Account
- Nome MCP proposto: `chatwoot_get_account_audit_logs`
- Entrada: path account_id:integer*; query page:integer (default 1); query q:string; query types:array<string>; query since:integer; query until:integer; query sort:string [desc, asc] (default "desc"); sem body
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.
