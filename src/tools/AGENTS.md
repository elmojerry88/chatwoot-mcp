# AGENTS.md — Catálogo de ferramentas Chatwoot MCP

**Versão de referência:** Chatwoot v4.21.0, [Swagger oficial do release](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) (blob def751145b07496c7749bcdee4b5fd282917de9d). [Documentação oficial](https://developers.chatwoot.com/api-reference/introduction). Especificação de origem MIT; crédito Chatwoot e seus contribuidores. Não confundir `info.version` 1.1.0 da especificação com versão do software.

Este ficheiro é o índice de cobertura: 166 combinações método/caminho do snapshot Swagger em 32 módulos. Os oito lotes originais integraram 160 ferramentas novas e preservaram os nomes das quatro originais; a ferramenta adicional de métricas por agente V2 também está implementada. Há 165 operações implementadas, uma não aplicável e zero bloqueadas; as 11 lacunas antes marcadas como parciais foram fechadas com parâmetros documentados, uploads inline e redação central. O DELETE de account user usa `user_id` obrigatório como query porque o controller oficial v4.21.0 o procura, embora o Swagger omita o seletor; a confirmação destrutiva é local ao MCP. A rota de mensagens sem versão está no Swagger, mas não nas rotas oficiais v4.21.0, por isso é não aplicável e não deve ser duplicada como V1. Ver docs/api-coverage.md para estados atuais. Os 42 contratos presentes no release mas ausentes no Swagger anterior do fork incluem 7 assinaturas de substituição; 7 assinaturas antigas abaixo não são operações adicionais. As rotas de relatórios V2 têm contratos próprios: `/reports/conversations/` requer `type=agent`, aceita `user_id` e devolve um array; `/reports/conversations` requer `type=account` e devolve um objeto. Usar V1 onde essa é a rota oficial e V2 para os relatórios documentados nessa versão. Não alterar a versão de um caminho por analogia.

## Diferenças explícitas: Swagger do fork → release 4.21.0

| Antiga | Oficial v4.21.0 | Motivo |
| --- | --- | --- |
| GET /api/v1/accounts/{id} | GET /api/v1/accounts/{account_id} | nome de parâmetro account_id; caminho concreto equivalente |
| PATCH /api/v1/accounts/{id} | PATCH /api/v1/accounts/{account_id} | nome de parâmetro account_id; caminho concreto equivalente |
| PATCH /api/v1/accounts/{account_id}/portals/{id} | PATCH /api/v1/accounts/{account_id}/portals/{portal_slug} | portal_slug, não ID numérico |
| POST /api/v1/accounts/{account_id}/portals/{id}/categories | POST /api/v1/accounts/{account_id}/portals/{portal_slug}/categories | portal_slug, não ID numérico |
| POST /api/v1/accounts/{account_id}/portals/{id}/articles | POST /api/v1/accounts/{account_id}/portals/{portal_slug}/articles | portal_slug, não ID numérico |
| GET /api/v1/accounts/{account_id}/inboxes/{id}/ | GET /api/v1/accounts/{account_id}/inboxes/{id} | barra final removida na especificação de destino |
| POST /api/v1/accounts/{account_id}/inboxes/ | POST /api/v1/accounts/{account_id}/inboxes | barra final removida na especificação de destino |

A alteração de `{id}` para `{account_id}` é uma diferença de nome do parâmetro do contrato, não evidência de rota quebrada. Para portais, `portal_slug` tem semântica própria; confirmar inputs e não enviar ID numérico por hábito. A barra final muda a assinatura OpenAPI; não assumir falha no servidor. As quatro ferramentas V1 existentes não usam nenhuma dessas sete assinaturas. Ver também as variantes de `/reports/conversations/` e a rota `/accounts/...` na secção respetiva; não duplicar sem confirmar.

## Como usar esta hierarquia

Cada módulo tem o seu AGENTS.md com as operações e ligações aos guias autossuficientes de cada endpoint. Ler somente os guias do módulo atribuído e, para cada operação, o respetivo AGENTS.md. Os ficheiros index.ts vazios são destinos futuros, não código nem ferramentas registadas. As funções já existentes permanecem nos dois ficheiros originais até à fase de implementação. Os contratos integrais de entrada, respostas, campos aninhados e referências estão nos guias de cada endpoint.

## Módulos e operações

### [account](account/AGENTS.md) (2)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}](account/get-account-details/AGENTS.md) | Get account details | path account_id:integer*; sem body | 200 application/json: account_show_response; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}](account/update-account/AGENTS.md) | Update account | path account_id:integer*; application/json: account_update_payload; application/x-www-form-urlencoded: account_update_payload | 200 application/json: account_detail; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |

### [account-agentbots](account-agentbots/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/agent_bots](account-agentbots/list-all-account-agent-bots/AGENTS.md) | List all AgentBots | path account_id:integer*; sem body | 200 application/json: array<agent_bot>; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/agent_bots](account-agentbots/create-an-account-agent-bot/AGENTS.md) | Create an Agent Bot | path account_id:integer*; application/json: agent_bot_create_update_payload | 200 application/json: agent_bot; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/agent_bots/{id}](account-agentbots/get-details-of-a-single-account-agent-bot/AGENTS.md) | Get an agent bot details | path account_id:integer*; path id:integer*; sem body | 200 application/json: agent_bot; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/agent_bots/{id}](account-agentbots/update-an-account-agent-bot/AGENTS.md) | Update an agent bot | path account_id:integer*; path id:integer*; application/json: agent_bot_create_update_payload | 200 application/json: agent_bot; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/agent_bots/{id}](account-agentbots/delete-an-account-agent-bot/AGENTS.md) | Delete an AgentBot | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [agents](agents/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/agents](agents/get-account-agents/AGENTS.md) | List Agents in Account | path account_id:integer*; sem body | 200 application/json: array<agent>; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/agents](agents/add-new-agent-to-account/AGENTS.md) | Add a New Agent | path account_id:integer*; application/json: agent_create_payload | 200 application/json: agent; 403 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/agents/{id}](agents/update-agent-in-account/AGENTS.md) | Update Agent in Account | path account_id:integer*; path id:integer*; application/json: agent_update_payload | 200 application/json: agent; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/agents/{id}](agents/delete-agent-from-account/AGENTS.md) | Remove an Agent from Account | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [audit-logs](audit-logs/AGENTS.md) (1)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/audit_logs](audit-logs/get-account-audit-logs/AGENTS.md) | List Audit Logs in Account | path account_id:integer*; query page:integer (default 1); query q:string; query types:array<string>; query since:integer; query until:integer; query sort:string [desc, asc] (default "desc"); sem body | 200 application/json: object; 403 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |

### [automation-rule](automation-rule/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/automation_rules](automation-rule/get-account-automation-rule/AGENTS.md) | List all automation rules in an account | path account_id:integer*; query page:integer (default 1); sem body | 200 application/json: automation_rule; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/automation_rules](automation-rule/add-new-automation-rule-to-account/AGENTS.md) | Add a new automation rule | path account_id:integer*; application/json: automation_rule_create_update_payload | 200 application/json: automation_rule; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/automation_rules/{id}](automation-rule/get-details-of-a-single-automation-rule/AGENTS.md) | Get a automation rule details | path account_id:integer*; path id:integer*; sem body | 200 application/json: automation_rule; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/automation_rules/{id}](automation-rule/update-automation-rule-in-account/AGENTS.md) | Update automation rule in Account | path account_id:integer*; path id:integer*; application/json: automation_rule_create_update_payload | 200 application/json: automation_rule; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/automation_rules/{id}](automation-rule/delete-automation-rule-from-account/AGENTS.md) | Remove a automation rule from account | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [campaigns](campaigns/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/campaigns](campaigns/list-campaigns/AGENTS.md) | List campaigns | path account_id:integer*; sem body | 200 application/json: array<campaign>; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/campaigns](campaigns/create-campaign/AGENTS.md) | Create a campaign | path account_id:integer*; application/json: campaign_create_payload | 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/campaigns/{id}](campaigns/get-campaign/AGENTS.md) | Get a campaign | path account_id:integer*; path id:integer*; sem body | 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/campaigns/{id}](campaigns/update-campaign/AGENTS.md) | Update a campaign | path account_id:integer*; path id:integer*; application/json: campaign_update_payload | 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/campaigns/{id}](campaigns/delete-campaign/AGENTS.md) | Delete a campaign | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado | implemented; mock-tested |

### [canned-responses](canned-responses/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/canned_responses](canned-responses/get-account-canned-response/AGENTS.md) | List all Canned Responses in an Account | path account_id:integer*; sem body | 200 application/json: array<canned_response>; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/canned_responses](canned-responses/add-new-canned-response-to-account/AGENTS.md) | Add a New Canned Response | path account_id:integer*; application/json: canned_response_create_update_payload | 200 application/json: canned_response; 403 application/json: bad_request_error; 422 application/json: object / object | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/canned_responses/{id}](canned-responses/update-canned-response-in-account/AGENTS.md) | Update Canned Response in Account | path account_id:integer*; path id:integer*; application/json: canned_response_create_update_payload | 200 application/json: canned_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object / object | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/canned_responses/{id}](canned-responses/delete-canned-response-from-account/AGENTS.md) | Remove a Canned Response from Account | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [client-contacts](client-contacts/AGENTS.md) (3)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts](client-contacts/create-a-contact/AGENTS.md) | Create a contact | path inbox_identifier:string*; application/json: public_contact_create_update_payload | 200 application/json: public_contact; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}](client-contacts/get-details-of-a-contact/AGENTS.md) | Get a contact | path inbox_identifier:string*; path contact_identifier:string*; sem body | 200 application/json: public_contact; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}](client-contacts/update-a-contact/AGENTS.md) | Update a contact | path inbox_identifier:string*; path contact_identifier:string*; application/json: public_contact_create_update_payload | 200 application/json: public_contact_record; 401 application/json: bad_request_error | implemented; mock-tested |

### [client-conversations](client-conversations/AGENTS.md) (6)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations](client-conversations/create-a-conversation/AGENTS.md) | Create a conversation | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; application/json: public_conversation_create_payload | 200 application/json: public_conversation; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations](client-conversations/list-all-contact-conversations/AGENTS.md) | List all conversations | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; sem body | 200 application/json: array<public_conversation>; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}](client-conversations/get-single-conversation/AGENTS.md) | Get a single conversation | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body | 200 application/json: public_conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_status](client-conversations/resolve-conversation/AGENTS.md) | Resolve a conversation | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body | 200 application/json: public_conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing](client-conversations/toggle-typing-status/AGENTS.md) | Toggle typing status | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; query typing_status:string*; application/json: object | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/update_last_seen](client-conversations/update-last-seen/AGENTS.md) | Update last seen and mark messages read | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [client-inbox](client-inbox/AGENTS.md) (1)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /public/api/v1/inboxes/{inbox_identifier}](client-inbox/get-details-of-a-inbox/AGENTS.md) | Inbox details | path inbox_identifier:string*; sem body | 200 application/json: public_inbox; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [client-messages](client-messages/AGENTS.md) (3)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages](client-messages/create-a-message/AGENTS.md) | Create a message | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; application/json: public_message_create_payload | 200 application/json: public_message; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages](client-messages/list-all-conversation-messages/AGENTS.md) | List all messages | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body | 200 application/json: array<public_message>; 401 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages/{message_id}](client-messages/update-a-message/AGENTS.md) | Update a message | path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; path message_id:integer*; application/json: public_message_update_payload | 200 application/json: public_message; 401 application/json: bad_request_error | implemented; mock-tested |

### [contact-labels](contact-labels/AGENTS.md) (2)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/contacts/{id}/labels](contact-labels/list-all-labels-of-a-contact/AGENTS.md) | List Labels | path account_id:integer*; path id:number*; sem body | 200 application/json: contact_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/contacts/{id}/labels](contact-labels/contact-add-labels/AGENTS.md) | Add Labels | path account_id:integer*; path id:number*; application/json: object | 200 application/json: contact_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [contacts](contacts/AGENTS.md) (19)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/contacts](contacts/contactlist/AGENTS.md) | List Contacts | path account_id:integer*; query sort:string [name, email, phone_number, last_activity_at, -name, -email, -phone_number, -last_activity_at]; query page:integer (default 1); sem body | 200 application/json: contacts_list_response; 400 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/contacts](contacts/contactcreate/AGENTS.md) | Create Contact | path account_id:integer*; application/json: contact_create_payload; multipart/form-data avatar from inline base64 | 200 application/json: extended_contact; 400 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/contacts/{id}](contacts/contactdetails/AGENTS.md) | Show Contact | path account_id:integer*; path id:number*; sem body | 200 application/json: contact_show_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PUT /api/v1/accounts/{account_id}/contacts/{id}](contacts/contactupdate/AGENTS.md) | Update Contact | path account_id:integer*; path id:number*; application/json: contact_update_payload; multipart/form-data avatar from inline base64 | 204 application/json: contact_base; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/contacts/{id}](contacts/contactdelete/AGENTS.md) | Delete Contact | path account_id:integer*; path id:number*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/contacts/{id}/conversations](contacts/contactconversations/AGENTS.md) | Contact Conversations | path account_id:integer*; path id:number*; sem body | 200 application/json: contact_conversations_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/contacts/search](contacts/contactsearch/AGENTS.md) | Search Contacts | path account_id:integer*; query q:string; query sort:string [name, email, phone_number, last_activity_at, -name, -email, -phone_number, -last_activity_at]; query page:integer (default 1); sem body | 200 application/json: contacts_list_response; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/contacts/export](contacts/contactexport/AGENTS.md) | Queue a contact export from Contacts | path account_id:integer*; application/json: contact_export_options / não definido | 200 sem corpo/esquema declarado; 401 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/contacts/filter](contacts/contactfilter/AGENTS.md) | Contact Filter | path account_id:integer*; query page:number; application/json: object | 200 application/json: contacts_list_response; 400 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/contacts/{id}/contact_inboxes](contacts/contactinboxcreation/AGENTS.md) | Create contact inbox | path account_id:integer*; path id:number*; application/json: object | 200 application/json: contact_inboxes; 401 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes](contacts/contactableinboxesget/AGENTS.md) | Get Contactable Inboxes | path account_id:integer*; path id:number*; sem body | 200 application/json: contactable_inboxes_response; 401 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/data_exports](contacts/contactexportcreate/AGENTS.md) | Create a data export | path account_id:integer*; application/json: contact_export_options / conversation_export_options | 200 application/json: data_export; 401 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/data_exports](contacts/dataexportlist/AGENTS.md) | List data exports | path account_id:integer*; query status:string [active]; query before_id:integer; sem body | 200 application/json: data_export_page; 401 sem corpo/esquema declarado; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/data_exports/preview](contacts/conversationexportpreview/AGENTS.md) | Preview conversation export | path account_id:integer*; application/json: conversation_export_options | 200 application/json: object; 401 sem corpo/esquema declarado; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/data_exports/{id}](contacts/dataexportshow/AGENTS.md) | View a data export | path account_id:integer*; path id:integer*; sem body | 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/data_exports/{id}/retry](contacts/dataexportretry/AGENTS.md) | Retry a failed or stalled export | path account_id:integer*; path id:integer*; sem body | 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict / object | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/data_exports/{id}/rerun](contacts/dataexportrerun/AGENTS.md) | Run a previous contact export again | path account_id:integer*; path id:integer*; sem body | 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/data_exports/{id}/download](contacts/dataexportdownload/AGENTS.md) | Download an export | path account_id:integer*; path id:integer*; sem body | 200 application/json: object; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/actions/contact_merge](contacts/contactmerge/AGENTS.md) | Merge Contacts | path account_id:integer*; application/json: object | 200 application/json: contact_base; 400 application/json: bad_request_error; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [conversation-assignments](conversation-assignments/AGENTS.md) (1)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/assignments](conversation-assignments/assign-a-conversation/AGENTS.md) | Assign Conversation | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: user; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [conversations](conversations/AGENTS.md) (15)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/conversations/meta](conversations/conversationlistmeta/AGENTS.md) | Get Conversation Counts | path account_id:integer*; query status:string [all, open, resolved, pending, snoozed] (default "open"); query q:string; query inbox_id:integer; query team_id:integer; query labels:array<string>; sem body | 200 application/json: object; 400 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/conversations](conversations/conversationlist/AGENTS.md) | Conversations List | path account_id:integer*; query assignee_type:string [me, unassigned, all, assigned] (default "all"); query status:string [all, open, resolved, pending, snoozed] (default "open"); query sort_by:string [last_activity_at_asc, last_activity_at_desc, last_message_at_desc, last_message_at_asc, created_at_asc, created_at_desc, priority_asc, priority_desc, waiting_since_asc, waiting_since_desc, priority_desc_created_at_asc, unread] (default "last_activity_at_desc"); query q:string; query inbox_id:integer; query team_id:integer; query labels:array<string>; query page:integer (default 1); sem body | 200 application/json: conversation_list; 400 application/json: bad_request_error | implemented; original tool preserved; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations](conversations/newconversation/AGENTS.md) | Create New Conversation | path account_id:integer*; application/json: conversation_create_payload | 200 application/json: object; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/filter](conversations/conversationfilter/AGENTS.md) | Conversations Filter | path account_id:integer*; query page:number; query sort_by:string [last_activity_at_asc, last_activity_at_desc, last_message_at_desc, last_message_at_asc, created_at_asc, created_at_desc, priority_asc, priority_desc, waiting_since_asc, waiting_since_desc, priority_desc_created_at_asc, unread] (default "last_activity_at_desc"); application/json: object | 200 application/json: conversation_list; 400 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}](conversations/get-details-of-a-conversation/AGENTS.md) | Conversation Details | path account_id:integer*; path conversation_id:integer*; sem body | 200 application/json: conversation_show; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; original tool preserved; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/conversations/{conversation_id}](conversations/update-conversation/AGENTS.md) | Update Conversation | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status](conversations/toggle-status-of-a-conversation/AGENTS.md) | Toggle Status | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority](conversations/toggle-priority-of-a-conversation/AGENTS.md) | Toggle Priority | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_typing_status](conversations/toggle-typing-status-of-a-conversation/AGENTS.md) | Toggle Typing Status | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/update_last_seen](conversations/conversationupdatelastseen/AGENTS.md) | Update Last Seen | path account_id:integer*; path conversation_id:integer*; sem body | 200 application/json: conversation_show; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes](conversations/update-custom-attributes-of-a-conversation/AGENTS.md) | Update Custom Attributes | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/destroy_custom_attributes](conversations/destroy-custom-attributes-of-a-conversation/AGENTS.md) | Destroy Custom Attributes | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/labels](conversations/list-all-labels-of-a-conversation/AGENTS.md) | List Labels | path account_id:integer*; path conversation_id:integer*; sem body | 200 application/json: conversation_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/labels](conversations/conversation-add-labels/AGENTS.md) | Add Labels | path account_id:integer*; path conversation_id:integer*; application/json: object | 200 application/json: conversation_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/reporting_events](conversations/get-conversation-reporting-events/AGENTS.md) | Conversation Reporting Events | path account_id:integer*; path conversation_id:integer*; sem body | 200 application/json: array<reporting_event>; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [custom-attributes](custom-attributes/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/custom_attribute_definitions](custom-attributes/get-account-custom-attribute/AGENTS.md) | List all custom attributes in an account | path account_id:integer*; query attribute_model:string [0, 1]*; sem body | 200 application/json: array<custom_attribute>; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/custom_attribute_definitions](custom-attributes/add-new-custom-attribute-to-account/AGENTS.md) | Add a new custom attribute | path account_id:integer*; application/json: custom_attribute_create_update_payload | 200 application/json: custom_attribute; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](custom-attributes/get-details-of-a-single-custom-attribute/AGENTS.md) | Get a custom attribute details | path account_id:integer*; path id:integer*; sem body | 200 application/json: custom_attribute; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](custom-attributes/update-custom-attribute-in-account/AGENTS.md) | Update custom attribute in Account | path account_id:integer*; path id:integer*; application/json: custom_attribute_create_update_payload | 200 application/json: custom_attribute; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](custom-attributes/delete-custom-attribute-from-account/AGENTS.md) | Remove a custom attribute from account | path account_id:integer*; path id:integer*; sem body | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [custom-filters](custom-filters/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/custom_filters](custom-filters/list-all-filters/AGENTS.md) | List all custom filters | path account_id:integer*; query filter_type:string [conversation, contact, report]; sem body | 200 application/json: array<custom_filter>; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/custom_filters](custom-filters/create-a-custom-filter/AGENTS.md) | Create a custom filter | path account_id:integer*; query filter_type:string [conversation, contact, report]; application/json: custom_filter_create_update_payload | 200 application/json: custom_filter; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](custom-filters/get-details-of-a-single-custom-filter/AGENTS.md) | Get a custom filter details | path account_id:integer*; path custom_filter_id:integer*; sem body | 200 application/json: custom_filter; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](custom-filters/update-a-custom-filter/AGENTS.md) | Update a custom filter | path account_id:integer*; path custom_filter_id:integer*; application/json: custom_filter_create_update_payload | 200 application/json: custom_filter; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](custom-filters/delete-a-custom-filter/AGENTS.md) | Delete a custom filter | path account_id:integer*; path custom_filter_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [help-center](help-center/AGENTS.md) (6)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /api/v1/accounts/{account_id}/portals](help-center/add-new-portal-to-account/AGENTS.md) | Add a new portal | path account_id:integer*; application/json: portal_create_update_payload | 200 application/json: portal; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/portals](help-center/get-portal/AGENTS.md) | List all portals in an account | path account_id:integer*; sem body | 200 application/json: portal; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/portals/{portal_slug}](help-center/get-details-of-a-single-portal/AGENTS.md) | Get a portal details | path account_id:integer*; path portal_slug:string*; sem body | 200 application/json: portal_item; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/portals/{portal_slug}](help-center/update-portal-to-account/AGENTS.md) | Update a portal | path account_id:integer*; path portal_slug:string*; application/json: portal_create_update_payload | 200 application/json: portal_single; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/portals/{portal_slug}/categories](help-center/add-new-category-to-account/AGENTS.md) | Add a new category | path account_id:integer*; path portal_slug:string*; application/json: category_create_update_payload | 200 application/json: category; 403 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/portals/{portal_slug}/articles](help-center/add-new-article-to-account/AGENTS.md) | Add a new article | path account_id:integer*; path portal_slug:string*; application/json: article_create_update_payload | 200 application/json: article; 403 application/json: bad_request_error | implemented; mock-tested |

### [inboxes](inboxes/AGENTS.md) (13)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/branded_email_layout](inboxes/getaccountbrandedemaillayout/AGENTS.md) | Get account branded email layout | path account_id:integer*; sem body | 200 application/json: branded_email_layout; 401 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/branded_email_layout](inboxes/updateaccountbrandedemaillayout/AGENTS.md) | Update account branded email layout | path account_id:integer*; application/json: account_branded_email_layout_payload | 200 application/json: branded_email_layout; 401 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/inboxes](inboxes/listallinboxes/AGENTS.md) | List all inboxes | path account_id:integer*; sem body | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/inboxes](inboxes/inboxcreation/AGENTS.md) | Create an inbox | path account_id:integer*; application/json: inbox_create_payload | 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/inboxes/{id}](inboxes/getinbox/AGENTS.md) | Get an inbox | path account_id:integer*; path id:number*; sem body | 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/inboxes/{id}](inboxes/updateinbox/AGENTS.md) | Update Inbox | path account_id:integer*; path id:number*; application/json: inbox_update_payload | 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/inboxes/{id}/message_templates](inboxes/listwhatsappmessagetemplates/AGENTS.md) | List WhatsApp message templates | path account_id:integer*; path id:number*; query name:string; sem body | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/inboxes/{id}/agent_bot](inboxes/getinboxagentbot/AGENTS.md) | Show Inbox Agent Bot | path account_id:integer*; path id:number*; sem body | 204 application/json: agent_bot; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/inboxes/{id}/set_agent_bot](inboxes/updateagentbot/AGENTS.md) | Add or remove agent bot | path account_id:integer*; path id:number*; application/json: object | 204 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/inbox_members/{inbox_id}](inboxes/get-inbox-members/AGENTS.md) | List Agents in Inbox | path account_id:integer*; path inbox_id:integer*; sem body | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/inbox_members](inboxes/add-new-agent-to-inbox/AGENTS.md) | Add a New Agent | path account_id:integer*; application/json: object | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/inbox_members](inboxes/update-agents-in-inbox/AGENTS.md) | Update Agents in Inbox | path account_id:integer*; application/json: object | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/inbox_members](inboxes/delete-agent-in-inbox/AGENTS.md) | Remove an Agent from Inbox | path account_id:integer*; application/json: object | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |

### [integrations](integrations/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/integrations/apps](integrations/get-details-of-all-integrations/AGENTS.md) | List all the Integrations | path account_id:integer*; sem body | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/integrations/hooks](integrations/create-an-integration-hook/AGENTS.md) | Create an integration hook | path account_id:integer*; application/json: integrations_hook_create_payload | 200 application/json: integrations_hook; 401 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/integrations/hooks/{hook_id}](integrations/update-an-integrations-hook/AGENTS.md) | Update an Integration Hook | path account_id:integer*; path hook_id:integer*; application/json: integrations_hook_update_payload | 200 application/json: integrations_hook; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/integrations/hooks/{hook_id}](integrations/delete-an-integration-hook/AGENTS.md) | Delete an Integration Hook | path account_id:integer*; path hook_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [labels](labels/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/labels](labels/list-all-labels/AGENTS.md) | List all labels | path account_id:integer*; sem body | 200 application/json: object; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/labels](labels/create-a-label/AGENTS.md) | Create a label | path account_id:integer*; application/json: label_create_update_payload | 200 application/json: label; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/labels/{id}](labels/get-details-of-a-single-label/AGENTS.md) | Get a label | path account_id:integer*; path id:number*; sem body | 200 application/json: label; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/labels/{id}](labels/update-a-label/AGENTS.md) | Update a label | path account_id:integer*; path id:number*; application/json: label_create_update_payload | 200 application/json: label; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/labels/{id}](labels/delete-a-label/AGENTS.md) | Delete a label | path account_id:integer*; path id:number*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [messages](messages/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages](messages/list-all-messages/AGENTS.md) | Get messages | path account_id:integer*; path conversation_id:integer*; query after:integer; query before:integer; sem body | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages](messages/create-a-new-message-in-a-conversation/AGENTS.md) | Create New Message | path account_id:integer*; path conversation_id:integer*; application/json: conversation_message_create_payload; multipart/form-data attachments from inline base64 | 200 application/json: generic_id / message; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock and synthetic transport tested |
| [PATCH /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}](messages/update-message-status/AGENTS.md) | Update message status | path account_id:integer*; path conversation_id:integer*; path message_id:integer*; application/json: object | 200 application/json: generic_id / message; 401 application/json: bad_request_error; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}](messages/delete-a-message/AGENTS.md) | Delete a message | path account_id:integer*; path conversation_id:integer*; path message_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [platform-account-users](platform-account-users/AGENTS.md) (3)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /platform/api/v1/accounts/{account_id}/account_users](platform-account-users/list-all-account-users/AGENTS.md) | List all Account Users | path account_id:integer*; sem body | 200 application/json: account_user; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /platform/api/v1/accounts/{account_id}/account_users](platform-account-users/create-an-account-user/AGENTS.md) | Create an Account User | path account_id:integer*; application/json: account_user_create_update_payload | 200 application/json: object; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /platform/api/v1/accounts/{account_id}/account_users](platform-account-users/delete-an-account-user/AGENTS.md) | Delete an Account User | path account_id:integer*; query user_id:integer* (extensão validada pelo controller, ausente no Swagger); confirmação local confirm_delete:true; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; HTTP 200 significa pedido aceite, não confirma remoção |

