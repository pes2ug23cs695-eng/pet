#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

SERVER_ENV_FILE="server/.env"
CLIENT_ENV_FILE="client/.env"
LOCAL_MYSQL_DIR="$ROOT_DIR/.local-mysql"
LOCAL_MYSQL_PORT="3307"
LOCAL_MYSQL_URL="mysql://root@127.0.0.1:${LOCAL_MYSQL_PORT}/pet_adoption_db"

read_database_url() {
  if [[ ! -f "$SERVER_ENV_FILE" ]]; then
    echo ""
    return
  fi

  awk -F= '/^DATABASE_URL=/{sub(/^DATABASE_URL=/, ""); print; exit}' "$SERVER_ENV_FILE"
}

update_database_url() {
  local new_url="$1"
  local tmp_file
  tmp_file="${SERVER_ENV_FILE}.tmp"

  awk -v new_url="$new_url" '
    BEGIN { updated = 0 }
    /^DATABASE_URL=/ {
      print "DATABASE_URL=" new_url
      updated = 1
      next
    }
    { print }
    END {
      if (updated == 0) {
        print "DATABASE_URL=" new_url
      }
    }
  ' "$SERVER_ENV_FILE" > "$tmp_file"

  mv "$tmp_file" "$SERVER_ENV_FILE"
}

ensure_env_files() {
  if [[ ! -f "$SERVER_ENV_FILE" ]]; then
    cat > "$SERVER_ENV_FILE" <<'EOF'
DATABASE_URL=mysql://root:your_mysql_password@localhost:3306/pet_adoption_db
JWT_SECRET=your_jwt_secret_key_here_12345
JWT_REFRESH_SECRET=your_refresh_secret_here_12345
PORT=5003
CLIENT_URL=http://localhost:5002
EOF
    echo "Created $SERVER_ENV_FILE"
  fi

  if [[ ! -f "$CLIENT_ENV_FILE" ]]; then
    cat > "$CLIENT_ENV_FILE" <<'EOF'
VITE_API_URL=http://127.0.0.1:5003
EOF
    echo "Created $CLIENT_ENV_FILE"
  fi
}

stop_frontend_on_backend_port() {
  local pid
  for pid in $(lsof -tiTCP:5003 -sTCP:LISTEN 2>/dev/null || true); do
    local cmd
    cmd="$(ps -p "$pid" -o command= 2>/dev/null || true)"
    if [[ "$cmd" == *"/client/node_modules/.bin/vite"* ]]; then
      echo "Stopping frontend process on backend port 5003 (pid: $pid)"
      kill "$pid" >/dev/null 2>&1 || true
    fi
  done
}

bootstrap_local_mysql() {
  local mysqld_bin="/usr/local/mysql/bin/mysqld"
  local data_dir="$LOCAL_MYSQL_DIR/data"
  local run_dir="$LOCAL_MYSQL_DIR/run"
  local pid_file="$run_dir/mysqld.pid"
  local log_file="$run_dir/mysqld.log"
  local socket_file="$run_dir/mysql.sock"

  if [[ ! -x "$mysqld_bin" ]]; then
    echo "mysqld not found at $mysqld_bin. Install MySQL or set valid DATABASE_URL credentials."
    return 1
  fi

  mkdir -p "$data_dir" "$run_dir"

  if [[ ! -d "$data_dir/mysql" ]]; then
    "$mysqld_bin" --initialize-insecure --basedir=/usr/local/mysql --datadir="$data_dir"
  fi

  if [[ ! -f "$pid_file" ]] || ! kill -0 "$(cat "$pid_file")" 2>/dev/null; then
    "$mysqld_bin" \
      --basedir=/usr/local/mysql \
      --datadir="$data_dir" \
      --socket="$socket_file" \
      --port="$LOCAL_MYSQL_PORT" \
      --bind-address=127.0.0.1 \
      --skip-networking=0 \
      --mysqlx=0 \
      --pid-file="$pid_file" \
      --log-error="$log_file" \
      --user="$(id -un)" >/dev/null 2>&1 &
  fi

  local ready=0
  for _ in {1..200}; do
    if mysqladmin --protocol=tcp -h127.0.0.1 -P"$LOCAL_MYSQL_PORT" -uroot ping >/dev/null 2>&1; then
      ready=1
      break
    fi
  done

  if [[ "$ready" -ne 1 ]]; then
    echo "Local MySQL bootstrap failed. Check: $log_file"
    return 1
  fi

  mysql --protocol=tcp -h127.0.0.1 -P"$LOCAL_MYSQL_PORT" -uroot -e "CREATE DATABASE IF NOT EXISTS pet_adoption_db;"
  update_database_url "$LOCAL_MYSQL_URL"
  echo "Using local project MySQL at 127.0.0.1:${LOCAL_MYSQL_PORT}"
}

