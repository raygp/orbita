# Órbita — Especificação técnica

**Especificação técnica (Português — Brasil)**

**Versão:** 0.1.0 · **Plataforma:** Brave e Chromium com Manifest V3 · **Idioma padrão da interface:** inglês (português do Brasil selecionável)

## 1. Visão geral

Órbita substitui a nova aba por uma página de favoritos inspirada na organização de Speed Dial. A identidade própria combina papel de parede local, preto suave, cinza frio, lavanda e roxo discreto. A extensão permanece leve, local e sem telemetria.

## 2. Estrutura visual

- Papel de parede local ocupa a área da página inteira, com cor alternativa, enquadramento, posição e escurecimento ajustáveis.
- A aba de cores define uma paleta manual compartilhada para texto, superfícies, bordas e destaques em todo o layout.
- Um botão discreto de configurações fica no canto superior direito.
- Categorias ficam centralizadas perto do topo; pesquisa centralizada logo abaixo; cartões formam uma grade centralizada e compacta.
- O visual pode usar transparência e desfoque moderados sem sacrificar contraste e foco visível.
- Não exibir marca decorativa no canto superior esquerdo, slogan/identificação no rodapé, categoria repetida abaixo da pesquisa nem indicação “ENTER”.

## 3. Favoritos e navegação

### 3.1 Fonte e categorias

- A árvore retornada pela API de favoritos do navegador é a única fonte de dados.
- As pastas reais diretamente contidas nos contêineres técnicos do Chromium são categorias de nível superior, inclusive em todos os contêineres encontrados.
- Os contêineres técnicos não aparecem como categorias.
- Não existe categoria geral “Todos” nem equivalente geral.
- Favoritos diretamente nos contêineres técnicos são apresentados em “Favoritos sem pasta”, somente quando existem.
- Subpastas podem ser aninhadas em qualquer profundidade e permanecem navegáveis por uma trilha contextual; cada pasta exibe seus favoritos diretos e atalhos para suas subpastas.
- Ao abrir cada nova aba, selecionar sempre a primeira categoria real disponível; se não houver pastas, selecionar “Favoritos sem pasta” quando houver favoritos sem categoria. A seleção feita durante a sessão não altera a próxima aba. Sem pastas ou favoritos, apresentar estado vazio.
- Pastas vazias e títulos ausentes possuem rótulos/estados claros. Atualizações da árvore do navegador refletem-se na página.

### 3.2 Somente leitura

Órbita nunca cria, exclui, renomeia, move ou altera favoritos e pastas do navegador.

### 3.3 Favicons e navegação

- Priorizar o favicon mantido localmente pelo navegador usando o esquema interno de favicon disponível em Chromium/Brave, sem fallback remoto.
- Preservar proporções com `object-fit: contain`; mostrar inicial do título apenas quando a imagem falhar.
- Somente URLs HTTP, HTTPS, FTP e arquivo podem gerar cartões navegáveis; nenhum protocolo de script é executado.

## 4. Pesquisa

A barra aceita texto e envia com Enter ao mecanismo configurado. Google é o padrão; Bing e DuckDuckGo estão disponíveis. A pesquisa pode ser ocultada e a largura, altura, tipografia, ícone, cores e superfície são configuráveis. Não mostrar uma legenda “ENTER”.

## 5. Personalização

O painel usa navegação agrupada com cabeçalho fixo, navegação lateral e área de conteúdo rolável. Em telas estreitas, a navegação se adapta para uma faixa horizontal. As seções, na ordem, são Papel de parede, Layout e Cores e vidro no grupo Aparência; Categorias, Pesquisa e Favoritos no grupo Componentes; e Geral no grupo Preferências. O tema do painel é sempre dark neutro e não pode ser alterado pela paleta da página.

### 5.1 Papel de parede

- Selecionar arquivo local e visualizar antes de aplicar; substituir ou remover a imagem.
- Ajustar `cover`/`contain`, posições X/Y e escurecimento. A cor de fundo alternativa fica na seção Cores e vidro.
- Guardar o Blob original em IndexedDB, sem conversão com perda; guardar preferências em `chrome.storage.local`.
- Exibir o Blob original diretamente, sem conversão ou cópia adicional. Cada nova aba faz uma leitura local do IndexedDB e deixa o navegador decodificar a imagem; uma migração remove prévias antigas em cache.
- Falhas de decodificação, quota, leitura e escrita devem ser comunicadas sem perder a imagem previamente aplicada.

### 5.2 Layout e componentes

- Posições verticais independentes para categorias, pesquisa e grade são deslocamentos relativos à altura da janela.
- Configurar o número de itens por linha (até 12, limitado pelo espaço disponível), largura máxima, distribuição horizontal, dimensão dos cartões, gaps X/Y e alinhamento central das linhas incompletas.
- Categorias: fonte, altura, espaçamento, paddings, arredondamento, destaque e texto selecionado da paleta compartilhada, opacidade, borda e desfoque.
- Pesquisa: largura, altura, fonte, ícone, padding, raio, fundo, borda, texto, placeholder, opacidade e desfoque.
- Favoritos: largura, altura, favicon, texto, espaçamento, padding, raio, cores, opacidade e desfoque.
- Categorias, pesquisa e cartões compartilham as cores de superfície, texto, borda e destaque. Opacidade, transparência de borda e desfoque são ajustáveis por componente; os painéis da página compartilham a paleta e permitem ajustar opacidade, borda e desfoque.
- O diálogo de configurações usa uma superfície dark neutra fixa, com estilo moderno semitransparente; suas cores e aparência não são personalizáveis.
- Cada seção pode voltar aos padrões. A restauração geral exige confirmação e mantém o Blob do wallpaper; explica que suas preferências visuais voltam aos padrões.
- A opacidade de borda é independente para categorias, pesquisa, cartões e painel; cada componente também oferece uma opção direta para ocultar sua borda.
- A seção Geral mantém o idioma e a exportação/importação de um arquivo JSON local versionado com preferências, idioma e os bytes originais do papel de parede, quando existente. A restauração valida versão, valores e imagem antes da confirmação e substitui as preferências e o wallpaper locais; um backup sem wallpaper o remove. Nenhum dado é enviado pela rede.
- Em Cores e vidro, é possível gerar localmente um ZIP com `manifest.json` de tema Chromium, usando uma cor dominante amostrada do wallpaper aplicado ou da prévia. A instalação é manual pelo modo de desenvolvedor após extrair o ZIP; a extensão não altera o tema ativo do navegador e não exporta a imagem.