### [platform-accounts](platform-accounts/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /platform/api/v1/accounts](platform-accounts/create-an-account/AGENTS.md) | Create an Account | sem parâmetros; application/json: account_create_update_payload | 200 application/json: platform_account; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /platform/api/v1/accounts/{account_id}](platform-accounts/get-details-of-an-account/AGENTS.md) | Get an account details | path account_id:integer*; sem body | 200 application/json: platform_account; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /platform/api/v1/accounts/{account_id}](platform-accounts/update-an-account/AGENTS.md) | Update an account | path account_id:integer*; application/json: account_create_update_payload | 200 application/json: platform_account; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /platform/api/v1/accounts/{account_id}](platform-accounts/delete-an-account/AGENTS.md) | Delete an Account | path account_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [platform-agentbots](platform-agentbots/AGENTS.md) (5)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /platform/api/v1/agent_bots](platform-agentbots/list-all-agent-bots/AGENTS.md) | List all AgentBots | sem parâmetros; sem body | 200 application/json: array<agent_bot>; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /platform/api/v1/agent_bots](platform-agentbots/create-an-agent-bot/AGENTS.md) | Create an Agent Bot | sem parâmetros; application/json: platform_agent_bot_create_update_payload | 200 application/json: agent_bot; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /platform/api/v1/agent_bots/{id}](platform-agentbots/get-details-of-a-single-agent-bot/AGENTS.md) | Get an agent bot details | path id:integer*; sem body | 200 application/json: agent_bot; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /platform/api/v1/agent_bots/{id}](platform-agentbots/update-an-agent-bot/AGENTS.md) | Update an agent bot | path id:integer*; application/json: platform_agent_bot_create_update_payload | 200 application/json: agent_bot; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /platform/api/v1/agent_bots/{id}](platform-agentbots/delete-an-agent-bot/AGENTS.md) | Delete an AgentBot | path id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |

