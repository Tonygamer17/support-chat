# Error Map

Esta pasta centraliza erros especificos do sistema, com local exato de origem.

## Como usar

- Defina o erro em `src/errors/catalog.ts`
- Reporte no ponto de falha com `reportAppError(...)` de `src/errors/report.ts`
- O log sempre mostra:
  - codigo do erro
  - arquivo e escopo (funcao)
  - causa provavel
  - erro tecnico original

## Objetivo

Evitar erros genericos e facilitar achar rapidamente onde e por que falhou.
