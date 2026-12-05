# Órbita — Your Digital Space

**A customizable, privacy-first new tab for Brave and Chromium.** Órbita brings a Speed Dial experience inspired by Vivaldi, with its own design and implementation. It is not affiliated with Vivaldi.

[Português (Brasil)](#português-brasil)

## Download and install

### Quick install from this repository

1. Download the repository using **Code → Download ZIP** and extract the ZIP file, or clone it with `git clone https://github.com/rayforgelab/orbita.git`.
2. Open `brave://extensions` in Brave, or `chrome://extensions` in Chromium.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted `orbita` project folder (the folder containing `manifest.json`).
5. Open a new tab. Órbita is ready.

Keep the project folder on your computer; the browser loads the extension from that folder. To update, download or pull the latest version, return to the extensions page, and click the extension's **Reload** button. For a packaged build, see [Releases](https://github.com/rayforgelab/orbita/releases) when available.

### From a ZIP package

Extract the downloaded ZIP first, then use **Load unpacked** and choose the extracted folder containing `manifest.json`. Do not select the ZIP file itself.

## Features

- Bookmark folders and subfolders, with read-only access.
- Local website favicons, configurable web search, and compact Speed Dial tiles.
- Local wallpaper with framing, position, and dimming controls.
- Customizable layout, colors, transparency, blur, and component sizes.
- English interface by default, with Brazilian Portuguese available in **Settings → Panel → Language**.
- Local settings export and import, including the original wallpaper.
- No telemetry or required external services. Search queries are sent to the selected search provider only when submitted.

## Development

Requirements: Node.js 18+ and Python 3.9+. No npm dependencies are required.

```sh
npm test
npm run check
npm run package
```

See [CONTRIBUTING.md](CONTRIBUTING.md), [the technical specification](docs/SPECIFICATION.md), and [the Web Store checklist](docs/CHROME_WEB_STORE.md).

## Privacy and license

Read [PRIVACY.md](PRIVACY.md). A license has not yet been selected; until one is added, do not assume the source code is licensed for reuse.

---

## Português (Brasil)

**Uma nova aba personalizável e focada em privacidade para Brave e Chromium.** O Órbita oferece uma experiência Speed Dial inspirada no Vivaldi, com identidade e implementação próprias. O projeto não é afiliado ao Vivaldi.

### Baixar e instalar

1. Baixe o repositório em **Code → Download ZIP** e extraia o arquivo, ou clone com `git clone https://github.com/rayforgelab/orbita.git`.
2. No Brave, abra `brave://extensions`. No Chromium, abra `chrome://extensions`.
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta extraída do projeto `orbita` (a pasta que contém `manifest.json`).
5. Abra uma nova aba. O Órbita estará pronto.

Mantenha a pasta do projeto no computador; o navegador carrega a extensão diretamente dela. Para atualizar, baixe ou atualize o repositório, volte à página de extensões e clique em **Recarregar**. Quando houver um pacote publicado, consulte [Releases](https://github.com/rayforgelab/orbita/releases).

### Instalar usando um ZIP

Extraia o ZIP baixado e use **Carregar sem compactação**, selecionando a pasta extraída que contém `manifest.json`. Não selecione o arquivo ZIP diretamente.

### Recursos

- Pastas e subpastas dos favoritos, com acesso somente para leitura.
- Favicons locais, pesquisa configurável e cartões compactos.
- Papel de parede local com controles de enquadramento, posição e escurecimento.
- Personalização do layout, cores, transparência, desfoque e dimensões.
- Interface em inglês por padrão, com opção de português do Brasil em **Configurações → Painel → Idioma**.
- Exportação e importação local das configurações, incluindo o papel de parede original.
- Sem telemetria ou serviços externos obrigatórios. A pesquisa só é enviada ao mecanismo escolhido quando consultada.

### Desenvolvimento

Requisitos: Node.js 18+ e Python 3.9+. O projeto não exige dependências npm.

```sh
npm test
npm run check
npm run package
```

Consulte [CONTRIBUTING.md](CONTRIBUTING.md), [a especificação técnica](docs/SPECIFICATION.md) e [a lista de publicação na Web Store](docs/CHROME_WEB_STORE.md).

### Privacidade e licença

Leia [PRIVACY.md](PRIVACY.md). Uma licença ainda não foi escolhida; até que seja adicionada, não presuma que o código pode ser reutilizado sob uma licença aberta.
