#!/bin/bash
ACCESS_TOKEN="APP_USR-8591265481950411-061713-3edabe82f62294c818f139bc3cd401cd-3480422544"
PUB_KEY="APP_USR-2f107b57-cbe7-42a0-a758-6d9902428164"
BUYER_EMAIL="test_user_3328382918068884145@testuser.com"

echo "=== gerar novo card token ==="
curl -s -X POST "https://api.mercadopago.com/v1/card_tokens?public_key=$PUB_KEY" \
  -H "Content-Type: application/json" \
  -d '{"card_number":"5031433215406351","expiration_month":11,"expiration_year":2030,"security_code":"123","cardholder":{"name":"APRO","identification":{"type":"CPF","number":"19119119100"}}}' \
  -o /tmp/ct3.json
cat /tmp/ct3.json; echo
CARD_TOKEN=$(python3 -c "import json;print(json.load(open('/tmp/ct3.json'))['id'])")

echo "=== chamar /v1/payments direto na API MP ==="
curl -s -X POST "https://api.mercadopago.com/v1/payments" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Idempotency-Key: test-$(date +%s)" \
  -d "{
    \"transaction_amount\": 100,
    \"token\": \"$CARD_TOKEN\",
    \"description\": \"Teste FTL\",
    \"installments\": 1,
    \"payment_method_id\": \"master\",
    \"issuer_id\": \"310\",
    \"payer\": { \"email\": \"$BUYER_EMAIL\", \"identification\": { \"type\": \"CPF\", \"number\": \"19119119100\" } }
  }" -w "\nSTATUS:%{http_code}\n"
