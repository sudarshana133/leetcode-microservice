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
        IMAGE_TAG=$IMAGE_TAG docker compose pull
        IMAGE_TAG=$IMAGE_TAG docker compose up -d
    "

echo "Image pull completed successfully."