start_mysql_if_needed() {
  local configured_db_url
  configured_db_url="$(read_database_url)"

  if [[ "$configured_db_url" == *"127.0.0.1:${LOCAL_MYSQL_PORT}"* || "$configured_db_url" == *"localhost:${LOCAL_MYSQL_PORT}"* ]]; then
    if command -v mysqladmin >/dev/null 2>&1 && mysqladmin --protocol=tcp -h127.0.0.1 -P"$LOCAL_MYSQL_PORT" -uroot ping >/dev/null 2>&1; then
      echo "Local project MySQL is already running at 127.0.0.1:${LOCAL_MYSQL_PORT}."
      return 0
    fi

    echo "DATABASE_URL points to local project MySQL on 127.0.0.1:${LOCAL_MYSQL_PORT}; bootstrapping it..."
    bootstrap_local_mysql
    return 0
  fi

  if command -v mysqladmin >/dev/null 2>&1; then
    if mysqladmin ping >/dev/null 2>&1; then
      echo "MySQL is already running."
      return 0
    fi
  elif nc -z localhost 3306 >/dev/null 2>&1; then
    echo "MySQL port is already reachable."
    return 0
  fi

  if command -v brew >/dev/null 2>&1; then
    local mysql_service
    mysql_service="$(brew services list | awk '/^mysql(@[0-9.]+)?[[:space:]]/{print $1; exit}')"
    if [[ -z "$mysql_service" ]]; then
      mysql_service="mysql"
    fi

    echo "Starting MySQL service: $mysql_service"
    brew services start "$mysql_service" >/dev/null || true
  fi

  if command -v mysqladmin >/dev/null 2>&1; then
    if ! mysqladmin ping >/dev/null 2>&1; then
      echo "MySQL is not reachable. Start it manually, then re-run this script."
      exit 1
    fi
  elif ! nc -z localhost 3306 >/dev/null 2>&1; then
    echo "MySQL is not reachable on localhost:3306. Start it manually, then re-run this script."
    exit 1
  fi
}

should_seed_database() {
  if [[ "${FORCE_SEED:-0}" == "1" ]]; then
    echo "FORCE_SEED=1 set, reseeding database."
    return 0
  fi

  local user_count
  user_count="$({
    cd "$ROOT_DIR/server"
    node --input-type=module -e '
      import { PrismaClient } from "@prisma/client";
      const prisma = new PrismaClient();
      try {
        const count = await prisma.user.count();
        console.log(count);
      } catch {
        process.exit(1);
      } finally {
        await prisma.$disconnect();
      }
    '
  } 2>/dev/null || true)"

  if [[ "$user_count" =~ ^[0-9]+$ ]] && [[ "$user_count" -gt 0 ]]; then
    echo "==> Skipping seed (found existing users: $user_count). Set FORCE_SEED=1 to reseed."
    return 1
  fi

  return 0
}

echo "==> Ensuring environment files"
ensure_env_files

echo "==> Ensuring backend port is not used by frontend"
stop_frontend_on_backend_port

echo "==> Installing dependencies"
npm run install:all

echo "==> Ensuring MySQL is running"
start_mysql_if_needed

if should_seed_database; then
  echo "==> Seeding database"
  seed_log_file="$(mktemp)"
  if ! npm run seed 2>&1 | tee "$seed_log_file"; then
    if grep -Eq "Error: P1000|Error: P1001" "$seed_log_file"; then
      echo "MySQL connection failed for current DATABASE_URL. Bootstrapping local MySQL instance..."
      bootstrap_local_mysql
      npm run seed
    else
      rm -f "$seed_log_file"
      exit 1
    fi
  fi
  rm -f "$seed_log_file"
fi

if [[ "${SKIP_DEV:-0}" == "1" ]]; then
  echo "SKIP_DEV=1 set, skipping dev server startup."
  exit 0
fi

echo "==> Starting frontend (http://localhost:5002) and backend (http://localhost:5003)"
npm run dev
