# Full-Stack Posts Extractor

A system that **extracts, stores, and displays posts** from local Addis Fortune HTML files.

```
Python Parser → MySQL → Laravel API → React Frontend
```

> [!IMPORTANT]
> **Pre-configured environment (`.env`) files** for both the Laravel backend and the Python parser have been committed directly to the repository to allow instant evaluation and zero-config DB connection setup.

---

## Architecture

| Layer | Technology | Role |
|-------|------------|------|
| Data Ingestion | Python 3 + BeautifulSoup4 | Parse HTML, extract posts, insert into MySQL |
| Database | MySQL 8.0 | Store posts and images |
| API | Laravel 11 (PHP 8.3+) | REST API — list, search, filter, single post |
| Frontend | React 19 + TypeScript + Vite | Display posts, search, category filter |

---

## Project Structure

```
fullstack-posts-extractor/
├── data/                    # Source HTML files (Addis Fortune archive)
├── python_parser/
│   ├── parser.py            # HTML extraction logic (BeautifulSoup)
│   ├── run_import.py        # CLI — parses files and imports into MySQL
│   └── requirements.txt     # Python dependencies
├── laravel_backend/
│   ├── app/Models/          # Post, PostImage Eloquent models
│   ├── app/Http/Controllers/Api/PostController.php
│   ├── database/migrations/ # 3 migrations: categories, posts, post_images
│   ├── routes/api.php       # GET /api/posts, /api/posts/{id}, /api/categories, /api/search
│   └── config/cors.php      # CORS config for React dev server
├── react_frontend/
│   ├── src/
│   │   ├── services/api.ts  # Axios API client + TypeScript types
│   │   ├── components/      # Navbar, PostCard, CategoryBar, Pagination
│   │   ├── pages/           # PostsListPage, PostDetailPage
│   │   └── index.css        # Full design system (light newspaper theme)
│   └── vite.config.ts       # Dev proxy → Laravel :8000
├── docker-compose.yml       # MySQL container only
└── README.md
```

---

## Prerequisites

- **PHP 8.3+** with extensions: `pdo_mysql`, `mbstring`, `xml`, `curl`
- **Composer**
- **MySQL 8.0+** (or use Docker Compose)
- **Node.js 18+** and **npm**
- **Python 3.10+** (with venv)

---

## 1. MySQL Setup

### Option A — Docker (recommended)

```bash
docker compose up -d
# MySQL will be available on localhost:3306
# Username: root | Password: secret | Database: posts_db
```

### Option B — Local MySQL

If running a local MySQL server, run the following SQL commands to match the pre-configured credentials in the committed `.env` files:

```sql
-- Connect to MySQL, then create the database and user:
CREATE DATABASE IF NOT EXISTS posts_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'posts_user'@'localhost' IDENTIFIED BY 'posts_secret';
GRANT ALL PRIVILEGES ON posts_db.* TO 'posts_user'@'localhost';
FLUSH PRIVILEGES;
```

> [!TIP]
> Setting up local MySQL with these exact credentials (`posts_user` / `posts_secret`) means you won't need to modify the committed `.env` files for the parser or backend!

---

## 2. Laravel Backend

```bash
cd laravel_backend

# Install PHP dependencies
composer install

# Generate application key
php artisan key:generate

# Edit DB credentials in .env
#   DB_HOST=127.0.0.1
#   DB_PORT=3306
#   DB_DATABASE=posts_db
#   DB_USERNAME=root       ← or posts_user
#   DB_PASSWORD=secret     ← your password

# Run migrations
php artisan migrate

# Start the dev server
php artisan serve
# → API available at http://localhost:8000/api
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | List posts (pagination, search, category filter) |
| GET | `/api/posts/{id}` | Single post with images |
| GET | `/api/categories` | List categories with post counts |
| GET | `/api/search?q={term}` | Explicit search endpoint |

**Query parameters for `/api/posts`:**

| Param | Type | Example |
|-------|------|---------|
| `page` | int | `?page=2` |
| `per_page` | int (max 100) | `?per_page=20` |
| `search` | string | `?search=water` |
| `category` | string | `?category=Interview` |

---

## 3. Python Parser

```bash
cd python_parser

# Activate virtual environment
source venv/bin/activate   # Linux/macOS
# or: venv\Scripts\activate  (Windows)

# Install dependencies (already installed in venv)
pip install -r requirements.txt

# Dry-run: parse files and print JSON (no DB writes)
python run_import.py --dry-run

# Import into MySQL (uses laravel_backend/.env automatically)
python run_import.py

# Or specify custom paths
python run_import.py --data-dir ../data --env ../laravel_backend/.env
```

**What the parser extracts:**

| Field | Source |
|-------|--------|
| `title` | `<title>` tag, cleaned of site prefix |
| `author` | Bold/strong elements matching `By NAME` pattern |
| `content` | Long paragraphs (`<p>`, `<td>`) filtered for nav boilerplate |
| `images` | `<img>` src attributes excluding nav GIFs |
| `category` | Inferred from filename keywords |
| `source_file` | Original filename |

**Duplicate prevention:** The script checks `source_file + title` before inserting and skips existing records.

---

## 4. React Frontend

```bash
cd react_frontend

# Install dependencies
npm install

# Start dev server (proxies /api to Laravel on :8000)
npm run dev
# → http://localhost:5173
```

### Features

- **Post grid** — responsive card layout with category badge, excerpt, author avatar
- **Category filter** — pill buttons with post counts
- **Search** — navbar search bar, triggers API query
- **Pagination** — smart page buttons with ellipsis
- **Single post page** — full content, meta, related images list
- **Light newspaper UI** — warm newsprint paper design, elegant serif masthead, and clear editorial typography

---

## Running Everything Together

Open 3 terminals:

```bash
# Terminal 1: MySQL (if using Docker)
docker compose up -d

# Terminal 2: Laravel API
cd laravel_backend && php artisan serve

# Terminal 3: React frontend
cd react_frontend && npm run dev
```

Then import posts (once):

```bash
cd python_parser && source venv/bin/activate
python run_import.py
```

Open http://localhost:5173 in your browser.

---

## Database Schema

```sql
-- posts
CREATE TABLE posts (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(500)  NOT NULL,
  author      VARCHAR(255)  DEFAULT 'Unknown',
  content     LONGTEXT      NOT NULL,
  category    VARCHAR(100)  DEFAULT 'General',
  source_file VARCHAR(500)  UNIQUE NOT NULL,
  created_at  TIMESTAMP     NULL,
  updated_at  TIMESTAMP     NULL,
  FULLTEXT KEY posts_search (title, content, author)
);

-- post_images
CREATE TABLE post_images (
  id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  post_id   BIGINT UNSIGNED NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  image_url VARCHAR(500)  NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
```

---

## Notes & Design Decisions

- **No paid services** — parsing relies solely on BeautifulSoup4 + lxml (free, local).
- **Content preserved as-is** — the parser stores original text without rewriting.
- **Malformed HTML** — lxml's fault-tolerant parser handles broken markup; exceptions are caught per-file.
- **Duplicate prevention** — checked via `source_file` unique constraint + pre-insert query.
- **CORS** — `config/cors.php` allows `localhost:5173` (Vite) during development.
- **Category detection** — heuristic keyword matching on filename; can be extended.
