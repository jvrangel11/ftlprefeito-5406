#!/bin/bash
set -e
BASE="http://localhost:4200"
EMAIL="teste_checkout_$(date +%s)@ftlwear.com.br"
echo "email: $EMAIL"
curl -s -X POST "$BASE/api/auth/sign-up/email" -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"Teste123456\",\"name\":\"Teste Checkout\"}" \
  -D /tmp/signup_headers.txt -o /tmp/signup_body.json
echo "--- headers ---"; cat /tmp/signup_headers.txt
echo "--- body ---"; cat /tmp/signup_body.json
echo "$EMAIL" > /tmp/test_email.txt
