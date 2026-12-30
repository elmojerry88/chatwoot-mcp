# AGENTS.md — contacts

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/contacts](contactlist/AGENTS.md)

- Responsabilidade: List Contacts
- Nome MCP proposto: `chatwoot_list_contacts`
- Entrada: path account_id:integer*; query sort:string [name, email, phone_number, last_activity_at, -name, -email, -phone_number, -last_activity_at]; query page:integer (default 1); sem body
- Respostas: 200 application/json: contacts_list_response; 400 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/contacts](contactcreate/AGENTS.md)

- Responsabilidade: Create Contact
- Nome MCP proposto: `chatwoot_create_contact`
- Entrada: path account_id:integer*; application/json: contact_create_payload
- Respostas: 200 application/json: extended_contact; 400 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/contacts/{id}](contactdetails/AGENTS.md)

- Responsabilidade: Show Contact
- Nome MCP proposto: `chatwoot_get_contact_details`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: contact_show_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PUT /api/v1/accounts/{account_id}/contacts/{id}](contactupdate/AGENTS.md)

- Responsabilidade: Update Contact
- Nome MCP proposto: `chatwoot_update_contact`
- Entrada: path account_id:integer*; path id:number*; application/json: contact_update_payload
- Respostas: 204 application/json: contact_base; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/contacts/{id}](contactdelete/AGENTS.md)

- Responsabilidade: Delete Contact
- Nome MCP proposto: `chatwoot_delete_contact`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/contacts/{id}/conversations](contactconversations/AGENTS.md)

- Responsabilidade: Contact Conversations
- Nome MCP proposto: `chatwoot_list_contact_conversations`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: contact_conversations_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/contacts/search](contactsearch/AGENTS.md)

- Responsabilidade: Search Contacts
- Nome MCP proposto: `chatwoot_search_contacts`
- Entrada: path account_id:integer*; query q:string; query sort:string [name, email, phone_number, last_activity_at, -name, -email, -phone_number, -last_activity_at]; query page:integer (default 1); sem body
- Respostas: 200 application/json: contacts_list_response; 401 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/contacts/export](contactexport/AGENTS.md)

- Responsabilidade: Queue a contact export from Contacts
- Nome MCP proposto: `chatwoot_export_contacts`
- Entrada: path account_id:integer*; application/json: contact_export_options / não definido
- Respostas: 200 sem corpo/esquema declarado; 401 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/contacts/filter](contactfilter/AGENTS.md)

- Responsabilidade: Contact Filter
- Nome MCP proposto: `chatwoot_filter_contacts`
- Entrada: path account_id:integer*; query page:number; application/json: object
- Respostas: 200 application/json: contacts_list_response; 400 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/contacts/{id}/contact_inboxes](contactinboxcreation/AGENTS.md)

- Responsabilidade: Create contact inbox
- Nome MCP proposto: `chatwoot_create_contact_inbox`
- Entrada: path account_id:integer*; path id:number*; application/json: object
- Respostas: 200 application/json: contact_inboxes; 401 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes](contactableinboxesget/AGENTS.md)

- Responsabilidade: Get Contactable Inboxes
- Nome MCP proposto: `chatwoot_get_contactable_inboxes`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: contactable_inboxes_response; 401 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/data_exports](contactexportcreate/AGENTS.md)

- Responsabilidade: Create a data export
- Nome MCP proposto: `chatwoot_create_contact_export`
- Entrada: path account_id:integer*; application/json: contact_export_options / conversation_export_options
- Respostas: 200 application/json: data_export; 401 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/data_exports](dataexportlist/AGENTS.md)

- Responsabilidade: List data exports
- Nome MCP proposto: `chatwoot_list_data_exports`
- Entrada: path account_id:integer*; query status:string [active]; query before_id:integer; sem body
- Respostas: 200 application/json: data_export_page; 401 sem corpo/esquema declarado; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/data_exports/preview](conversationexportpreview/AGENTS.md)

- Responsabilidade: Preview conversation export
- Nome MCP proposto: `chatwoot_preview_conversation_export`
- Entrada: path account_id:integer*; application/json: conversation_export_options
- Respostas: 200 application/json: object; 401 sem corpo/esquema declarado; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/data_exports/{id}](dataexportshow/AGENTS.md)

- Responsabilidade: View a data export
- Nome MCP proposto: `chatwoot_get_data_export`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/data_exports/{id}/retry](dataexportretry/AGENTS.md)

- Responsabilidade: Retry a failed or stalled export
- Nome MCP proposto: `chatwoot_retry_data_export`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict / object
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/data_exports/{id}/rerun](dataexportrerun/AGENTS.md)

- Responsabilidade: Run a previous contact export again
- Nome MCP proposto: `chatwoot_rerun_data_export`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: data_export; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado; 409 application/json: data_export_capacity_conflict; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/data_exports/{id}/download](dataexportdownload/AGENTS.md)

- Responsabilidade: Download an export
- Nome MCP proposto: `chatwoot_download_data_export`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: object; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/actions/contact_merge](contactmerge/AGENTS.md)

- Responsabilidade: Merge Contacts
- Nome MCP proposto: `chatwoot_merge_contacts`
- Entrada: path account_id:integer*; application/json: object
- Respostas: 200 application/json: contact_base; 400 application/json: bad_request_error; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