### [platform-users](platform-users/AGENTS.md) (6)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [POST /platform/api/v1/users](platform-users/create-a-user/AGENTS.md) | Create a User | sem parâmetros; application/json: user_create_update_payload | 200 application/json: user; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /platform/api/v1/users/{id}](platform-users/get-details-of-a-user/AGENTS.md) | Get an user details | path id:integer*; sem body | 200 application/json: user; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /platform/api/v1/users/{id}](platform-users/update-a-user/AGENTS.md) | Update a user | path id:integer*; application/json: user_create_update_payload | 200 application/json: user; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /platform/api/v1/users/{id}](platform-users/delete-a-user/AGENTS.md) | Delete a User | path id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /platform/api/v1/users/{id}/login](platform-users/get-sso-url-of-a-user/AGENTS.md) | Get User SSO Link | path id:integer*; sem body | 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /platform/api/v1/users/{id}/token](platform-users/post-user-token/AGENTS.md) | Get User Access Token | path id:integer*; sem body | 200 application/json: object; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado | implemented; mock-tested |

### [profile](profile/AGENTS.md) (2)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/profile](profile/fetchprofile/AGENTS.md) | Fetch user profile | sem parâmetros; sem body | 200 application/json: user; 401 application/json: bad_request_error | implemented; mock-tested |
| [PUT /api/v1/profile](profile/updateprofile/AGENTS.md) | Update user profile | sem parâmetros; application/json: object; multipart/form-data avatar from inline base64 | 200 application/json: user; 401 sem corpo/esquema declarado | implemented; mock-tested |

