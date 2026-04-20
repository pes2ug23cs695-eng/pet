#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

kill_project_processes_on_port() {
  local port="$1"
  local pids
  pids="$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)"
  [[ -z "$pids" ]] && return 0

  local has_non_project=0
  while IFS= read -r pid; do
    [[ -z "$pid" ]] && continue
    local cmd
    cmd="$(ps -p "$pid" -o command= 2>/dev/null || true)"

    if [[ "$cmd" == *"$ROOT_DIR"* && ( "$cmd" == *"node"* || "$cmd" == *"vite"* || "$cmd" == *"tsx"* ) ]]; then
      echo "Stopping existing project process on port $port (pid: $pid)"
      kill "$pid" 2>/dev/null || true
    else
      has_non_project=1
      echo "Port $port is currently used by non-project process (pid: $pid)."
    fi
  done <<< "$pids"

  if [[ "$has_non_project" -eq 1 ]]; then
    echo "Free port $port or move that process to another port before running npm run dev."
  fi
}

kill_project_processes_on_port 5002
kill_project_processes_on_port 5003
