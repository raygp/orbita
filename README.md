# Órbita — Your Digital Space

Órbita é uma extensão Manifest V3 para Brave e Chromium que transforma a nova aba em uma página local de Speed Dial, com navegação hierárquica dos favoritos, pesquisa e aparência personalizável.

## Instalação no Brave

1. Abra `brave://extensions`.
2. Ative **Modo do desenvolvedor**.
3. Selecione **Carregar sem compactação** e escolha a pasta deste projeto.
4. Abra uma nova aba para usar o Órbita.

Após alterações locais, recarregue a extensão em `brave://extensions` e abra uma nova aba.

## Desenvolvimento e verificações

Requisitos: Node.js 18 ou superior e Python 3.9 ou superior. O projeto não usa dependências npm.

```sh
npm test       # testes funcionais
npm run check  # manifesto, recursos locais e sintaxe JavaScript
npm run package # cria dist/orbita-<versão>.zip
```

O ZIP gerado contém `manifest.json`, `src/` e `assets/` na raiz, pronto para revisão e envio manual. Antes de publicar, instale o ZIP em um perfil de teste limpo e confira a experiência no Brave/Chromium. Consulte [docs/CHROME_WEB_STORE.md](docs/CHROME_WEB_STORE.md) para preparar a listagem.

## Privacidade e licença

Consulte [PRIVACY.md](PRIVACY.md) para o tratamento local de favoritos, preferências, wallpapers e pesquisas. A política deve ser publicada em uma URL pública estável para a listagem da loja. A licença do código ainda deve ser escolhida pelo mantenedor antes de disponibilizar o repositório publicamente.

## Recursos

- Categorias correspondem a pastas reais; subpastas preservam sua hierarquia. Favoritos diretamente nos contêineres do navegador aparecem em **Favoritos sem pasta**.
- Os favoritos são somente leitura. Criação, organização e exclusão continuam no gerenciador nativo do navegador.
- A pesquisa usa Google inicialmente e pode ser alterada nas configurações.
- Wallpapers locais e preferências visuais ficam no dispositivo. O wallpaper é armazenado em IndexedDB; preferências e última categoria em `chrome.storage.local`.
- Cores, transparência, desfoque, dimensões, grade e posição de cada grupo podem ser ajustados no painel.
- As bordas de categorias, pesquisa, cartões e painel podem ser ocultadas independentemente. O painel exporta/importa um arquivo JSON local com as configurações e o papel de parede original.

## Permissões

- `bookmarks`: leitura da árvore de favoritos e observação de mudanças.
- `storage`: persistência local de preferências e categoria atual.
- `favicon`: leitura dos favicons pelo endpoint interno do Chromium.

O projeto não usa telemetria nem serviços remotos obrigatórios. Arquivos de configurações são criados e lidos somente no dispositivo.