### [reports](reports/AGENTS.md) (13)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/reporting_events](reports/get-account-reporting-events/AGENTS.md) | Account Reporting Events | path account_id:integer*; query page:integer (default 1); query since:string; query until:string; query inbox_id:number; query user_id:number; query name:string; sem body | 200 application/json: reporting_events_list_response; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports](reports/list-all-conversation-statistics/AGENTS.md) | Get Account reports | path account_id:integer*; query metric:string [conversations_count, incoming_messages_count, outgoing_messages_count, avg_first_response_time, avg_resolution_time, resolutions_count]*; query type:string [account, agent, inbox, label, team]*; query id:string; query since:string; query until:string; sem body | 200 application/json: array<object>; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/summary](reports/list-all-conversation-statistics-summary/AGENTS.md) | Get Account reports summary | path account_id:integer*; query type:string [account, agent, inbox, label, team]*; query id:string; query since:string; query until:string; sem body | 200 application/json: account_summary; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/conversations_summary](reports/downloadconversationsummary/AGENTS.md) | Download aggregate conversation metrics as CSV | path account_id:integer*; query since:integer*; query until:integer*; query business_hours:boolean; sem body | 200 text/csv: string; 401 sem corpo/esquema declarado | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/conversations](reports/get-account-conversation-metrics/AGENTS.md) | Account Conversation Metrics | path account_id:integer*; query type:string [account]*; sem body | 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/conversations/](reports/get-agent-conversation-metrics/AGENTS.md) | Agent Conversation Metrics | path account_id:integer*; query type:string [agent]*; query user_id:string; sem body | 200 application/json: array<agent_conversation_metrics>; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/summary_reports/channel](reports/get-channel-summary-report/AGENTS.md) | Get conversation statistics grouped by channel type | path account_id:integer*; query since:string; query until:string; sem body | 200 application/json: channel_summary; 400 application/json: bad_request_error; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/summary_reports/inbox](reports/get-inbox-summary-report/AGENTS.md) | Get conversation statistics grouped by inbox | path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body | 200 application/json: inbox_summary; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/summary_reports/agent](reports/get-agent-summary-report/AGENTS.md) | Get conversation statistics grouped by agent | path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body | 200 application/json: agent_summary; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/summary_reports/team](reports/get-team-summary-report/AGENTS.md) | Get conversation statistics grouped by team | path account_id:integer*; query since:string; query until:string; query business_hours:boolean; sem body | 200 application/json: team_summary; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/first_response_time_distribution](reports/get-first-response-time-distribution/AGENTS.md) | Get first response time distribution by channel | path account_id:integer*; query since:string; query until:string; sem body | 200 application/json: first_response_time_distribution; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/inbox_label_matrix](reports/get-inbox-label-matrix/AGENTS.md) | Get inbox-label matrix report | path account_id:integer*; query since:string; query until:string; query inbox_ids:array<integer>; query label_ids:array<integer>; sem body | 200 application/json: inbox_label_matrix; 403 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v2/accounts/{account_id}/reports/outgoing_messages_count](reports/get-outgoing-messages-count/AGENTS.md) | Get outgoing messages count grouped by entity | path account_id:integer*; query since:string; query until:string; query group_by:string [agent, team, inbox, label]*; sem body | 200 application/json: outgoing_messages_count; 403 application/json: bad_request_error | implemented; mock-tested |

