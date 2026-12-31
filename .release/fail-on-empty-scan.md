---
bump: patch
---
`cycles`, `god-files` and `hubs` fail (exit 2) when `--root` and `--include` match no source file, instead of passing the gate with nothing scanned; the library functions throw
