#!/usr/bin/env bash
cd "$(dirname "$0")"
[ -f .env ] || { cp .env.example .env; echo "Criei .env — edite e rode de novo."; exit 1; }
docker compose up -d --build && echo "Postiz em http://localhost:4007"