### [special-conversation](special-conversation/AGENTS.md) (1)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /accounts/{account_id}/conversations/{conversation_id}/messages](special-conversation/getconversationmessages/AGENTS.md) | Get messages from a conversation | path account_id:integer*; path conversation_id:number*; sem body | 200 application/json: conversation_messages | not applicable; no official v4.21.0 route and no tool registered; do not duplicate V1 |

### [special-csat-survey-page](special-csat-survey-page/AGENTS.md) (1)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /survey/responses/{conversation_uuid}](special-csat-survey-page/get-csat-survey-page/AGENTS.md) | Get CSAT survey page | path conversation_uuid:integer*; sem body | 200 sem corpo/esquema declarado | implemented; mock-tested |

### [teams](teams/AGENTS.md) (9)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/teams](teams/list-all-teams/AGENTS.md) | List all teams | path account_id:integer*; sem body | 200 application/json: array<team>; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/teams](teams/create-a-team/AGENTS.md) | Create a team | path account_id:integer*; application/json: team_create_update_payload | 200 application/json: team; 401 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/teams/{team_id}](teams/get-details-of-a-single-team/AGENTS.md) | Get a team details | path account_id:integer*; path team_id:integer*; sem body | 200 application/json: team; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/teams/{team_id}](teams/update-a-team/AGENTS.md) | Update a team | path account_id:integer*; path team_id:integer*; application/json: team_create_update_payload | 200 application/json: team; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/teams/{team_id}](teams/delete-a-team/AGENTS.md) | Delete a team | path account_id:integer*; path team_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [GET /api/v1/accounts/{account_id}/teams/{team_id}/team_members](teams/get-team-members/AGENTS.md) | List Agents in Team | path account_id:integer*; path team_id:integer*; sem body | 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/teams/{team_id}/team_members](teams/add-new-agent-to-team/AGENTS.md) | Add a New Agent | path account_id:integer*; path team_id:integer*; application/json: object | 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/teams/{team_id}/team_members](teams/update-agents-in-team/AGENTS.md) | Update Agents in Team | path account_id:integer*; path team_id:integer*; application/json: object | 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/teams/{team_id}/team_members](teams/delete-agent-in-team/AGENTS.md) | Remove an Agent from Team | path account_id:integer*; path team_id:integer*; application/json: object | 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error | implemented; mock-tested |

