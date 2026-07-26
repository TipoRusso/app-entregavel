# Moldes Pro 2.0 — versão organizada por sub-nicho

## Alterações feitas

- Coleções repetidas foram fundidas quando tinham o mesmo público, tipo de peça e nome normalizado.
- A biblioteca agora é dividida por sub-nicho: Vestidos, Blusas e tops, Pijamas, Fitness, Pets, etc.
- Cada módulo recebeu uma imagem própria relacionada com o conteúdo.
- Itens sem fotografia usam automaticamente a imagem do módulo.
- O texto “Aguardando link” foi substituído por “Link por associar”.
- Foi adicionado um filtro específico por tipo de peça.

## Estado dos ficheiros

As imagens funcionam no app porque estão incluídas no projeto.

Os PDFs, vídeos e CDRs continuam sem abrir porque os ficheiros grandes não estão alojados dentro do app e o inventário ainda não contém URLs públicas. Para ativar os botões, associe os links do Drive no campo `url` de cada ficheiro no `catalog.json`, ou use o `links-template.csv`.

## Números desta versão

- Coleções antes: 2036
- Coleções depois de agrupar duplicados: 1165
- Sub-nichos: 19
- Ficheiros inventariados: 4132

## Publicação

Substitua no repositório:

- `index.html`
- `app.js`
- `styles.css`
- `catalog.json`
- pasta `assets/`

Depois aguarde o novo deploy da Vercel.
