# AGENTS.md — Get messages from a conversation

## Contrato

- Método e caminho: `GET /accounts/{account_id}/conversations/{conversation_id}/messages`
- Operation ID: `getConversationMessages`
- Família: special
- Versão HTTP: sem prefixo API V1/V2 no snapshot Swagger; sem rota correspondente no código oficial v4.21.0
- Responsabilidade: Get messages from a conversation
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: não aplicável a v4.21.0; não registada
- Ferramenta proposta: `chatwoot_special_get_conversation_messages`
- Destino: `src/tools/special-conversation/getconversationmessages/index.ts`
- Segurança especificada: sem esquema declarado — confirmar identidade/permissões da família; não assumir acesso anónimo

O path está no snapshot Swagger preservado, mas não existe nas rotas oficiais do Rails v4.21.0. Não é evidência de alias para a rota V1 nem de autenticação independente. Classifica-se como não aplicável ao release de destino e não se regista ferramenta duplicada.

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | conversation_id | sim | number | ID of the conversation |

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
    "name": "conversation_id",
    "in": "path",
    "description": "ID of the conversation",
    "required": true,
    "schema": {
      "type": "number"
    }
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
  "$ref": "#/components/schemas/conversation_messages"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/agent

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "account_id": {
      "type": "integer"
    },
    "availability_status": {
      "type": "string",
      "enum": [
        "online",
        "busy",
        "offline"
      ],
      "readOnly": true,
      "description": "The effective availability status of the agent, derived from the configured availability, auto-offline setting, and current presence. To update an agent's configured availability, use the availability field in create or update requests."
    },
    "auto_offline": {
      "type": "boolean",
      "description": "Whether the agent is automatically marked offline when they are away."
    },
    "confirmed": {
      "type": "boolean",
      "description": "Whether the agent has confirmed their email address."
    },
    "email": {
      "type": "string",
      "description": "The email of the agent"
    },
    "available_name": {
      "type": "string",
      "description": "The available name of the agent"
    },
    "name": {
      "type": "string",
      "description": "The name of the agent"
    },
    "role": {
      "type": "string",
      "enum": [
        "agent",
        "administrator"
      ],
      "description": "The role of the agent"
    },
    "thumbnail": {
      "type": "string",
      "description": "The thumbnail of the agent"
    },
    "custom_role_id": {
      "type": [
        "integer",
        "null"
      ],
      "description": "The custom role id of the agent"
    }
  }
}
```

### #/components/schemas/contact_detail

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
    "custom_attributes": {
      "type": "object",
      "description": "The custom attributes of the contact"
    },
    "email": {
      "type": "string",
      "description": "The email address of the contact"
    },
    "id": {
      "type": "integer",
      "description": "The ID of the contact"
    },
    "identifier": {
      "type": [
        "string",
        "null"
      ],
      "description": "The identifier of the contact"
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
    "thumbnail": {
      "type": "string",
      "description": "The thumbnail of the contact"
    },
    "blocked": {
      "type": "boolean",
      "description": "Whether the contact is blocked"
    },
    "type": {
      "type": "string",
      "description": "The type of entity",
      "enum": [
        "contact"
      ]
    }
  }
}
```

### #/components/schemas/conversation_messages

```json
{
  "type": "object",
  "properties": {
    "meta": {
      "$ref": "#/components/schemas/conversation_meta"
    },
    "payload": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/message_detailed"
      },
      "description": "List of messages in the conversation"
    }
  }
}
```

### #/components/schemas/conversation_meta

