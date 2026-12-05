# Chrome Web Store submission guide

## Suggested listing copy (English)

**Name:** Órbita — Your Digital Space

**Short description:** A customizable, privacy-first new tab for your browser bookmarks.

**Description:** Órbita turns your new tab into a local Speed Dial, inspired by Vivaldi's browsing experience and built with its own visual identity. Browse real bookmark folders and subfolders, search the web with your chosen provider, and customize tiles, colors, transparency, layout, and local wallpaper. Bookmarks are read-only. Preferences and images stay on your device; the extension has no telemetry and does not send this data to the developer.

**Single purpose:** Replace the new tab with a customizable local dashboard for read-only bookmark navigation and user-initiated web search.

## Before submission

- [ ] Create the store listing using the maintainer's real account and contact details.
- [ ] Publish `PRIVACY.md` at a stable public URL and enter it in the privacy section.
- [ ] Review data declarations and justify permissions against the submitted build.
- [ ] Capture a real Brave/Chromium screenshot without personal data; do not present mockups as a running build.
- [ ] Check listing name, description, language, category, support contact, and version.
- [ ] Run `npm test`, `npm run check`, and `npm run package`; inspect the ZIP and install it in a clean test profile.
- [ ] Submit through the Developer Dashboard and wait for review. This repository does not submit automatically.

Store requirements can change; confirm current requirements in the Developer Dashboard and official documentation before submission.

---

# Preparação para a Chrome Web Store (Português — Brasil)

## Texto sugerido para a listagem (pt-BR)

**Nome:** Órbita — Your Digital Space

**Resumo:** Uma nova aba privada e personalizável para navegar pelos favoritos com papel de parede local.

**Descrição:** Órbita transforma a nova aba em um Speed Dial local. Navegue pelas pastas e subpastas reais dos favoritos, pesquise na web pelo provedor escolhido e personalize cartões, cores, transparência, posição e papel de parede. Os favoritos são somente leitura. Preferências e imagens ficam no dispositivo; a extensão não usa telemetria nem envia esses dados ao desenvolvedor.

**Finalidade única:** Exibir e personalizar a nova aba do navegador com navegação local dos favoritos e pesquisa iniciada pela pessoa usuária.

## Antes de enviar

- [ ] Criar o item no Developer Dashboard com a conta e os dados reais do mantenedor.
- [ ] Publicar `PRIVACY.md` em URL pública estável e cadastrar a URL na seção de privacidade.
- [ ] Revisar as declarações de dados e justificar as permissões conforme o comportamento efetivo da versão enviada.
- [ ] Capturar pelo menos uma imagem real da extensão no Brave/Chromium, sem conteúdo pessoal, em 1280×800 (recomendado) ou 640×400. Não usar mockups como se fossem a interface executada.
- [ ] Revisar nome, descrição, idioma, categoria, contato de suporte e versão no Dashboard.
- [ ] Executar `npm test`, `npm run check` e `npm run package`; revisar o conteúdo do ZIP e instalá-lo em um perfil de teste limpo.
- [ ] Submeter pelo Dashboard e aguardar revisão. Este repositório não publica automaticamente.

O ícone 128×128 PNG faz parte do pacote ZIP. A imagem promocional é opcional; capturas de tela são obrigatórias. Requisitos e formatos podem mudar, então confirme-os no Dashboard e na documentação oficial antes do envio.