## 6. Persistência e privacidade

- `chrome.storage.local`: preferências e idioma.
- IndexedDB: Blob do wallpaper.
- Nenhum dado de favorito, configuração ou imagem é transmitido a serviços externos. Arquivos de configurações são gerados e lidos localmente.
- A permissão `bookmarks` é usada somente para leitura; `storage` persiste preferências.

## 7. Compatibilidade e desempenho

- Manifest V3 em Brave e Chromium.
- JavaScript/HTML/CSS nativos, sem framework ou dependência externa.
- `backdrop-filter` é aprimoramento progressivo com fundos opacos alternativos.
- Imagens de wallpaper são carregadas por Blob URL local e validadas antes de aplicar.
- A restauração do wallpaper faz uma única leitura do Blob original; não cria bitmap, canvas ou cópia persistente em cada abertura. A tradução automática observa apenas mensagens dinâmicas de status, e o índice da árvore evita cópias temporárias dos arrays de filhos.
- Leituras atrasadas do IndexedDB não podem reaplicar um wallpaper antigo após troca, remoção ou importação; prévias de arquivos fora de ordem são descartadas. Conexões do IndexedDB fecham quando outra aba solicita uma atualização do banco.
- Layout adapta-se a larguras menores, respeita redução de movimento e evita rolagem horizontal.

## 8. Escopo não incluído

A extensão não altera a transparência da barra de abas ou endereço do navegador.

---

# Technical specification (English)

**Version:** 0.1.0 · **Platform:** Brave and Chromium with Manifest V3 · **Default UI language:** English (Brazilian Portuguese available in settings)

## Overview

Órbita replaces the new tab with a local Speed Dial page, hierarchical bookmark navigation, configurable search, and customizable appearance. Its design uses local wallpapers, soft black, cool gray, lavender, and restrained purple. The extension stays lightweight and has no telemetry.

## Interface and navigation

- Categories, search, and the bookmark grid remain horizontally centered. A customizable wallpaper fills the page.
- Real folders inside Chromium's technical bookmark containers become categories, while the containers themselves stay hidden. There is no general “All” category. Root-level bookmarks remain accessible through the contextual “Unfiled bookmarks” category.
- Folders can be nested to any depth and remain navigable through a contextual breadcrumb; each folder shows its direct bookmarks and shortcuts to its child folders. Every new tab starts at the first available category (or “Unfiled bookmarks” when no folders exist); in-session selection does not carry over. Bookmark access is read-only.
- The UI defaults to English. Brazilian Portuguese can be selected under **Settings → General → Language**; the preference is stored locally. User-created bookmark and folder names are never translated.
- Google is the default search provider, with Bing and DuckDuckGo also available. Queries go to the selected provider only when submitted.

## Customization and persistence

- Local wallpapers are stored and displayed directly from the original Blob in IndexedDB, without conversion or a duplicate cache. Each new tab makes one local database read and lets the browser decode the image; a migration removes obsolete cached previews.
- The colors tab defines a manually selected shared palette for text, surfaces, borders, and accents throughout the layout.
- Preferences and language are stored in `chrome.storage.local`.
- The settings dialog has a fixed neutral dark theme with a modern translucent surface; its appearance cannot be customized. Its fixed header and grouped navigation frame a scrollable content area, adapting to a horizontal navigation strip on narrow screens. Sections appear in this order: Wallpaper, Layout, Colors and glass under Appearance; Categories, Search, Bookmarks under Components; and General under Preferences.
- A shared manual palette controls text, selected text, accent, surfaces, and borders across page components. Component dimensions, positions, opacity, border visibility, and blur remain configurable in their relevant sections. The wallpaper fallback color is controlled in Colors and glass.
- Settings backups are versioned local JSON files containing preferences, language, and the original wallpaper image bytes when present. Import validates the version, values, and image before asking for confirmation; it replaces local preferences and wallpaper, and a backup without a wallpaper removes the current one. Files are processed locally.
- Colors and glass can generate a local ZIP with a Chromium theme `manifest.json`, using a dominant color sampled from the applied wallpaper or its preview. Installation is manual through developer mode after extracting the ZIP; the extension does not change the active browser theme or include the image.
- The number of bookmark items per row is configurable up to 12 and adapts to the available screen width.
- The extension uses native browser APIs, with no frameworks, telemetry, or required remote services, and remains compatible with Manifest V3.
- Wallpaper restoration reads the original Blob once and does not create a bitmap, canvas, or persistent copy on each tab. Automatic translation watches only dynamic status messages, and bookmark indexing avoids temporary copies of child arrays.
- Delayed IndexedDB reads cannot restore an outdated wallpaper after replacement, removal, or import; out-of-order file previews are discarded. IndexedDB connections close when another tab requests a database upgrade.

## Privacy and security

Bookmarks, preferences, and images are never sent to the developer. Favicons are requested from Brave/Chromium itself. Only allowed URL schemes can be opened, and the extension never creates or modifies bookmarks.
