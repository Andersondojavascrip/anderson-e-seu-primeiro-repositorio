#!/usr/bin/env bash
# Uso: ./espelhar.sh "https://www.youtube.com/@Canal" [--limite 20]
cd "$(dirname "$0")" && docker compose run --rm ferramentas espelhar.py "$@"
