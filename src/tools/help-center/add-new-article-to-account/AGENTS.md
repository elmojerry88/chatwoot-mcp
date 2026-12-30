# AGENTS.md — Add a new article

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/portals/{portal_slug}/articles`
- Operation ID: `add-new-article-to-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Add a new article
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_add_new_article_to_account`
- Destino: `src/tools/help-center/add-new-article-to-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | portal_slug | sim | string | The slug of the portal. The numeric portal ID is not accepted. |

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
    "name": "portal_slug",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The slug of the portal. The numeric portal ID is not accepted.",
    "example": "handbook"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/article_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/article"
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

### #/components/schemas/article

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "content": {
      "type": "string",
      "description": "The text content."
    },
    "meta": {
      "type": "object"
    },
    "position": {
      "type": "integer"
    },
    "status": {
      "type": "integer",
      "enum": [
        "draft",
        "published",
        "archived"
      ]
    },
    "title": {
      "type": "string"
    },
    "slug": {
      "type": "string"
    },
    "views": {
      "type": "integer"
    },
    "portal_id": {
      "type": "integer"
    },
    "account_id": {
      "type": "integer"
    },
    "author_id": {
      "type": "integer"
    },
    "category_id": {
      "type": "integer"
    },
    "folder_id": {
      "type": "integer"
    },
    "associated_article_id": {
      "type": "integer",
      "description": "To associate similar articles to each other, e.g to provide the link for the reference."
    }
  }
}
```

### #/components/schemas/article_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "The title of the article",
      "example": "Article Title"
    },
    "slug": {
      "type": "string",
      "description": "The slug of the article",
      "example": "article-title"
    },
    "position": {
      "type": "integer",
      "description": "article position in category",
      "example": 1
    },
    "content": {
      "type": "string",
      "description": "The text content.",
      "example": "This is the content of the article"
    },
    "description": {
      "type": "string",
      "description": "The description of the article",
      "example": "This is the description of the article"
    },
    "category_id": {
      "type": "integer",
      "description": "The category id of the article",
      "example": 1
    },
    "author_id": {
      "type": "integer",
      "description": "The author agent id of the article",
      "example": 1
    },
    "associated_article_id": {
      "type": "integer",
      "description": "To associate similar articles to each other, e.g to provide the link for the reference.",
      "example": 2
    },
    "status": {
      "type": "integer",
      "description": "The status of the article. 0 for draft, 1 for published, 2 for archived",
      "example": 1
    },
    "locale": {
      "type": "string",
      "description": "The locale of the article",
      "example": "en"
    },
    "meta": {
      "type": "object",
      "description": "Use for search",
      "example": {
        "tags": [
          "article_name"
        ],
        "title": "article title",
        "description": "article description"
      }
    }
  }
}
```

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
