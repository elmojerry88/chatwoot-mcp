# AGENTS.md — Create a campaign

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/campaigns`
- Operation ID: `create-campaign`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create a campaign
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_create_campaign`
- Destino: `src/tools/campaigns/create-campaign/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |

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
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/campaign_create_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/campaign"
}
```

### 401 — Authentication failed or the user is not an account administrator

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 403 — API access is disabled for the account

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 422 — Campaign validation failed

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/campaign

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Account-scoped campaign ID. Use this value in campaign API paths."
    },
    "title": {
      "type": "string"
    },
    "description": {
      "type": [
        "string",
        "null"
      ]
    },
    "account_id": {
      "type": "integer"
    },
    "inbox": {
      "$ref": "#/components/schemas/inbox"
    },
    "sender": {
      "type": "object",
      "description": "Sender details, or an empty object when no sender is assigned.",
      "additionalProperties": true
    },
    "message": {
      "type": "string"
    },
    "template_params": {
      "type": [
        "object",
        "null"
      ],
      "additionalProperties": true
    },
    "campaign_status": {
      "type": "string",
      "enum": [
        "active",
        "processing",
        "completed"
      ]
    },
    "campaign_type": {
      "type": "string",
      "enum": [
        "ongoing",
        "one_off"
      ],
      "description": "Derived from the inbox type; website campaigns are ongoing and supported messaging campaigns are one-off."
    },
    "enabled": {
      "type": "boolean"
    },
    "scheduled_at": {
      "type": "integer",
      "description": "Scheduled time in Unix seconds. Only present for one-off campaigns."
    },
    "started_at": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Start time in Unix seconds. Only present for one-off campaigns."
    },
    "completed_at": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Completion time in Unix seconds. Only present for one-off campaigns."
    },
    "audience": {
      "type": [
        "array",
        "null"
      ],
      "description": "Audience for a one-off campaign. Only present for one-off campaigns.",
      "items": {
        "type": "object",
        "properties": {
          "type": {
            "type": "string"
          },
          "id": {
            "type": "integer"
          }
        }
      }
    },
    "trigger_rules": {
      "type": "object",
      "additionalProperties": true
    },
    "trigger_only_during_business_hours": {
      "type": "boolean"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

### #/components/schemas/campaign_create_payload

```json
{
  "type": "object",
  "required": [
    "campaign"
  ],
  "properties": {
    "campaign": {
      "description": "Choose the variant matching the inbox referenced by inbox_id. The channel type is stored on the inbox and cannot be inferred from this request by a schema validator. These variants describe the inputs needed for delivery; creation can accept incomplete inputs without guaranteeing that the campaign will send.",
      "allOf": [
        {
          "$ref": "#/components/schemas/campaign_fields"
        },
        {
          "type": "object",
          "required": [
            "title",
            "inbox_id",
            "message"
          ]
        },
        {
          "anyOf": [
            {
              "title": "Website campaign",
              "description": "For a Website inbox, supply URL trigger rules. An audience is not required.",
              "type": "object",
              "required": [
                "trigger_rules"
              ],
              "properties": {
                "trigger_rules": {
                  "type": "object",
                  "required": [
                    "url"
                  ],
                  "properties": {
                    "url": {
                      "type": "string",
                      "format": "uri"
                    }
                  }
                }
              }
            },
            {
              "title": "SMS campaign",
              "description": "For an SMS or Twilio SMS inbox, supply at least one audience label.",
              "type": "object",
              "required": [
                "audience"
              ]
            },
            {
              "title": "WhatsApp campaign",
              "description": "For a WhatsApp Cloud inbox with campaigns enabled, supply audience labels and template parameters.",
              "type": "object",
              "required": [
                "audience",
                "template_params"
              ]
            }
          ]
        }
      ]
    }
  }
}
```

### #/components/schemas/campaign_fields

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Campaign title."
    },
    "description": {
      "type": [
        "string",
        "null"
      ],
      "description": "Internal description of the campaign."
    },
    "inbox_id": {
      "type": "integer",
      "description": "ID of an inbox in this account. Supported inbox types are Website, Twilio SMS, SMS, and WhatsApp."
    },
    "sender_id": {
      "type": [
        "integer",
        "null"
      ],
      "description": "ID of a user in this account to use as the campaign sender."
    },
    "message": {
      "type": "string",
      "description": "Campaign message content."
    },
    "enabled": {
      "type": "boolean",
      "description": "Whether an ongoing website campaign is enabled. This does not cancel a scheduled one-off campaign."
    },
    "scheduled_at": {
      "type": "string",
      "format": "date-time",
      "description": "Scheduled time for a one-off campaign, as an ISO 8601 timestamp with timezone. Defaults to the current time when omitted; website campaigns ignore this field. Responses return Unix seconds instead.",
      "example": "2027-01-15T10:00:00Z"
    },
    "audience": {
      "type": "array",
      "minItems": 1,
      "description": "Required when creating a one-off SMS or WhatsApp campaign. Provide at least one label from this account. Contacts matching any selected label are included. When updating, omit this field to retain the existing audience.",
      "items": {
        "type": "object",
        "required": [
          "type",
          "id"
        ],
        "properties": {
          "type": {
            "type": "string",
            "enum": [
              "Label"
            ]
          },
          "id": {
            "type": "integer",
            "description": "ID of a label in this account."
          }
        }
      }
    },
    "trigger_rules": {
      "type": "object",
      "additionalProperties": true,
      "description": "Website campaign trigger rules. Defaults to an empty object and can be omitted for a one-off campaign.",
      "example": {
        "url": "https://example.com/pricing",
        "time_on_page": 10
      }
    },
    "trigger_only_during_business_hours": {
      "type": "boolean",
      "description": "Restrict an ongoing website campaign to inbox business hours."
    },
    "template_params": {
      "$ref": "#/components/schemas/campaign_whatsapp_template_params"
    }
  }
}
```

### #/components/schemas/campaign_whatsapp_template_params

```json
{
  "type": "object",
  "required": [
    "name",
    "language"
  ],
  "properties": {
    "name": {
      "type": "string",
      "minLength": 1,
      "description": "Name of the approved template in the selected inbox's message_templates."
    },
    "language": {
      "type": "string",
      "minLength": 1,
      "description": "Language code matching that template in the selected inbox.",
      "example": "en"
    },
    "namespace": {
      "type": "string",
      "description": "Template namespace, when present in the selected template."
    },
    "category": {
      "type": "string",
      "description": "Category of the selected template."
    },
    "processed_params": {
      "type": "object",
      "description": "Values for the selected template's variables, grouped by component. Supply all parameters needed by that template. May be omitted for a template without variables. Body keys use positional numbers or the template's named parameters. Liquid expressions such as {{ contact.name }} are rendered separately for each recipient.",
      "properties": {
        "body": {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          }
        },
        "header": {
          "type": "object",
          "additionalProperties": true,
          "description": "Text parameter values or media_url, media_type, and optional media_name for a media header."
        },
        "footer": {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          }
        },
        "buttons": {
          "type": "array",
          "items": {
            "type": "object",
            "additionalProperties": true
          }
        }
      },
      "example": {
        "body": {
          "1": "{{ contact.name }}"
        }
      }
    }
  }
}
```

### #/components/schemas/inbox

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "ID of the inbox"
    },
    "name": {
      "type": "string",
      "description": "The name of the inbox"
    },
    "website_url": {
      "type": [
        "string",
        "null"
      ],
      "description": "Website URL"
    },
    "page_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "Facebook Page ID associated with the inbox"
    },
    "instagram_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "Instagram account ID associated with the inbox"
    },
    "business_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "TikTok business ID associated with the inbox"
    },
    "provider_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Provider username or page name associated with the social inbox"
    },
    "profile_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "X profile ID associated with the inbox"
    },
    "line_channel_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "LINE channel ID associated with the inbox"
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "description": "Email address associated with the inbox"
    },
    "bot_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Telegram bot name associated with the inbox"
    },
    "inbox_identifier": {
      "type": [
        "string",
        "null"
      ],
      "description": "Public identifier associated with an API inbox"
    },
    "channel_type": {
      "type": "string",
      "description": "The type of the inbox"
    },
    "avatar_url": {
      "type": "string",
      "description": "The avatar image of the inbox"
    },
    "widget_color": {
      "type": [
        "string",
        "null"
      ],
      "description": "Widget Color used for customization of the widget"
    },
    "website_token": {
      "type": [
        "string",
        "null"
      ],
      "description": "Website Token"
    },
    "enable_auto_assignment": {
      "type": "boolean",
      "description": "The flag which shows whether Auto Assignment is enabled or not"
    },
    "web_widget_script": {
      "type": [
        "string",
        "null"
      ],
      "description": "Script used to load the website widget"
    },
    "welcome_title": {
      "type": [
        "string",
        "null"
      ],
      "description": "Welcome title to be displayed on the widget"
    },
    "welcome_tagline": {
      "type": [
        "string",
        "null"
      ],
      "description": "Welcome tagline to be displayed on the widget"
    },
    "greeting_enabled": {
      "type": "boolean",
      "description": "The flag which shows whether greeting is enabled"
    },
    "greeting_message": {
      "type": [
        "string",
        "null"
      ],
      "description": "A greeting message when the user starts the conversation"
    },
    "channel_id": {
      "type": "number",
      "description": "ID of the channel this inbox belongs to"
    },
    "working_hours_enabled": {
      "type": "boolean",
      "description": "The flag which shows whether working hours feature is enabled"
    },
    "enable_email_collect": {
      "type": "boolean",
      "description": "The flag to enable collecting email from contacts"
    },
    "csat_survey_enabled": {
      "type": "boolean",
      "description": "The flag to enable CSAT survey"
    },
    "auto_assignment_config": {
      "type": "object",
      "description": "Configuration settings for auto assignment"
    },
    "out_of_office_message": {
      "type": [
        "string",
        "null"
      ],
      "description": "Message to show when agents are out of office"
    },
    "working_hours": {
      "type": "array",
      "description": "Configuration for working hours of the inbox",
      "items": {
        "type": "object",
        "properties": {
          "day_of_week": {
            "type": "number",
            "description": "Day of the week (0-6, where 0 is Sunday)"
          },
          "closed_all_day": {
            "type": "boolean",
            "description": "Whether the inbox is closed for the entire day"
          },
          "open_hour": {
            "type": [
              "number",
              "null"
            ],
            "description": "Hour when inbox opens (0-23)"
          },
          "open_minutes": {
            "type": [
              "number",
              "null"
            ],
            "description": "Minutes of the hour when inbox opens (0-59)"
          },
          "close_hour": {
            "type": [
              "number",
              "null"
            ],
            "description": "Hour when inbox closes (0-23)"
          },
          "close_minutes": {
            "type": [
              "number",
              "null"
            ],
            "description": "Minutes of the hour when inbox closes (0-59)"
          },
          "open_all_day": {
            "type": "boolean",
            "description": "Whether the inbox is open for the entire day"
          }
        }
      }
    },
    "timezone": {
      "type": "string",
      "description": "Timezone configuration for the inbox"
    },
    "callback_webhook_url": {
      "type": [
        "string",
        "null"
      ],
      "description": "Webhook URL for callbacks"
    },
    "allow_messages_after_resolved": {
      "type": "boolean",
      "description": "Whether to allow messages after a conversation is resolved"
    },
    "lock_to_single_conversation": {
      "type": "boolean",
      "description": "Whether to lock a contact to a single conversation"
    },
    "sender_name_type": {
      "type": "string",
      "description": "Type of sender name to display (e.g., friendly)"
    },
    "business_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Business name associated with the inbox"
    },
    "branded_email_layout": {
      "type": [
        "string",
        "null"
      ],
      "description": "Liquid HTML layout for branded email replies. Available to administrators for Email inbox show/update responses."
    },
    "hmac_mandatory": {
      "type": [
        "boolean",
        "null"
      ],
      "description": "Whether HMAC verification is mandatory"
    },
    "selected_feature_flags": {
      "type": [
        "array",
        "null"
      ],
      "description": "Selected feature flags for the inbox",
      "items": {
        "type": "string"
      }
    },
    "reply_time": {
      "type": [
        "string",
        "null"
      ],
      "description": "Expected reply time"
    },
    "messaging_service_sid": {
      "type": [
        "string",
        "null"
      ],
      "description": "Messaging service SID for SMS providers"
    },
    "phone_number": {
      "type": [
        "string",
        "null"
      ],
      "description": "Phone number associated with the inbox"
    },
    "medium": {
      "type": "string",
      "description": "Medium of communication (e.g., sms, email)"
    },
    "provider": {
      "type": [
        "string",
        "null"
      ],
      "description": "Provider of the channel"
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
