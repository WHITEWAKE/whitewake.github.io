# WHITEWAKE V2.0 — Guia Técnico de Integração Blender → WebGL / glTF 2.0 (GLB)

> **Status do módulo:** Arquitetura contratual concluída em [`src/lib/narrative-archive-3d/`](src/lib/narrative-archive-3d/index.ts). Nenhum modelo 3D genérico foi gerado; este guia orienta o autor durante a modelagem oficial no Blender para futura ativação sob demanda na **FASE 04+ / FASE 06**, sem interromper a experiência editorial 2D em HTML já pronta para publicação.

---

## 1. Princípios Arquiteturais da Integração

- **Um único arquivo `.glb` por livro para os 3 idiomas (`pt-BR`, `en`, `ru`)**: A geometria, materiais e animações do livro nunca devem embutir o texto completo dos capítulos em texturas estáticas dependentes de idioma. O conteúdo literário permanece em [`src/data/narrativeArchive.ts`](src/data/narrativeArchive.ts) e em HTML semântico acessível.
- **Carregamento estrito sob demanda**: `Three.js` (via `GLTFLoader`) não integra o bundle inicial do portal. O adaptador futuro (`Archive3DRendererAdapter`) será carregado via `import()` dinâmico somente quando o usuário optar pelo modo 3D e o dispositivo atender aos requisitos de elegibilidade (`evaluateArchive3DEligibility`).
- **Independência entre decisões artísticas e convenções técnicas**: Os nomes de clipes, posições de câmera e orçamentos listados abaixo são recomendações reproduzíveis e configuráveis por registro em `Archive3DAssetConfig`.

---

## 2. Modelagem no Blender

### 2.1 Escala, Unidades e Orientação
- Configurar a cena no Blender em **Metric**, **Unit Scale `1.0`** (`1 unidade = 1 metro` no glTF 2.0 / Three.js).
- Dimensões sugeridas de referência para o livro fechado: aproximadamente `0.24 m` (largura) × `0.32 m` (altura) × `0.045 m` (lombada), com escala final aplicada (`Ctrl+A → Apply → Scale` garantindo `(1, 1, 1)`).
- Eixos padrão glTF 2.0 (WebGL): **+Y para cima**, **+Z para frente (direção da câmera)**, **+X para a direita**. Aplicar rotações antes de exportar (`Ctrl+A → Apply → Rotation`) sempre que possível.

### 2.2 Origem e Hierarquia de Objetos
- Posicionar a **origem raiz (`Empty` ou Armature root)** na base central do volume quando deitado/apoiado (`(0, 0, 0)`), facilitando assentamento consistente em estantes ou pedestais virtuais futuros.
- Hierarquia limpa sugerida:
  - `Book_Root` (Empty ou Armature)
    - `Spine` (lombada / pivô central)
    - `Cover_Front` (pivot exato na dobradiça esquerda da lombada)
    - `Cover_Back` (pivot exato na dobradiça direita da lombada)
    - `TextBlock_Left` / `TextBlock_Right` (blocos de folhas estáticas ou semi-articuladas)
    - `Page_Turn_Mesh` (folha móvel dedicada à virada de página)
    - `Ornaments` / `Bookmark_Ribbon` / `Clasp` (detalhes metálicos ou marcadores móveis)

### 2.3 Pivôs e Topologia de Deformação
- **Capas (`Cover_Front` / `Cover_Back`)**: Posicionar o Origin/Bone exato na linha interna de articulação com a lombada, evitando penetração de malha durante a abertura (`0°` → `-165°` ou `-175°`).
- **Páginas (`Page_Turn_Mesh`)**: Se a virada de página usar curvatura orgânica (armature com 4–6 ossos em sequência radial ou Shape Keys / Morph Targets), subdividir uniformemente ao longo do eixo horizontal (`8–12` loops limpos em quads) para curvatura suave sem sombreamento facetado.

---

## 3. Materiais PBR Compatíveis com glTF 2.0

Utilizar **Principled BSDF** como shader principal (compatível nativamente com o exportador glTF 2.0 do Blender):

| Canal / Propriedade | Recomendação Técnica | Observações para Atmosfera Obsidiana / Editorial |
| :--- | :--- | :--- |
| **Base Color** | Textura `sRGB` em WebP/PNG embutida ou cor sólida PBR | Evitar valores `0.0` absolutos em superfícies escuras (manter albedo mínimo `~0.02–0.04` para resposta realista à luz rasante). |
| **Metallic** | `0.0` (papel/tecido/couro fosco) ou `0.85–1.0` (insígnias e cantoneiras douradas) | Canal linear (`Non-Color`). Evitar valores intermediários irreais fora de camadas empoeiradas. |
| **Roughness** | `0.55–0.85` (capa e papel), `0.22–0.38` (dourado acetinado) | Canal `Non-Color`. Empacotável no canal Verde com Metallic no Azul (padrão ORM glTF) automaticamente pelo exportador do Blender. |
| **Normal Map** | Mapa tangente `Non-Color` conectado ao nó `Normal Map` → `Principled BSDF` | Essencial para relevo discreto de gravações, costura da lombada e textura de fibra do papel sem elevar polígonos. |
| **Emission** | Opcional (`Emission Strength` controlado `0.2–1.2`) | Útil apenas para detalhes sutis (ex.: filamentos de luz ou selos ativos durante `selecting`). Não exagerar em bloom artificial. |
| **Alpha / Transparência** | Evitar `Alpha Blend` sempre que desnecessário; preferir `Opaque` ou `Alpha Clip` | `Alpha Blend` gera problemas de ordenação em profundidade (*z-sorting*) em páginas finas sobrepostas. |

