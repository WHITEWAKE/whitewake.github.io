# WHITEWAKE — Future Development Lab Standard

## 1. Diretriz Oficial

Grandes experiências interativas e novos sistemas da plataforma **WHITEWAKE** não devem ser desenvolvidos diretamente dentro da árvore principal do portal institucional. Cada iniciativa nasce como projeto independente no **Development Lab**, em workspace exclusivo, passando por implementação, testes e aprovação editorial antes de sua integração controlada.

## 2. Projetos Previstos

| Código | Projeto | Escopo Conceitual | Estado na V2.1.1 |
| :--- | :--- | :--- | :--- |
| **LAB-01** | **CHARACTER COLLECTION** | Visualizador 2D em tela cheia com perfil de identidade, coleções de aparência, figurino, expressões, manifestação, voz e suporte futuro a Live2D | Contratos de dados e tokens visuais estabilizados; interface não implementada |
| **LAB-02** | **NARRATIVE ARCHIVE 3D** | Experiência 3D interativa de leitura (Blender/GLB + WebGL) preservando fallback 2D semântico integral | Contratos 3D preservados em `src/lib/narrative-archive-3d/` e suporte multi-livro preparado |
| **LAB-03** | **ASTERRA ATLAS** | Cartografia interativa avançada do universo de Asterra | Registro de cartografia isolado em `src/data/asterraCartography.ts`; Atlas completo futuro |
| **LAB-04** | **SOUNDTRACK STUDIO** | Ambiente dedicado para trilhas e experiências musicais autorizadas | Experiência publicada preservada com URL permanente e guard de release |
| **GAME** | **WHITEWAKE GAME** | Eventual projeto de jogo independente no universo WHITEWAKE | Projeto independente adicional fora do escopo do portal web |

## 3. Base Visual Compartilhada

Todos os projetos do Lab devem consumir os tokens documentados em [`src/lib/design-system/tokens.ts`](../../src/lib/design-system/tokens.ts) e [`src/styles/tokens.css`](../../src/styles/tokens.css) (paleta `#080809`/`#121215`/`#F5F3EF`/`#BFA06A`, tipografia `Cormorant Garamond` + `Inter`, escalas de movimento e estados de foco), respeitando integralmente as licenças originais das fontes (`SIL OFL-1.1`) e os direitos autorais dos ativos oficiais.
