# DEBUG - Solução para Loading Infinito

## 🔍 Problema Identificado

O loading infinito acontece quando:
1. O usuário faz login com sucesso
2. O Auth do Supabase autentica corretamente
3. **Mas o perfil não é encontrado na tabela `profiles`**
4. O `fetchProfile` falha e não seta `loading = false`

## 🛠️ Soluções

### Solução 1: Verificar Setup do Supabase

1. **Execute o SQL completo** em `sql/schema.sql` no Supabase
2. **Verifique se o trigger foi criado**:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

3. **Verifique RLS policies**:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'profiles';
   ```

### Solução 2: Criar Perfil Manualmente

Se o trigger não funcionar, crie o perfil manualmente:

1. Faça login na app
2. Vá no Supabase → Authentication → Users
3. Copie o ID do usuário
4. Vá em Database → Table Editor → profiles
5. Insira manualmente:
   ```sql
   INSERT INTO profiles (id, name, role)
   VALUES ('user_id_aqui', 'Nome do Usuário', 'customer');
   ```

### Solução 3: Desabilitar RLS Temporariamente

Para teste, desabilite RLS na tabela profiles:

```sql
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
```

### Solução 4: Verificar URL e Keys

Confirme no `.env`:
- `VITE_SUPABASE_URL` está correta
- `VITE_SUPABASE_ANON_KEY` é a chave ANON (não service_role)

## 🐛 Debug Steps

1. **Abra o Console do Browser** (F12)
2. **Faça login** e observe os logs
3. **Verifique os erros**:
   - Auth errors (Supabase)
   - Network errors (aba Network)
   - Console errors (aba Console)

## 🚀 Comando SQL de Debug

Execute este SQL para diagnosticar:

```sql
-- Verificar se usuário existe no auth
SELECT id, email FROM auth.users WHERE email = 'seu@email.com';

-- Verificar se perfil existe
SELECT * FROM profiles WHERE id = 'user_id';

-- Verificar triggers
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Verificar RLS policies
SELECT * FROM pg_policies WHERE tablename = 'profiles';
```

## ✅ Teste Rápido

1. **Limpe o localStorage**: `localStorage.clear()`
2. **Recarregue a página**
3. **Tente criar um novo usuário** (signup)
4. **Verifique se o perfil é criado automaticamente**

## 📝 Checklist Final

- [ ] SQL schema executado
- [ ] Trigger criado
- [ ] RLS configurado
- [ ] Variáveis de ambiente configuradas
- [ ] Realtime habilitado para as tabelas
- [ ] Novo usuário criado via signup

Se ainda assim o problema persistir, o issue pode estar nas variáveis de ambiente ou na conexão com Supabase.