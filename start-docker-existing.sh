#!/bin/bash

echo "========================================"
echo "NetVision Pro - Existing Zabbix Mode"
echo "========================================"
echo ""
echo "This will start NetVision Pro and connect"
echo "to your EXISTING Zabbix installation."
echo ""
echo "Make sure your Zabbix is running!"
echo ""

cd "$(dirname "$0")"

# Проверяем наличие .env.existing
if [ ! -f .env.existing ]; then
    echo "ERROR: .env.existing file not found!"
    echo "Please configure .env.existing with your Zabbix settings."
    exit 1
fi

echo "Loading configuration from .env.existing..."
echo ""

docker-compose -f docker-compose.existing.yml --env-file .env.existing down
docker-compose -f docker-compose.existing.yml --env-file .env.existing up -d --build

echo ""
echo "========================================"
echo "NetVision Pro is starting..."
echo "========================================"
echo ""
echo "Please wait 30 seconds for initialization."
echo ""
echo "Access point:"
echo "- NetVision Pro:    http://localhost:3002"
echo ""
echo "Connecting to your existing Zabbix at:"
grep "ZABBIX_URL" .env.existing | cut -d'=' -f2
echo ""
echo "To view logs: docker-compose -f docker-compose.existing.yml logs -f"
echo "To stop: docker-compose -f docker-compose.existing.yml down"
echo "========================================"