```json
{
  "type": "object",
  "properties": {
    "labels": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Labels associated with the conversation"
    },
    "additional_attributes": {
      "type": "object",
      "properties": {
        "browser": {
          "type": "object",
          "properties": {
            "device_name": {
              "type": "string",
              "description": "Name of the device"
            },
            "browser_name": {
              "type": "string",
              "description": "Name of the browser"
            },
            "platform_name": {
              "type": "string",
              "description": "Name of the platform"
            },
            "browser_version": {
              "type": "string",
              "description": "Version of the browser"
            },
            "platform_version": {
              "type": "string",
              "description": "Version of the platform"
            }
          }
        },
        "referer": {
          "type": "string",
          "description": "Referrer URL"
        },
        "initiated_at": {
          "type": "object",
          "properties": {
            "timestamp": {
              "type": "string",
              "description": "Timestamp when the conversation was initiated"
            }
          }
        },
        "browser_language": {
          "type": "string",
          "description": "Browser language setting"
        },
        "conversation_language": {
          "type": "string",
          "description": "Conversation language"
        }
      },
      "description": "Additional attributes of the conversation"
    },
    "contact": {
      "$ref": "#/components/schemas/contact_detail"
    },
    "assignee": {
      "allOf": [
        {
          "$ref": "#/components/schemas/agent"
        }
      ],
      "description": "The agent assigned to the conversation",
      "nullable": true
    },
    "agent_last_seen_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Timestamp when the agent last saw the conversation"
    },
    "assignee_last_seen_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Timestamp when the assignee last saw the conversation"
    }
  }
}
```

### #/components/schemas/message_detailed

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the message"
    },
    "content": {
      "type": "string",
      "description": "The text content of the message"
    },
    "inbox_id": {
      "type": "number",
      "description": "The ID of the inbox"
    },
    "conversation_id": {
      "type": "number",
      "description": "The ID of the conversation"
    },
    "message_type": {
      "type": "integer",
      "enum": [
        0,
        1,
        2,
        3
      ],
      "description": "The type of the message (0: incoming, 1: outgoing, 2: activity, 3: template)"
    },
    "content_type": {
      "type": "string",
      "enum": [
        "text",
        "input_text",
        "input_textarea",
        "input_email",
        "input_select",
        "cards",
        "form",
        "article",
        "incoming_email",
        "input_csat",
        "integrations",
        "sticker",
        "voice_call"
      ],
      "description": "The type of the message content"
    },
    "status": {
      "type": "string",
      "enum": [
        "sent",
        "delivered",
        "read",
        "failed"
      ],
      "description": "The status of the message"
    },
    "content_attributes": {
      "type": "object",
      "description": "The content attributes for each content_type",
      "properties": {
        "in_reply_to": {
          "type": [
            "string",
            "null"
          ],
          "description": "ID of the message this is replying to"
        }
      }
    },
    "echo_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "The echo ID of the message, used for deduplication"
    },
    "created_at": {
      "type": "integer",
      "description": "The timestamp when message was created"
    },
    "private": {
      "type": "boolean",
      "description": "The flag which shows whether the message is private or not"
    },
    "source_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "The source ID of the message"
    },
    "sender": {
      "$ref": "#/components/schemas/contact_detail"
    },
    "attachments": {
      "type": "array",
      "description": "The list of attachments associated with the message",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number",
            "description": "The ID of the attachment"
          },
          "message_id": {
            "type": "number",
            "description": "The ID of the message"
          },
          "file_type": {
            "type": "string",
            "enum": [
              "image",
              "video",
              "audio",
              "file",
              "location",
              "fallback",
              "share",
              "story_mention",
              "contact",
              "ig_reel"
            ],
            "description": "The type of the attached file"
          },
          "account_id": {
            "type": "number",
            "description": "The ID of the account"
          },
          "data_url": {
            "type": "string",
            "description": "The URL of the attached file"
          },
          "thumb_url": {
            "type": "string",
            "description": "The thumbnail URL of the attached file"
          },
          "file_size": {
            "type": "number",
            "description": "The size of the attached file in bytes"
          }
        }
      }
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.

**Atenção:** possível alias ou caminho atípico; comparar documentação e operação efetiva antes de criar qualquer ferramenta adicional.