---

## 4. Contrato de Animações e Mapeamento de Actions

A máquina de estados em [`src/lib/narrative-archive-3d/stateMachine.ts`](src/lib/narrative-archive-3d/stateMachine.ts) define os estados conceituais:
`library` → `selecting` → `selected` → `opening` → `reading` ↔ `turning_page` → `closing` → `returning` (além de `error` com recuperação garantida para 2D).

### 4.1 Organização no Blender
- Criar **Actions** independentes (via *Dope Sheet → Action Editor* e *Push Down* para *NLA Tracks*, ou exportando Actions atribuídas ao Armature/Root).
- Suporte nativo no runtime futuro:
  - **Animações esqueléticas (Armature + Bones):** recomendadas para dobra realista de lombada e curvatura suave da página ao virar.
  - **Animações de transformação (Location / Rotation / Scale):** ideais para flutuação sutil (`select`), abertura rígida das capas e destaque.
  - **Morph Targets (Shape Keys):** suportados pelo glTF 2.0 para deformações diretas da página; evitar contagens altas de vértices para manter baixo peso do `.glb`.

### 4.2 Tabela de Clipes Candidatos (Configuráveis por Livro)

O autor **não é obrigado** a usar exatamente estes nomes. Caso use nomenclatura própria no Blender, basta declará-la no campo `threeD.animations` do livro em `narrativeArchive.ts`:

| Slot lógico (`Archive3DAnimationSlot`) | Nome candidato padrão | Comportamento esperado | Loop / Duração sugerida | Se ausente no GLB |
| :--- | :--- | :--- | :--- | :--- |
| `idleClosed` | `idle_closed` | Livro fechado em repouso na biblioteca | Loop contínuo suave (`3–6 s`) | Livro permanece estático sem travar estado |
| `select` | `select` | Destaque / aproximação sutil de capa ao selecionar | Único (`clampWhenFinished`, `0.35–0.6 s`) | Avança direto para `selected` |
| `open` | `open` | Deslocamento e abertura completa da capa e miolo | Único (`clampWhenFinished`, `0.7–1.2 s`) | Transiciona para `reading` imediatamente |
| `idleOpen` | `idle_open` | Leve respiração/equilíbrio aberto enquanto em leitura | Loop sutil opcional (`4–6 s`) | Sem impacto |
| `turnPageForward` | `turn_page_forward` | Virada de página para o próximo capítulo | Único (`0.45–0.75 s`) | Atualiza o conteúdo textual 2D sem bloquear |
| `turnPageBackward` | `turn_page_backward` | Retorno de página para capítulo anterior | Único (`0.45–0.75 s`) | Atualiza o conteúdo textual 2D sem bloquear |
| `close` | `close` | Fechamento da capa após leitura | Único (`0.6–1.0 s`) | Retorna para `selected` |
| `return` | `return` | Retorno do volume à posição de estante/biblioteca | Único (`0.45–0.8 s`) | Retorna para `library` |

---

## 5. Configurações de Exportação GLB no Blender

Em **File → Export → glTF 2.0 (.glb/.gltf)**:
1. **Format:** `glTF Binary (.glb)`.
2. **Include:** `Selected Objects` (se houver luzes/câmeras de referência de rascunho na cena), **desmarcar** câmeras/luzes temporárias do Blender caso o portal controle iluminação e câmera por `Archive3DCameraPreset` / `Archive3DLightingPreset` (ou incluir apenas se acordado para câmera fixa).
3. **Transform:** `+Y Up` ativado.
4. **Geometry:** `Apply Modifiers` ativado; `UVs`, `Normals` ativados; `Tangents` ativado caso use Normal Maps detalhados; `Vertex Colors` apenas se utilizados no shader.
5. **Material:** `Materials: Export`, `Images: WebP` (se suportado pela versão do Blender/pipeline pós-exportação com `gltfpack`/`gltf-transform`) ou `Automatic` (`PNG`/`JPEG` antes de compressão para WebP/`KTX2`).
6. **Animation:** `Animation` ativado, `Use Current Frame` desligado, `Sampling Rate` em `24` ou `30 fps`, `Always Sample Animations` marcado quando houver constraints/IK no rig, `Export Deformation Bones Only` marcado, `Shape Keys` marcado se houver morph targets de página.
7. **Validação obrigatória após exportar:** Inspecionar o `.glb` final no **glTF Validator** oficial da Khronos (`github.khronos.org/glTF-Validator/`) e no visualizador **gltf-viewer** para confirmar ausências de avisos de tangente, animação quebrada ou escala zerada.

