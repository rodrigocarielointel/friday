# Black Friday 2026 Hub — Radar Auditado de Ofertas Reais

Central web interativa do **Projeto Black Friday 2026**, preparada para deploy instantâneo na **Vercel** e atualização contínua via Git push.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Frodrigocarielointel%2Ffriday)

## Recursos
- **Pesquisa instantânea (`/`) e filtros avançados:** macro-departamentos (`Roupas & Academia` e `Tech & Games`), 10 subdepartamentos, filtro por loja, ordenação por menor preço/maior queda real, slider de preço máximo e chips rápidos.
- **Montador Interativo de Look (Esporte Fino):** compare o Mix Campeão com combos C&A, Riachuelo e Renner com cupons copiáveis em 1 clique.
- **Simulador de Orçamento Local:** drawer lateral com controle de teto (padrão `R$ 1.500,00`), saldo restante e economia real salvos em `localStorage`.
- **100% Links Diretos & Fotos Auditadas:** todas as ofertas apontam diretamente para a página oficial do produto, com cupom validado individualmente e histórico real de 3 a 5 meses.
- **Arquitetura escalável:** basta editar `data/catalog.js` (adicionar novos produtos ou departamentos em `SECTIONS` e `PRODUCTS`) e fazer `git push` para a Vercel publicar automaticamente em segundos.

## Estrutura do Projeto
```text
├── index.html          # Estrutura do app e SEO/metadata
├── styles.css          # Tema dark/light moderno e responsivo
├── app.js              # Busca, filtros, Look Builder e Simulador
├── data/
│   └── catalog.js      # Catálogo modular (config, seções e 44 ofertas)
├── assets/img/         # Imagens locais otimizadas (fallback anti-hotlink)
├── favicon.svg         # Ícone vetorial BF26
└── vercel.json         # Headers de cache e URLs limpas para Vercel
```

## Como publicar na Vercel
1. Acesse [vercel.com/new](https://vercel.com/new) e conecte sua conta GitHub.
2. Importe o repositório `rodrigocarielointel/friday`.
3. Mantenha **Framework Preset: Other** e **Root Directory: `./`** (não precisa comando de build).
4. Clique em **Deploy** — qualquer novo `git push` na branch `main` redeploya o site automaticamente.