### [webhooks](webhooks/AGENTS.md) (4)

| Método e rota | Responsabilidade | Entrada (path/query/body) | Resposta HTTP / formato | Estado |
| --- | --- | --- | --- | --- |
| [GET /api/v1/accounts/{account_id}/webhooks](webhooks/list-all-webhooks/AGENTS.md) | List all webhooks | path account_id:integer*; sem body | 200 application/json: array<webhook>; 401 application/json: bad_request_error | implemented; mock-tested |
| [POST /api/v1/accounts/{account_id}/webhooks](webhooks/create-a-webhook/AGENTS.md) | Add a webhook | path account_id:integer*; application/json: webhook_create_update_payload | 200 application/json: webhook; 401 application/json: bad_request_error | implemented; mock-tested |
| [PATCH /api/v1/accounts/{account_id}/webhooks/{webhook_id}](webhooks/update-a-webhook/AGENTS.md) | Update a webhook object | path account_id:integer*; path webhook_id:integer*; application/json: webhook_create_update_payload | 200 application/json: webhook; 401 application/json: bad_request_error | implemented; mock-tested |
| [DELETE /api/v1/accounts/{account_id}/webhooks/{webhook_id}](webhooks/delete-a-webhook/AGENTS.md) | Delete a webhook | path account_id:integer*; path webhook_id:integer*; sem body | 200 sem corpo/esquema declarado; 401 application/json: object; 404 application/json: bad_request_error | implemented; mock-tested |

## Regra de integração

Somente o coordenador poderá atualizar src/index.ts e serviços/esquemas compartilhados durante a próxima fase, evitando conflitos entre workers. Nenhuma alteração de produção, publicação ou chamada real está autorizada nesta fase.
