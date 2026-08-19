#!/bin/bash
set -e
BASE="http://localhost:4200"
TOKEN="F4wuzPgX9wAW6v9970OXEmTPk1TrPy8J.sVlkp4bD602gemCOa1vNmiZUqcZiblVwq3LeUoElNhM="
# token from set-auth-token header, urldecoded
curl -s -X POST "$BASE/api/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "items":[{"productId":13,"quantity":1,"size":"M"}],
    "paymentMethod":"credit_card",
    "shippingAddress":{"name":"Teste Checkout","zip":"01310100","street":"Av Paulista","number":"1000","complement":"","neighborhood":"Bela Vista","city":"São Paulo","state":"SP"},
    "shippingCost":29.9,
    "couponCode":null
  }' -D /tmp/order_headers.txt -o /tmp/order_body.json
echo "--- status ---"; head -1 /tmp/order_headers.txt
echo "--- body ---"; cat /tmp/order_body.json
