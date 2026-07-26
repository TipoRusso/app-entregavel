# Moldes Pro 2.0 — Fase 1

Esta versão consolida o inventário dos oito pacotes enviados numa biblioteca única.

## Já funciona

- 2.036 coleções catalogadas
- 3.137 ficheiros inventariados
- pesquisa instantânea
- filtros por público, categoria e tamanho
- favoritos
- histórico de moldes recentes
- área de videoaulas
- modo escuro
- instalação como PWA
- layout para telemóvel e computador

## Publicação

Envie todos os ficheiros desta pasta para a raiz de um novo repositório GitHub e ligue-o à Vercel.

## Etapa ainda necessária

Os PDFs, vídeos e ficheiros CDR continuam nos pacotes originais. O catálogo guarda o nome e o caminho de cada ficheiro, mas os botões só podem abrir o conteúdo depois de receberem URLs públicas ou assinadas.

Preencha o campo `url` de cada ficheiro no `catalog.json`, ou use o modelo `links-template.csv` para associar os links do Drive.

Não coloque os arquivos de centenas de MB diretamente na Vercel. Use Google Drive, Cloudflare R2, Supabase Storage ou outro armazenamento de ficheiros.
