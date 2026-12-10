# WHITEWAKE — Future Module Integration Guide

Este guia estabelece o contrato oficial para incorporação de módulos futuros desenvolvidos no **WHITEWAKE Development Lab** (`LAB-01` a `LAB-04` e futuros projetos independentes) ao portal principal.

## 1. Requisitos Obrigatórios de Cada Módulo Independente

Todo módulo candidato à integração deve manter em seu repositório/workspace próprio:

1. **Workspace e código-fonte independentes**, sem acoplamento a caminhos internos ou detalhes privados do portal.
2. **Versionamento semântico próprio** e registro explícito de dependências.
3. **Contratos tipados de entrada e saída** (consumo de registros públicos via interfaces estáveis, ex.: [`CharacterEntry`](../../src/lib/contracts/character.ts), [`CharacterCollectionEntry`](../../src/lib/character-collection/contracts/character.ts), [`WHITEWAKE_DESIGN_TOKENS`](../../src/lib/design-system/tokens.ts) ou [`Archive3DAssetConfig`](../../src/lib/narrative-archive-3d/contracts.ts)).
   - Para a implementação de referência já incorporada na `V2.2`, consulte [`CHARACTER_COLLECTION_INTEGRATION.md`](CHARACTER_COLLECTION_INTEGRATION.md) (`LAB-01` → módulo nativo Astro sem `iframe`).
4. **Ativos e licenças declarados** (sem redistribuição não autorizada de fontes ou ilustrações; preservação integral das licenças originais).
5. **Internacionalização completa** nos idiomas ativos do portal (`pt-BR`, `en`, `ru`).
6. **Suíte própria de testes** (unitários e funcionais).
7. **Estratégia de acessibilidade** (teclado, leitores de tela, `prefers-reduced-motion`, fallback sem WebGL/JS quando aplicável).
8. **Estratégia de performance e carregamento isolado por rota** (assets pesados como Three.js ou Live2D **nunca** devem ser carregados na Homepage ou rotas institucionais que não os utilizam).
9. **Documentação objetiva de integração**.

## 2. Política Arquitetural de Integração

- **Sem `iframe` por padrão:** a incorporação definitiva deve ocorrer como módulo ou rota integrada nativamente ao build Astro, salvo justificativa técnica formal aprovada.
- **Sem microfrontends complexos desnecessários:** preferir pacotes internos, adaptadores tipados ou entrypoints isolados por rota.
- **Separação estrita entre público e privado:** registros em estado `draft` ou `withheld` não devem existir em código ou artefatos enviados ao repositório público.

## 3. Fluxo Obrigatório de Incorporação

1. **Implementação independente** no workspace dedicado do módulo.
2. **Homologação funcional e de acessibilidade/performance** no módulo isolado.
3. **Aprovação artística e editorial** pelo autor.
4. **Empacotamento versionado** com contratos e ativos verificados.
5. **Integração em branch dedicada** do portal oficial (`development/*` / `feature/*`).
6. **Testes de regressão completos do portal** (`npm run check`, `npm run test`, `npm run verify`, `npm run test:e2e`) confirmando ausência de regressões visuais, de bundle ou de URLs preservadas.
7. **Publicação controlada** seguindo [`RELEASE_PROCESS.md`](RELEASE_PROCESS.md).
