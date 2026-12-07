# Thais Giovana — Beleza

Site institucional da **Thais Giovana**, profissional de design de sobrancelhas e estética.

Apresenta os serviços com valores, a seção Sobre, os benefícios do atendimento e os canais de contato — com agendamento pelo WhatsApp e link para o Instagram.

> Status: estrutura pronta. Falta preencher os dados da cliente antes de publicar — ver [Antes de publicar](#antes-de-publicar).

## Tecnologias

- HTML, CSS e JavaScript puros — sem frameworks
- Fontes Playfair Display e DM Sans via Google Fonts
- Ícones Font Awesome via CDN
- Carrossel de procedimentos com modal de detalhes
- Layout responsivo

## Estrutura

```
thais-giovana/
├── index.html                  # Estrutura e conteúdo da página
├── style.css                   # Layout, cores e responsividade
├── script.js                   # Menu móvel, indicador, carrossel e modal
├── imagens/                    # Imagens dos serviços (a adicionar)
└── README.md
```

## Como abrir

Abra `index.html` no navegador. Não precisa instalar nada. É necessário estar online para carregar as fontes do Google Fonts e os ícones do Font Awesome.

## Serviços

| Serviço | Valor |
| --- | --- |
| Design de Sobrancelhas | R$ 00 |
| Design de Sobrancelhas com Henna | R$ 00 |
| Lash Lifting | R$ 00 |
| Brow Lamination | R$ 00 |
| Epilação Facial | R$ 00 |
| Limpeza de Pele | R$ 00 |
| Maquiagem Express | R$ 00 |
| Maquiagem Social | R$ 00 |

Todos os valores estão como **R$ 00** no `index.html` — preencher os preços reais antes de publicar.

## Antes de publicar

1. **Preços:** preencher o valor real de cada um dos 8 serviços no `index.html`.
2. **WhatsApp:** trocar o link `#` do botão de WhatsApp pelo link `https://wa.me/55DDDNUMERO` (só números, com 55 + DDD).
3. **Instagram:** trocar o link `#` do botão de Instagram pelo perfil da cliente.
4. **Imagens:** as fotos do hero e de Sobre hoje são imagens externas provisórias (Pinterest e outro site). Trocar por fotos reais da Thais, colocando os arquivos em `imagens/` e atualizando os `src` no `index.html`.
5. **Revisar** os textos das seções Sobre e de cada serviço.

## Animações

- `style.css` (`:root`): `--ease-suave` é o easing de referência usado nas animações do site.
- `script.js`: indicador deslizante do menu, carrossel de procedimentos e modal de detalhes de cada serviço.

## Segurança ao publicar

- Publique sempre em HTTPS (Netlify, Vercel, GitHub Pages e Cloudflare Pages já fazem isso).
- Se o serviço permitir configurar cabeçalhos, adicione:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Strict-Transport-Security: max-age=31536000`
- Não coloque scripts de terceiros (chat, pixel, analytics) sem avisar a política de privacidade (LGPD).

## Créditos

- Design e desenvolvimento: Sebastião Ortiz da Luz Junior — designer de UI/UX
- Cliente: Thais Giovana — Beleza
