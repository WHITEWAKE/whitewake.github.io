# WHITEWAKE — Official Website

Site estático oficial de WHITEWAKE. Português e inglês, sem dependências externas ou etapas de compilação.

## Publicação

Este projeto foi preparado para `https://whitewake.github.io/`. Envie o conteúdo da pasta diretamente à raiz da branch `main` do repositório `WHITEWAKE/whitewake.github.io`, incluindo `.nojekyll` e as pastas `assets` e `en`. Não envie a pasta externa como um subdiretório. GitHub Pages: Deploy from a branch → main → / (root).

Para testar localmente, na pasta que contém `index.html`, execute `python -m http.server 8000` e acesse `http://localhost:8000/`. Os caminhos absolutos exigem um servidor HTTP na raiz; abrir por duplo clique não reproduz o site.

## Conteúdo

- `index.html`, `asterra.html`, `sydney-smoke.html`, `volumes.html`, `galeria.html`: páginas em português.
- `en/`: versões em inglês.
- `404.html`: página de erro.
- `assets/`: CSS, JavaScript e imagens oficiais otimizadas para a web.
- `sitemap.xml`, `robots.txt`: rastreamento e descoberta.

O Volume I está em desenvolvimento. O elemento visual na seção Volumes é uma representação tipográfica, não uma capa oficial. A enciclopédia permanece no Notion. Nenhum código de rastreamento, formulário externo ou conteúdo editorial privado foi incluído.

## Search Console

Após o deploy, adicione `https://whitewake.github.io/` como propriedade de Prefixo do URL. Baixe o arquivo HTML de verificação fornecido pelo Google e envie-o, sem renomear, à raiz da branch `main`. Depois de publicado, verifique a propriedade e envie `sitemap.xml` na área de Sitemaps. O token é exclusivo da conta e não está incluído no pacote. A indexação não é garantida pelo sitemap.

© 2026 WHITEWAKE. Todos os direitos reservados. Os materiais literários e visuais originais não são disponibilizados sob licença aberta.