---

## 6. Orçamentos Preliminares de Performance (Referência Não Restritiva)

Os valores abaixo funcionam como referência saudável para GitHub Pages + dispositivos móveis 4G, podendo ser ajustados caso a fidelidade artística oficial exija maior detalhe:

| Métrica | Alvo inicial por livro (`.glb`) | Justificativa |
| :--- | :--- | :--- |
| **Geometria (triângulos)** | `15.000 – 45.000 tris` | Garante `60 fps` confortáveis em GPUs móveis intermediárias sem serrilhado nas capas. |
| **Draw Calls** | `4 – 12 draw calls` por livro | Combinar malhas estáticas por material idêntico reduz sobrecarga de CPU WebGL. |
| **Materiais distintos** | `2 – 5 materiais` | Ex.: Capa/Lombada, Metais/Ornamentos, Bloco de Páginas, Página Animada. |
| **Resolução de Texturas** | `1024×1024` (ou `2048×2048` apenas para capa principal) | Texturas acima de `2048 px` consomem VRAM elevada em mobile (`4×` memória a cada dobra). |
| **Peso total do `.glb`** | **`<= 2.5 – 5.0 MiB`** por livro | Carregado somente sob demanda; mantém resposta rápida fora da rota crítica inicial. |
| **Memória gráfica estimada** | `< 45 MiB` VRAM ativo por livro | Descartada obrigatoriamente via `dispose()` ao sair do modo 3D (`disposeGpuOnExit: true`). |

---

## 7. Conteúdo Multilíngue e Camadas de Leitura

Um único `.glb` atende **PT-BR**, **EN** e **RU**:
- **Alternativa principal recomendada (Camada Editorial HTML Sobreposta / Lado a Lado):** O livro 3D atua como peça visual cinematográfica e gatilho tátil (`opening`, `turning_page`, `closing`), enquanto os textos completos do capítulo permanecem em HTML semântico (`<article>` / `<nav>`), garantindo seleção de texto, leitores de tela, indexação SEO e troca instantânea entre `pt-BR`, `en` e `ru`.
- **Alternativa complementar (Textura Dinâmica Canvas 2D):** Títulos de capa/capítulo ou ilustrações de folha podem ser projetados no `.glb` via `CanvasTexture` a partir das strings já existentes em `narrativeArchive.ts`, sem nunca remover o texto HTML acessível do DOM.

---

## 8. Direção Artística Futura e Requisitos de Acessibilidade 3D

- **Atmosfera futura da biblioteca:** Obsidiana, contemplativa, cinematográfica, literária, institucional, metafísica, elegante e sóbria — definida como **interface editorial do portal**, sem estabelecer nenhuma localização ficcional canônica de Asterra.
- **Acessibilidade obrigatória (`src/lib/narrative-archive-3d/accessibility.ts`):**
  1. Leitura integral em HTML sem WebGL sempre disponível como modo padrão imediato.
  2. Detecção de `prefers-reduced-motion: reduce`, `saveData` e dispositivos com pouca memória (`deviceMemory < 2 GB`).
  3. Ativação do modo 3D estritamente opcional, sem bloqueio do acervo por hardware.
  4. Navegação completa por teclado e tecla `Escape` como saída imediata para o modo editorial 2D.
  5. Zero áudio automático (`allowAutoplayAudio: false`).
  6. Tratamento de erro de rede e `webglcontextlost` com retorno automático ao leitor 2D e liberação integral de geometrias, texturas e materiais (`adapter.dispose()`).

---

## 9. Como Cadastrar e Associar um Novo GLB Oficial no Portal

Quando o arquivo oficial do autor (ex.: `public/assets/models/archive-sydney-smoke.glb`) for disponibilizado na **FASE 06**:
1. Adicionar o `.glb` validado em `public/assets/models/`.
2. Editar a entrada correspondente em [`src/data/narrativeArchive.ts`](src/data/narrativeArchive.ts):
   - Alterar `threeD.availability` de `'pending-author-asset'` para `'ready'`.
   - Preencher `threeD.modelPath: '/assets/models/archive-sydney-smoke.glb'`.
   - Ajustar `scale`, `orientationEulerRad`, `camera`, `lighting` e o mapeamento `animations` para refletir exatamente os nomes reais das *Actions* no arquivo exportado.
3. Nenhuma modificação nos textos de `chapters` em `pt-BR`, `en` ou `ru` é necessária; o mesmo modelo atenderá imediatamente os três idiomas, e para substituir o modelo futuramente basta trocar o `.glb` e atualizar os ajustes de câmera/animação em `threeD`.

