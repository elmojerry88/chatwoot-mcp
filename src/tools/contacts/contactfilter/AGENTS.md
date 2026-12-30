# AGENTS.md — Contact Filter

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/contacts/filter`
- Operation ID: `contactFilter`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Contact Filter
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_filter_contacts`
- Destino: `src/tools/contacts/contactfilter/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | page | não | number |  |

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
    "name": "page",
    "in": "query",
    "schema": {
      "type": "number"
    }
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "type": "object",
  "properties": {
    "payload": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "attribute_key": {
            "type": "string",
            "description": "filter attribute name"
          },
          "filter_operator": {
            "type": "string",
            "description": "filter operator name",
            "enum": [
              "equal_to",
              "not_equal_to",
              "contains",
              "does_not_contain"
            ]
          },
          "values": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "array of the attribute values to filter"
          },
          "timezone": {
            "type": "string",
            "description": "IANA timezone for created_at and last_activity_at date comparisons, including days_before. Omit to retain UTC behavior. Date-only custom attributes are not converted.",
            "example": "America/Sao_Paulo"
          },
          "query_operator": {
            "type": "string",
            "description": "query operator name",
            "enum": [
              "AND",
              "OR"
            ]
          }
        }
      },
      "example": [
        {
          "attribute_key": "name",
          "filter_operator": "equal_to",
          "values": [
            "en"
          ],
          "query_operator": "AND"
        },
        {
          "attribute_key": "country_code",
          "filter_operator": "equal_to",
          "values": [
            "us"
          ],
          "query_operator": null
        }
      ]
    }
  }
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/contacts_list_response"
}
```

### 400 — Bad Request Error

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

### #/components/schemas/contact_inbox

```json
{
  "type": "object",
  "properties": {
    "source_id": {
      "type": "string",
      "description": "Source identifier for the contact inbox"
    },
    "inbox": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "description": "ID of the inbox"
        },
        "avatar_url": {
          "type": "string",
          "description": "URL for the inbox avatar"
        },
        "channel_id": {
          "type": "integer",
          "description": "ID of the channel"
        },
        "name": {
          "type": "string",
          "description": "Name of the inbox"
        },
        "channel_type": {
          "type": "string",
          "description": "Type of channel"
        },
        "provider": {
          "type": [
            "string",
            "null"
          ],
          "description": "Provider of the inbox"
        }
      }
    }
  }
}
```

### #/components/schemas/contact_list_item

```json
{
  "type": "object",
  "properties": {
    "additional_attributes": {
      "type": "object",
      "description": "The object containing additional attributes related to the contact",
      "properties": {
        "city": {
          "type": "string",
          "description": "City of the contact"
        },
        "country": {
          "type": "string",
          "description": "Country of the contact"
        },
        "country_code": {
          "type": [
            "string",
            "null"
          ],
          "description": "Country code of the contact"
        },
        "created_at_ip": {
          "type": "string",
          "description": "IP address when the contact was created"
        }
      }
    },
    "availability_status": {
      "type": "string",
      "description": "Availability status of the contact",
      "enum": [
        "online",
        "offline"
      ]
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "description": "The email address of the contact"
    },
    "id": {
      "type": "integer",
      "description": "The ID of the contact"
    },
    "name": {
      "type": "string",
      "description": "The name of the contact"
    },
    "phone_number": {
      "type": [
        "string",
        "null"
      ],
      "description": "The phone number of the contact"
    },
    "blocked": {
      "type": "boolean",
      "description": "Whether the contact is blocked"
    },
    "identifier": {
      "type": [
        "string",
        "null"
      ],
      "description": "The identifier of the contact"
    },
    "thumbnail": {
      "type": "string",
      "description": "The thumbnail of the contact"
    },
    "custom_attributes": {
      "type": "object",
      "description": "The custom attributes of the contact"
    },
    "last_activity_at": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Timestamp of last activity"
    },
    "created_at": {
      "type": "integer",
      "description": "Timestamp when contact was created"
    },
    "contact_inboxes": {
      "type": "array",
      "description": "List of inboxes associated with this contact",
      "items": {
        "$ref": "#/components/schemas/contact_inbox"
      }
    }
  }
}
```

### #/components/schemas/contact_meta

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "integer",
      "description": "Total number of contacts"
    },
    "current_page": {
      "type": [
        "string",
        "integer"
      ],
      "description": "Current page number"
    }
  }
}
```

### #/components/schemas/contacts_list_response

```json
{
  "type": "object",
  "properties": {
    "meta": {
      "$ref": "#/components/schemas/contact_meta"
    },
    "payload": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/contact_list_item"
      },
      "description": "List of contacts"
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
