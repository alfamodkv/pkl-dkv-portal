#!/bin/bash
export PATH="$HOME/.local/node/bin:$PATH"
cd "$HOME/Projects/pkl-dkv-portal"
exec npm run dev -- --host --port 5173
