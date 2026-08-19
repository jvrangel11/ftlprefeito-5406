#!/bin/bash
COOKIE="__Secure-better-auth.session_token=F4wuzPgX9wAW6v9970OXEmTPk1TrPy8J.sVlkp4bD602gemCOa1vNmiZUqcZiblVwq3LeUoElNhM%3D"
echo "--- /api/auth/get-session (cookie) ---"
curl -s "http://localhost:4200/api/auth/get-session" -H "Cookie: $COOKIE" -w "\nSTATUS:%{http_code}\n"
