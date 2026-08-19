#!/bin/bash
TOKEN="F4wuzPgX9wAW6v9970OXEmTPk1TrPy8J.sVlkp4bD602gemCOa1vNmiZUqcZiblVwq3LeUoElNhM="
echo "--- /api/orders/my ---"
curl -s "http://localhost:4200/api/orders/my" -H "Authorization: Bearer $TOKEN" -w "\nSTATUS:%{http_code}\n"
echo "--- /api/auth/get-session ---"
curl -s "http://localhost:4200/api/auth/get-session" -H "Authorization: Bearer $TOKEN" -w "\nSTATUS:%{http_code}\n"
