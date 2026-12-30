# AGENTS.md — Download an export

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/data_exports/{id}/download`
- Operation ID: `dataExportDownload`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Download an export
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_download_data_export`
- Destino: `src/tools/contacts/dataexportdownload/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer |  |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "account_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the account"
  },
  {
    "name": "id",
    "in": "path",
    "required": true,
    "schema": {
      "type": "integer"
    }
  }
]
```

## Corpo do pedido

Sem request body declarado.

## Respostas HTTP

### 200 — Authorized download.

Formato: `application/json`

```json
{
  "type": "object",
  "required": [
    "download_url"
  ],
  "properties": {
    "download_url": {
      "type": "string",
      "format": "uri"
    }
  }
}
```

### 401 — Authentication or export permission required.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 404 — Export unavailable in this account.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
