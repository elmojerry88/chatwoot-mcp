# AGENTS.md — Update custom attribute in Account

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}`
- Operation ID: `update-custom-attribute-in-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update custom attribute in Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_custom_attribute_in_account`
- Destino: `src/tools/custom-attributes/update-custom-attribute-in-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer | The ID of the custom attribute to be updated. |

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
    "in": "path",
    "name": "id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The ID of the custom attribute to be updated."
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/custom_attribute_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/custom_attribute"
}
```

### 403 — Access denied

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Agent not found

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

### #/components/schemas/custom_attribute

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Identifier"
    },
    "attribute_display_name": {
      "type": "string",
      "description": "Attribute display name"
    },
    "attribute_display_type": {
      "type": "string",
      "description": "Attribute display type (text, number, currency, percent, link, date, list, checkbox)"
    },
    "attribute_description": {
      "type": "string",
      "description": "Attribute description"
    },
    "attribute_key": {
      "type": "string",
      "description": "Attribute unique key value"
    },
    "regex_pattern": {
      "type": "string",
      "description": "Regex pattern"
    },
    "regex_cue": {
      "type": "string",
      "description": "Regex cue"
    },
    "attribute_values": {
      "type": "string",
      "description": "Attribute values"
    },
    "attribute_model": {
      "type": "string",
      "description": "Attribute type(conversation_attribute/contact_attribute)"
    },
    "default_value": {
      "type": "string",
      "description": "Attribute default value"
    },
    "created_at": {
      "type": "string",
      "description": "The date and time when the custom attribute was created"
    },
    "updated_at": {
      "type": "string",
      "description": "The date and time when the custom attribute was updated"
    }
  }
}
```

### #/components/schemas/custom_attribute_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "attribute_display_name": {
      "type": "string",
      "description": "Attribute display name",
      "example": "Custom Attribute"
    },
    "attribute_display_type": {
      "type": "integer",
      "description": "Attribute display type (text- 0, number- 1, currency- 2, percent- 3, link- 4, date- 5, list- 6, checkbox- 7)",
      "example": 0
    },
    "attribute_description": {
      "type": "string",
      "description": "Attribute description",
      "example": "This is a custom attribute"
    },
    "attribute_key": {
      "type": "string",
      "description": "Attribute unique key value",
      "example": "custom_attribute"
    },
    "attribute_values": {
      "type": "array",
      "description": "Attribute values",
      "items": {
        "type": "string"
      },
      "example": [
        "value1",
        "value2"
      ]
    },
    "attribute_model": {
      "type": "integer",
      "description": "Attribute type(conversation_attribute- 0, contact_attribute- 1)",
      "example": 0
    },
    "regex_pattern": {
      "type": "string",
      "description": "Regex pattern (Only applicable for type- text). The regex pattern is used to validate the attribute value(s).",
      "example": "^[a-zA-Z0-9]+$"
    },
    "regex_cue": {
      "type": "string",
      "description": "Regex cue message (Only applicable for type- text). The cue message is shown when the regex pattern is not matched.",
      "example": "Please enter a valid value"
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
