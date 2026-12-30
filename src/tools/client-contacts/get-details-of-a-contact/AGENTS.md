# AGENTS.md — Get a contact

## Contrato

- Método e caminho: `GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}`
- Operation ID: `get-details-of-a-contact`
- Família: client
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Get a contact
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_client_get_details_of_a_contact`
- Destino: `src/tools/client-contacts/get-details-of-a-contact/index.ts`
- Segurança especificada: sem esquema declarado — confirmar identidade/permissões da família; não assumir acesso anónimo

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | inbox_identifier | sim | string | The identifier obtained from API inbox channel |
| path | contact_identifier | sim | string | The source id of contact obtained on contact create |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "inbox_identifier",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The identifier obtained from API inbox channel"
  },
  {
    "in": "path",
    "name": "contact_identifier",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The source id of contact obtained on contact create"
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
  "$ref": "#/components/schemas/public_contact"
}
```

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — The given contact does not exist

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

### #/components/schemas/public_contact

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the contact"
    },
    "source_id": {
      "type": "string",
      "description": "The session identifier of the contact"
    },
    "name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Name of the contact when available"
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "description": "Email of the contact"
    },
    "phone_number": {
      "type": [
        "string",
        "null"
      ],
      "description": "Phone number of the contact"
    },
    "pubsub_token": {
      "type": "string",
      "description": "The token to be used to connect to chatwoot websocket"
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
