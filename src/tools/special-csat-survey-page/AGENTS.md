# AGENTS.md — special-csat-survey-page

Família: special. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /survey/responses/{conversation_uuid}](get-csat-survey-page/AGENTS.md)

- Responsabilidade: Get CSAT survey page
- Nome MCP proposto: `chatwoot_special_get_csat_survey_page`
- Entrada: path conversation_uuid:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado
- Estado: pendente.
