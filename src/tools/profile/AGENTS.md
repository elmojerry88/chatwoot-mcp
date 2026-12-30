# AGENTS.md — profile

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/profile](fetchprofile/AGENTS.md)

- Responsabilidade: Fetch user profile
- Nome MCP proposto: `chatwoot_get_profile`
- Entrada: sem parâmetros; sem body
- Respostas: 200 application/json: user; 401 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [PUT /api/v1/profile](updateprofile/AGENTS.md)

- Responsabilidade: Update user profile
- Nome MCP proposto: `chatwoot_update_profile`
- Entrada: sem parâmetros; application/json: object; multipart/form-data: object
- Respostas: 200 application/json: user; 401 sem corpo/esquema declarado
- Estado: implementado; JSON e multipart de avatar por bytes inline mock-testados.
