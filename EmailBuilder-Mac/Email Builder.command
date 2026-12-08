#!/bin/bash
# =====================================================================
#  Email Builder launcher (Mac)
#  Double-click this file to start the local server and open the app.
#  Leave the Terminal window open while you're using the tool.
#  Close the window to stop the server.
#
#  First run: see README.txt in this folder (one-time chmod +x).
# =====================================================================

cd "$(dirname "$0")"

PORT=8080
URL="http://127.0.0.1:$PORT/"

# Open the browser after a ~2s delay so the server has time to bind.
(sleep 2 && open "$URL") &

# --- Prefer Python: fast to boot ---
# Test that python3 actually runs: without the Xcode Command Line Tools,
# /usr/bin/python3 is a stub that exists but only offers to install them.
if python3 -c 'import http.server' >/dev/null 2>&1; then
    echo
    echo "  Email Builder running at $URL"
    echo "  Leave this window open while using the tool."
    echo "  Close this window to stop the server."
    echo "  Also accessible over LAN at http://[your-local-ip]:$PORT"
    echo
    python3 -m http.server "$PORT"
    exit 0
fi

# --- Fallback: npx serve (first run downloads ~1MB of dependencies) ---
if command -v npx >/dev/null 2>&1; then
    echo
    echo "  Python not found. Falling back to 'npx serve'."
    echo "  Email Builder running at $URL"
    echo "  Leave this window open while using the tool."
    echo "  Close this window to stop the server."
    echo "  Also accessible over LAN at http://[your-local-ip]:$PORT"
    echo
    npx --yes serve . -l "tcp://0.0.0.0:$PORT"
    exit 0
fi

# --- Neither Python nor Node found ---
echo
echo "  ERROR: Neither Python (python3) nor Node (npx) was found."
echo
echo "  Install one of these to use this launcher:"
echo "    Python:  https://www.python.org/downloads/"
echo "    Node:    https://nodejs.org/"
echo
read -p "Press Enter to close..."
