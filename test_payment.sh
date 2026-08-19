#!/bin/bash
set -e
PUB_KEY="APP_USR-2f107b57-cbe7-42a0-a758-6d9902428164"
ORDER_NUMBER="FTL-MS9CPEK6-169H"

echo "--- 1. Criar card token via API MP (simulando o que o Brick faz no browser) ---"
curl -s -X POST "https://api.mercadopago.com/v1/card_tokens?public_key=$PUB_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "card_number": "5031433215406351",
    "expiration_month": 11,
    "expiration_year": 2030,
    "security_code": "123",
    "cardholder": { "name": "APRO", "identification": { "type": "CPF", "number": "19119119100" } }
  }' -o /tmp/cardtoken.json
cat /tmp/cardtoken.json
echo ""

TOKEN=$(cat /tmp/cardtoken.json | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
echo "card token: $TOKEN"

if [ -z "$TOKEN" ]; then
  echo "FALHOU ao gerar card token — abortando"
  exit 1
fi

echo "--- 2. Chamar /api/payments/process ---"
COOKIE="__Secure-better-auth.session_token=F4wuzPgX9wAW6v9970OXEmTPk1TrPy8J.sVlkp4bD602gemCOa1vNmiZUqcZiblVwq3LeUoElNhM%3D"
curl -s -X POST "http://localhost:4200/api/payments/process" \
  -H "Content-Type: application/json" \
  -H "Cookie: $COOKIE" \
  -d "{
    \"formData\": {
      \"token\": \"$TOKEN\",
      \"payment_method_id\": \"master\",
      \"issuer_id\": \"310\",
      \"installments\": 1,
      \"payer\": { \"email\": \"test_user@testuser.com\", \"identification\": { \"type\": \"CPF\", \"number\": \"19119119100\" } }
    },
    \"orderNumber\": \"$ORDER_NUMBER\",
    \"paymentMethod\": \"credit_card\"
  }" -w "\nSTATUS:%{http_code}\n"
