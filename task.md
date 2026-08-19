# Checkout fix — auditoria completa

## Causa raiz confirmada (testado via curl direto na API MP, fora do nosso código)
A conta/aplicação MP usada (test user 3480422544) está provisionada no modelo NOVO
"Checkout Transparente via Orders API". A API legada `/v1/payments` (classes `Preference`
usada para preferenceId + `Payment.create()`) está BLOQUEADA para essa conta e retorna
sempre `401 Unauthorized use of live credentials` — testei PIX e cartão direto na API,
sem passar pelo nosso backend, e ambos falham do mesmo jeito. GET /v1/payments/:id
também retorna 404 (bloqueado).

A API NOVA `/v1/orders` (`Order` client do SDK) funciona perfeitamente:
- Cartão (visa teste 4235 6477 2802 5682 APRO) → 201, status "processed"/"accredited"
- PIX → 201, status "action_required"/"waiting_transfer" com qr_code + qr_code_base64 + ticket_url
- GET /v1/orders/:id → funciona (usar para webhook)
- Card "master" teste é ambíguo (existe como credit_card E prepaid_card) → causa erro
  "invalid_transaction_amount". Usar "visa" ou os cartões de teste corretos por tipo.

## Plano de migração
1. orders.ts: criar pedido local (sem chamar MP ainda — Orders API precisa do token do
   cartão que só existe depois que o Brick roda no frontend). Remover Preference/preferenceId.
2. checkout.tsx: Brick não precisa de preferenceId para Checkout Transparente — só amount.
   Ir direto pro step "processing" assim que o pedido local for criado.
3. payments.ts: trocar Payment.create() (legacy) por Order.create() (Orders API) com
   o formData do Brick. Mapear payment_method.type conforme paymentMethod (pix→bank_transfer,
   credit_card→credit_card). Salvar pixQrCode/pixCode se PIX.
4. webhooks.ts: trocar Payment.get() por Order.get() usando external_reference.
5. Corrigir bug de log "[object Object]" — serializar erro corretamente.
6. Rebuild + restart + reteste ponta a ponta.

## Status: EXECUTANDO
