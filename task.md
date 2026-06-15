# FTL WEAR — Build Status

## Issue: DATABASE_URL não carregando

**Error**: `LibsqlError: URL_INVALID: The URL 'undefined'`

**Root Cause**: `process.env.DATABASE_URL` é undefined quando `db/index.ts` tenta usar.
- `.env` existe em `/home/user/ftl-wear/.env`
- Variável `DATABASE_URL` está ali
- Mas processo Node/Bun não consegue ler

**Attempted Solutions**:
1. ✗ `bun src/server.ts` (sem env vars)
2. ✗ `dotenv` + `loadSync()` (não funcionou)
3. ✗ `bun --env-file=.env` (não funcionou)
4. ✗ `export $(cat .env | xargs)` (não passou para child process)

**Next Steps**:
- [ ] Editar `src/api/database/index.ts` para ler do `.env` explicitamente
- [ ] Ou criar um `run-api.sh` script que passa env vars corretamente
- [ ] Ou usar o Bun `Bun.env` API se disponível

## Files Status

**Pages Written** ✓
- `src/web/pages/index.tsx`
- `src/web/pages/produtos.tsx`
- `src/web/pages/produto.tsx`
- `src/web/pages/carrinho.tsx`
- `src/web/pages/checkout.tsx`
- `src/web/pages/entrar.tsx`
- `src/web/pages/conta.tsx`
- `src/web/pages/admin/index.tsx`

**Components Written** ✓
- `src/web/app.tsx` (with routes)
- `src/web/components/provider.tsx` (QueryClient)
- `src/web/components/Navbar.tsx`
- `src/web/components/Footer.tsx`
- `src/web/components/ProductCard.tsx`
- `src/web/components/WhatsAppButton.tsx`

**API Written** ✓
- All routes
- All middleware
- Auth with Better Auth

**Blocking Issue**: Server won't start due to `.env` not being loaded
