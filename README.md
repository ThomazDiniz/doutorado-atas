# Atas e Relatórios de Reunião — Doutorado

Repositório público dedicado às páginas de acompanhamento e atas de reuniões de pesquisa, separando o material compartilhado do repositório privado (`doutorado`).

## URL das Atas (GitHub Pages)

- **Página principal (índice de reuniões):** https://thomazdiniz.github.io/doutorado-atas/
- **Página 01 — Piloto Experimental (Caminhos A e B):** https://thomazdiniz.github.io/doutorado-atas/reunioes/01-piloto-frentes-a-b/

> **Como ativar no GitHub (uma única vez):** em **Settings → Pages**, escolha **Deploy from a branch**, selecione a branch **`main`** e a pasta **`/ (root)`**, e clique em **Save**.

## Estrutura do repositório

```text
doutorado-atas/
├── index.html                         # Índice principal das reuniões ("/")
├── assets/
│   ├── style.css                      # Estilo leve compartilhado (tabelas, código, imagens, vídeos)
│   └── notes.js                       # Bloco flutuante de anotações locais por página
└── reunioes/
    └── 01-piloto-frentes-a-b/
        ├── index.html                 # Página 1 — Relatório do piloto (Caminhos A e B)
        └── media/                     # Imagens, vídeos e anexos desta reunião (copiados de /doutorado)
```

## Recursos padrão em todas as páginas

- **Anotações locais no canto inferior direito:** toda página inclui o botão flutuante **Anotações** (recolhido por padrão). Ao clicar, abre um bloco de texto redimensionável cujo conteúdo é salvo automaticamente no navegador local (`localStorage`) de forma independente para cada página — com botões para copiar ou baixar em `.txt`.
- **Suporte a texto, código, imagens e vídeos:** mídias relevantes do projeto privado `/doutorado` podem ser copiadas para a pasta `media/` de cada reunião e incorporadas diretamente com `<figure class="media-card">` (`<img>` ou `<video controls>`).
