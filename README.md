<a id="english"></a>

<p align="center">
  <img src="assets/icons/icon-128.png" alt="Órbita logo" width="112">
</p>

<h1 align="center">Órbita — Your Digital Space</h1>

<p align="center"><strong>A customizable new tab for Brave and Chromium, built around your browser bookmarks.</strong><br>Local wallpapers, configurable search, and a quiet, space-inspired interface.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.1.0-9b87f5?style=for-the-badge" alt="Version 0.1.0">
  <img src="https://img.shields.io/badge/Manifest-V3-7654a6?style=for-the-badge" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Browser-Brave%20%7C%20Chromium-51416f?style=for-the-badge" alt="Brave and Chromium">
  <img src="https://img.shields.io/badge/Privacy-Local--first-342b43?style=for-the-badge" alt="Local-first privacy">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#install">Install</a> ·
  <a href="#privacy-and-permissions">Privacy</a> ·
  <a href="#development">Development</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#português-brasil">Português</a>
</p>

> ⚠️ **Known limitation:** nested bookmark folders do not work reliably in the current version. See [details](#known-limitations) before relying on nested navigation.

## Project status

Órbita is an actively maintained, early-stage project. The current version is `0.1.0`. Bookmark navigation for nested folders is known to be unreliable; see [Known limitations](#known-limitations) before relying on it.

## Features

- Replaces the browser's new tab with a customizable local dashboard.
- Reads the browser bookmark tree and refreshes the page when bookmarks change.
- Uses browser-provided favicons and supports HTTP, HTTPS, FTP, and file links.
- Includes Google, Bing, and DuckDuckGo as configurable search providers.
- Stores and displays the original wallpaper locally without re-encoding it; offers layout, color, opacity, and blur controls.
- Supports English by default and Brazilian Portuguese in **Settings → Panel → Language**.
- Exports and imports settings and wallpaper through local files.
- Uses native JavaScript, HTML, CSS, and Manifest V3, with no telemetry or required remote services.

<a id="known-limitations"></a>

### Known limitations

**Nested bookmark folders do not work reliably in the current version.** A nested folder or its contents may not appear at the expected level while navigating. This limitation concerns display and navigation only; Órbita does not modify bookmarks. Top-level folders and their direct bookmarks remain the intended primary workflow while this issue is being addressed.

## Install

Órbita is not currently presented here as a browser-store release. Install the unpacked extension from a local checkout:

1. Download the [repository ZIP](https://github.com/raygp/orbita/archive/refs/heads/master.zip) and extract it, or clone the repository:

   ```sh
   git clone https://github.com/raygp/orbita.git
   ```

2. Open `brave://extensions` in Brave or `chrome://extensions` in Chromium.
3. Turn on **Developer mode**.
4. Select **Load unpacked** and choose the project root, the folder containing `manifest.json`.
5. Open a new tab. To load later changes, return to the extensions page and click **Reload** on Órbita.

Keep the project folder in place while the unpacked extension is installed. Do not select the ZIP file or the `src` directory.

## Privacy and permissions

- The `bookmarks` permission reads the browser's bookmark tree. Bookmark access is read-only.
- Preferences and the selected category are stored in `chrome.storage.local`; the original wallpaper is stored in local IndexedDB.
- Bookmark data, preferences, and wallpaper are not sent to the project or a third-party service.
- Search queries are sent to the selected search provider only when submitted. The provider then handles the query under its own privacy policy.
- The `favicon` permission requests icons from the browser itself; Órbita does not use a remote favicon service.

See the full [Privacy Policy](PRIVACY.md).

## Development

### Requirements

- Node.js 18 or newer
- Python 3.9 or newer for packaging

The project has no npm dependencies. From the repository root, run:

```sh
npm test       # Run the automated test suite
npm run check  # Check the manifest, local resources, HTML IDs, and JavaScript syntax
npm run package # Create dist/orbita-0.1.0.zip for manual installation or review
```

The package command creates `dist/` locally; the ZIP contains the extension manifest, source files, and icons. For browser-level checks, load the unpacked project in Brave or Chromium and open a new tab.

### Repository layout

```text
assets/icons/             Extension icons
docs/                     Installation, technical specification, and store guidance
scripts/                  Validation and ZIP packaging scripts
src/modules/appearance/   Appearance settings and local wallpaper handling
src/modules/bookmarks/    Bookmark tree and favicon helpers
src/newtab/               New-tab HTML, styles, and application entry point
src/styles/               Shared layout, component, and theme styles
tests/                    Automated tests
```

Bookmark data is intentionally read-only. Keep changes lightweight and local, and review [Contributing](CONTRIBUTING.md) before opening a change. Security reports should follow [Security](SECURITY.md).

## Documentation

- [Installation guide](docs/INSTALLATION.md)
- [Technical specification](docs/SPECIFICATION.md)
- [Chrome Web Store preparation](docs/CHROME_WEB_STORE.md)
- [Changelog](CHANGELOG.md)
- [Privacy policy](PRIVACY.md)
- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

No license has been selected. Until a license is added, do not assume that the source code may be reused, modified, or redistributed.

---

## Português (Brasil)

**Uma nova aba personalizável para Brave e Chromium, integrada aos favoritos do navegador.** O Órbita mantém os dados dos favoritos e as preferências no dispositivo, com papel de parede local, pesquisa configurável e uma interface discreta inspirada no espaço.

[English](#english)

## Situação do projeto

O Órbita é um projeto em estágio inicial e com manutenção ativa. A versão atual é `0.1.0`. A navegação por subpastas dos favoritos não é confiável; consulte [Limitações conhecidas](#limitacoes-conhecidas) antes de depender dela.

<p align="center">
  <img src="https://img.shields.io/badge/Vers%C3%A3o-0.1.0-9b87f5?style=for-the-badge" alt="Versão 0.1.0">
  <img src="https://img.shields.io/badge/Manifesto-V3-7654a6?style=for-the-badge" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Navegador-Brave%20%7C%20Chromium-51416f?style=for-the-badge" alt="Brave e Chromium">
  <img src="https://img.shields.io/badge/Privacidade-Local--first-342b43?style=for-the-badge" alt="Privacidade local">
</p>

> ⚠️ **Limitação conhecida:** subpastas dos favoritos não funcionam corretamente de forma confiável na versão atual. Veja [detalhes](#limitacoes-conhecidas) antes de depender da navegação aninhada.

## Recursos

- Substitui a nova aba do navegador por um painel local personalizável.
- Lê a árvore de favoritos do navegador e atualiza a página quando ela muda.
- Usa favicons fornecidos pelo navegador e aceita links HTTP, HTTPS, FTP e arquivo.
- Oferece Google, Bing e DuckDuckGo como mecanismos de pesquisa configuráveis.
- Armazena e exibe o papel de parede original localmente, sem recodificá-lo; permite ajustar layout, cores, opacidade e desfoque.
- Usa inglês por padrão e oferece português do Brasil em **Configurações → Painel → Idioma**.
- Exporta e importa configurações e papel de parede por arquivos locais.
- Usa JavaScript, HTML, CSS e Manifest V3 nativos, sem telemetria ou serviços remotos obrigatórios.

<a id="limitacoes-conhecidas"></a>

### Limitações conhecidas

**Subpastas dos favoritos não funcionam corretamente de forma confiável na versão atual.** Uma pasta aninhada ou seu conteúdo pode não aparecer no nível esperado durante a navegação. Essa limitação afeta apenas a exibição e a navegação; o Órbita não altera os favoritos. Pastas de nível superior e seus favoritos diretos são o fluxo principal previsto enquanto o problema é tratado.

## Instalação

No momento, o Órbita não é apresentado aqui como uma versão publicada em loja. Instale a extensão sem compactação a partir de uma cópia local:

1. Baixe o [ZIP do repositório](https://github.com/raygp/orbita/archive/refs/heads/master.zip) e extraia-o, ou clone o repositório:

   ```sh
   git clone https://github.com/raygp/orbita.git
   ```

2. No Brave, abra `brave://extensions`. No Chromium, abra `chrome://extensions`.
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a raiz do projeto, que contém `manifest.json`.
5. Abra uma nova aba. Para carregar alterações futuras, volte à página de extensões e clique em **Recarregar** no Órbita.

Mantenha a pasta do projeto no mesmo local enquanto a extensão sem compactação estiver instalada. Não selecione o ZIP nem a pasta `src`.

## Privacidade e permissões

- A permissão `bookmarks` lê a árvore de favoritos do navegador. O acesso é somente para leitura.
- Preferências e a categoria selecionada ficam em `chrome.storage.local`; o papel de parede original fica no IndexedDB local.
- Favoritos, preferências e papel de parede não são enviados ao projeto nem a serviços de terceiros.
- As pesquisas são enviadas ao mecanismo selecionado somente quando consultadas. O provedor trata a consulta conforme sua própria política de privacidade.
- A permissão `favicon` solicita ícones ao próprio navegador; o Órbita não usa um serviço remoto de favicons.

Leia a [Política de privacidade](PRIVACY.md) completa.

## Desenvolvimento

### Requisitos

- Node.js 18 ou superior
- Python 3.9 ou superior para gerar o pacote

O projeto não possui dependências npm. Na raiz do repositório, execute:

```sh
npm test       # Executa a suíte automatizada
npm run check  # Verifica manifesto, recursos locais, IDs do HTML e sintaxe JavaScript
npm run package # Cria dist/orbita-0.1.0.zip para instalação ou revisão manual
```

O comando de pacote cria `dist/` localmente; o ZIP contém o manifesto, os arquivos-fonte e os ícones da extensão. Para verificar no navegador, carregue o projeto sem compactação no Brave ou Chromium e abra uma nova aba.

### Estrutura do repositório

```text
assets/icons/             Ícones da extensão
docs/                     Instalação, especificação técnica e preparação para lojas
scripts/                  Verificação e geração do ZIP
src/modules/appearance/   Preferências visuais e papel de parede local
src/modules/bookmarks/    Árvore de favoritos e favicons
src/newtab/               HTML, estilos e ponto de entrada da nova aba
src/styles/               Layout, componentes e temas compartilhados
tests/                    Testes automatizados
```

Os favoritos são intencionalmente somente leitura. Mantenha as alterações leves e locais e consulte [Como contribuir](CONTRIBUTING.md) antes de propor mudanças. Para reportar problemas de segurança, siga a [Política de segurança](SECURITY.md).

## Documentação

- [Guia de instalação](docs/INSTALLATION.md)
- [Especificação técnica](docs/SPECIFICATION.md)
- [Preparação para a Chrome Web Store](docs/CHROME_WEB_STORE.md)
- [Histórico de alterações](CHANGELOG.md)
- [Política de privacidade](PRIVACY.md)
- [Como contribuir](CONTRIBUTING.md)
- [Política de segurança](SECURITY.md)

## Licença

Ainda não foi escolhida uma licença. Até que uma licença seja adicionada, não presuma que o código pode ser reutilizado, modificado ou redistribuído.
