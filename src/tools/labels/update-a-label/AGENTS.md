# AGENTS.md — Update a label

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/labels/{id}`
- Operation ID: `update-a-label`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update a label
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_update_a_label`
- Destino: `src/tools/labels/update-a-label/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | number | ID of the label |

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
      "type": "number"
    },
    "description": "ID of the label"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/label_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/label"
}
```

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/bad_request_error

```json
{
  "title": "data",
  "type": "object",
  "properties": {
    "description": {
      "type": "string"
    },
    "errors": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/request_error"
      }
    }
  }
}
```

### #/components/schemas/label

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the label"
    },
    "title": {
      "type": "string",
      "description": "The title of the label"
    },
    "description": {
      "type": "string",
      "description": "The description of the label"
    },
    "color": {
      "type": "string",
      "description": "Hex color code for the label"
    },
    "show_on_sidebar": {
      "type": "boolean",
      "description": "Whether the label should appear in the sidebar"
    }
  }
}
```

### #/components/schemas/label_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "The label title",
      "example": "support"
    },
    "description": {
      "type": "string",
      "description": "A short description for the label",
      "example": "Conversations that need support follow-up"
    },
    "color": {
      "type": "string",
      "description": "Hex color code for the label",
      "example": "#1f93ff"
    },
    "show_on_sidebar": {
      "type": "boolean",
      "description": "Whether the label should appear in the sidebar",
      "example": true
    }
  }
}
```

### #/components/schemas/request_error

```json
{
  "type": "object",
  "properties": {
    "field": {
      "type": "string"
    },
    "message": {
      "type": "string"
    },
    "code": {
      "type": "string"
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
