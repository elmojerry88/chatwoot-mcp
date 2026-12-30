# AGENTS.md — List all custom attributes in an account

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/custom_attribute_definitions`
- Operation ID: `get-account-custom-attribute`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: List all custom attributes in an account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_account_custom_attribute`
- Destino: `src/tools/custom-attributes/get-account-custom-attribute/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | attribute_model | sim | string [0, 1] | conversation_attribute(0)/contact_attribute(1) |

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
    "name": "attribute_model",
    "in": "query",
    "schema": {
      "type": "string",
      "enum": [
        "0",
        "1"
      ]
    },
    "description": "conversation_attribute(0)/contact_attribute(1)",
    "required": true
  }
]
```

## Corpo do pedido

Sem request body declarado.

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "type": "array",
  "description": "Array of all custom attributes",
  "items": {
    "$ref": "#/components/schemas/custom_attribute"
  }
}
```

### 403 — Access denied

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
