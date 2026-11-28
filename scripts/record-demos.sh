#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCENE="${1:-all}"

exec python3 "${SCRIPT_DIR}/studio/record_demos.py" --scene "${SCENE}"
