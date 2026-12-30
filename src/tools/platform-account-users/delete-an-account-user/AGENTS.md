# AGENTS.md — Delete an Account User

**Estado MCP:** implementado com a extensão de contrato confirmada no controller oficial v4.21.0. O Swagger original abaixo permanece inalterado e omite o seletor; a ferramenta exige `user_id` positivo e confirmação explícita local antes de enviar DELETE usando autenticação Platform. Um HTTP 200 não confirma que a associação existia nem que foi removida.

## Contrato

- Método e caminho: `DELETE /platform/api/v1/accounts/{account_id}/account_users`
- Operation ID: `delete-an-account-user`
- Família: platform
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Delete an Account User
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: implementado; a extensão abaixo é separada dos parâmetros Swagger.
- Ferramenta proposta: `chatwoot_platform_delete_an_account_user`
- Destino: `src/tools/platform-account-users/delete-an-account-user/index.ts`
- Segurança especificada: platformAppBearerAuth OU platformAppApiKey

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

Sem request body declarado.

## Extensão de contrato verificada no controller oficial v4.21.0

A rota oficial é uma collection DELETE: [`config/routes.rb` linhas 672–676](https://github.com/chatwoot/chatwoot/blob/v4.21.0/config/routes.rb#L672-L676). O controller obtém o alvo com `account_users.find_by(user_id: account_user_params[:user_id])`; `account_user_params` permite `user_id` e `role`: [`AccountUsersController`](https://github.com/chatwoot/chatwoot/blob/v4.21.0/app/controllers/platform/api/v1/account_users_controller.rb#L15-L35). A implementação envia apenas `user_id` como query Rails, sem inventar `role` ou body.

O MCP requer `account_id`, `user_id` inteiro positivo e `confirm_delete: true`. `confirm_delete` é confirmação semântica local, nunca enviada ao Chatwoot. A autenticação é exclusivamente Platform App bearer. O controller responde `head :ok` mesmo quando o seletor não encontra registo; por isso, a resposta MCP informa que o pedido foi aceite (`request_accepted: true`) e mantém `deletion_confirmed: false`, sem declarar remoção efetiva.

## Respostas HTTP

### 200 — Success

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — The account does not exist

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
