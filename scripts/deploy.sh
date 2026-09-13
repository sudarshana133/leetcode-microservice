#!/usr/bin/env bash

# final usage of this script
# $1 → host
# $2 → path
# $3 → IMAGE_TAG
# ./scripts/deploy.sh auth-service deployment/auth abc123

set -euo pipefail

set -x

if [ "$#" -ne 3 ]; then
    echo "Usage: $0 <host> <deployment-path> <image-tag>"
    exit 1
fi

HOST="$1"
DEPLOYMENT_PATH="$2"
IMAGE_TAG="$3"

echo "Deploying: $IMAGE_TAG"
echo "Host: $HOST"
echo "Path: $DEPLOYMENT_PATH"

ssh \
    -i ~/.ssh/deploy_key \
    -o IdentitiesOnly=yes \
    "sudarshanavsharma@$HOST" \
    "
        cd ~/leetcode-microservice/$DEPLOYMENT_PATH &&
        export IMAGE_TAG=$IMAGE_TAG &&
        docker compose pull &&
        docker compose up -d &&

        TIMEOUT=60
        INTERVAL=3
        ELAPSED=0

        echo 'Waiting for containers to become healthy...'

        while [ \$ELAPSED -lt \$TIMEOUT ]; do
            STATUSES=\$(docker compose ps -q | xargs -r docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}healthy{{end}}' 2>/dev/null || true)

            if [ -n \"\$STATUSES\" ] && ! echo \"\$STATUSES\" | grep -Eq 'starting|unhealthy'; then
                echo 'All containers are healthy!'
                exit 0
            fi

            echo \"Waiting... (\${ELAPSED}s / \${TIMEOUT}s)\"
            sleep \$INTERVAL
            ELAPSED=\$((ELAPSED + INTERVAL))
        done

        echo 'Deployment failed: Health check timed out.'
        docker compose ps
        exit 1
    "

echo "Image pull completed successfully."
