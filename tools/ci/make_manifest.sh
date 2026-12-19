#!/usr/bin/env bash
# Cetak manifest sha256 untuk engine/src/style/* dan rules/ACTION-LIBRARY.md (dipakai make_deliverables.sh untuk mendeteksi prop baru).
cd "$(dirname "$0")/../.." && { ls engine/src/style/* | sort | xargs sha256sum; sha256sum rules/ACTION-LIBRARY.md; }
