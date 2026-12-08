# Publicar o Solando

O app roda na **Vercel** (frontend e rotas de API) com **Supabase** (banco, login e tempo real).
Tudo cabe nos planos gratuitos.

## 1. Código no GitHub

Faça o fork (ou clone) do repositório. A raiz do repositório já é a raiz do app.

## 2. Supabase

1. Crie um projeto em <https://supabase.com/dashboard>.
2. No **SQL Editor**, rode [`supabase-schema.sql`](./supabase-schema.sql). O script é idempotente: pode
   ser rodado de novo depois de cada atualização do schema.
3. Em **Authentication → URL Configuration**:
   - *Site URL*: a URL de produção da Vercel.
   - *Redirect URLs*: `http://localhost:3000/**` e `https://*.vercel.app/**` (previews).
4. Em **Authentication → Sign In / Providers**: e-mail e senha já vêm ligados; o login com Google é
   opcional (precisa de um Client ID/Secret do Google Cloud).
5. Em **Project Settings → API**, copie a *Project URL*, a *anon/publishable key* e a *service_role key*.

## 3. Vercel

1. Em <https://vercel.com>, **Add New → Project** e importe o repositório. O Next.js é detectado
   sozinho; não mexa em build nem em *Root Directory*.
2. Em **Environment Variables**, cadastre as variáveis da tabela abaixo (marque Production, Preview e
   Development).
3. **Deploy.** A partir daí, todo push na `main` publica em produção e todo push na `dev` (ou PR) gera
   uma URL de preview.

| Variável | Obrigatória | Observação |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | para contas e mesas | Project URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | para contas e mesas | chave pública (publishable) |
| `SUPABASE_SERVICE_ROLE_KEY` | para mural e convites | **secreta**, só servidor |
| `GEMINI_API_KEY` | para a IA | **secreta**, só servidor; sem ela a IA mostra um aviso |
| `RESEND_API_KEY` | opcional | sem ela, nenhum e-mail é enviado |
| `FEEDBACK_EMAIL_TO` | opcional | destino dos feedbacks e admin de reserva |
| `FEEDBACK_EMAIL_FROM` | opcional | padrão: `Solando <onboarding@resend.dev>` |
| `NEXT_PUBLIC_ADMIN_EMAIL`, `ADMIN_EMAIL` | opcional | e-mails (separados por vírgula) que administram o mural |

> Nunca coloque chaves secretas em variáveis com prefixo `NEXT_PUBLIC_`: elas iriam para o navegador.

## 4. Separar teste e produção (opcional)

Por padrão, um único projeto Supabase atende tudo. Para isolar os ambientes:

1. Crie um segundo projeto Supabase (por exemplo, `solando-dev`) e rode o mesmo `supabase-schema.sql`.
2. Na Vercel, defina valores diferentes das variáveis do Supabase para **Preview/Development** e
   **Production**.

Assim os previews usam o banco de testes e a produção usa o banco real, sem mudar código.

## 5. Fluxo de versões

```text
main   ──●───────────────●─────  produção
          \             /
dev        ●──●──●──●──●          desenvolvimento e previews
```

Trabalhe na `dev` (ou em branches curtas), abra um Pull Request para a `main` e faça o merge com o CI
verde. O merge na `main` é o deploy.
