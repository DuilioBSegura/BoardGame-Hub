# BoardGameHub (MVP)

Catálogo doméstico **Mobile First** para gerenciamento de jogos de tabuleiro, construído com **FastAPI**, **React + TypeScript + Tailwind CSS**, **SQLite** e autenticação **JWT** (`admin` / `user`), empacotado em container Docker único pronto para proxy reverso com **Caddy**.

## Funcionalidades do MVP

- **Login (`/login`)**: Autenticação com Access Token JWT em memória e Refresh Token em cookie `HttpOnly` (`SameSite=Lax`).
- **Catálogo (`/`)**: Visualização em cards Mobile First, busca por título, filtros rápidos (jogadores, tempo máximo, complexidade, categoria) e modal/drawer de detalhes.
- **Administração (`/admin`, apenas `admin`)**:
  - CRUD completo de jogos (suporta upload de capa em JPG/PNG/WEBP ou URL externa).
  - Gestão de contas (`admin` e `user`).

---

## Desenvolvimento Local

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

> Em desenvolvimento local via HTTP, `COOKIE_SECURE` padrão no backend é `false`.

### 2. Frontend (Vite + React)

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`. Credenciais iniciais padrão em dev: `admin` / `admin123`.

### 3. Testes Automatizados

```bash
cd backend
pytest -v
```

---

## Deploy na VPS (Docker + Caddy)

### 1. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` definindo um `JWT_SECRET_KEY` forte (`openssl rand -hex 32`), `ADMIN_PASSWORD` seguro, `COOKIE_SECURE=true` e a porta desejada (`APP_PORT=8085`).

### 2. Subir o container único

```bash
docker compose up -d --build
```

Verifique a saúde do container:

```bash
docker compose ps
curl http://127.0.0.1:8085/api/health
```

### 3. Configurar o Caddy existente

Como a porta `80` já pertence ao Caddy, adicione o domínio/subdomínio no seu `Caddyfile` apontando para a porta configurada (`8085`):

```caddyfile
jogos.seudominio.com {
    reverse_proxy host.docker.internal:8085
}
```

> **Alternativa via rede Docker compartilhada**: se o container do Caddy e o `boardgamehub` estiverem na mesma rede Docker externa (ex: `caddy_net`), use `reverse_proxy boardgamehub:8000`.
