#!/bin/bash
set -e
BASE="http://localhost:4200"
COOKIE="__Secure-better-auth.session_token=F4wuzPgX9wAW6v9970OXEmTPk1TrPy8J.sVlkp4bD602gemCOa1vNmiZUqcZiblVwq3LeUoElNhM%3D"
BUYER_EMAIL="test_user_3328382918068884145@testuser.com"
PUB_KEY="APP_USR-2f107b57-cbe7-42a0-a758-6d9902428164"

echo "=== 1. Criar pedido ==="
curl -s -X POST "$BASE/api/orders" \
  -H "Content-Type: application/json" -H "Cookie: $COOKIE" \
  -d "{
    \"items\":[{\"productId\":13,\"quantity\":1,\"size\":\"M\"}],
    \"paymentMethod\":\"credit_card\",
    \"shippingAddress\":{\"name\":\"Teste Checkout\",\"email\":\"$BUYER_EMAIL\",\"zip\":\"01310100\",\"street\":\"Av Paulista\",\"number\":\"1000\",\"complement\":\"\",\"neighborhood\":\"Bela Vista\",\"city\":\"Sao Paulo\",\"state\":\"SP\"},
    \"shippingCost\":29.9,
    \"couponCode\":null
  }" -o /tmp/order2.json
cat /tmp/order2.json
ORDER_NUMBER=$(python3 -c "import json;print(json.load(open('/tmp/order2.json'))['order']['orderNumber'])")
echo ""
echo "orderNumber: $ORDER_NUMBER"

echo "=== 2. Gerar card token (teste APRO - aprovado) ==="
curl -s -X POST "https://api.mercadopago.com/v1/card_tokens?public_key=$PUB_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "card_number": "5031433215406351",
    "expiration_month": 11,
    "expiration_year": 2030,
    "security_code": "123",
    "cardholder": { "name": "APRO", "identification": { "type": "CPF", "number": "19119119100" } }
  }' -o /tmp/cardtoken2.json
cat /tmp/cardtoken2.json
CARD_TOKEN=$(python3 -c "import json;print(json.load(open('/tmp/cardtoken2.json'))['id'])")
echo ""
echo "card token: $CARD_TOKEN"

echo "=== 3. Processar pagamento ==="
curl -s -X POST "$BASE/api/payments/process" \
  -H "Content-Type: application/json" -H "Cookie: $COOKIE" \
  -d "{
    \"formData\": {
      \"token\": \"$CARD_TOKEN\",
      \"payment_method_id\": \"master\",
      \"issuer_id\": \"310\",
      \"installments\": 1,
      \"payer\": { \"email\": \"$BUYER_EMAIL\", \"identification\": { \"type\": \"CPF\", \"number\": \"19119119100\" } }
    },
    \"orderNumber\": \"$ORDER_NUMBER\",
    \"paymentMethod\": \"credit_card\"
  }" -w "\nSTATUS:%{http_code}\n"
