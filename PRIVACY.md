# Órbita Privacy Policy

**Última atualização:** 16 de dezembro de 2026

Órbita replaces the browser's new tab page and uses the data below only to display and customize that page.

## Data accessed and use

- **Browser bookmarks:** the extension reads the bookmark tree to display folders, titles, and addresses on the new tab and listens for changes to refresh the page. Data is processed locally; Órbita does not collect or send it to the developer.
- **Favicons:** the extension asks Brave/Chromium for icons associated with bookmark addresses. It does not use a third-party favicon service.
- **Preferences and current category:** colors, dimensions, search settings, selected category, and language are stored in `chrome.storage.local`.
- **Wallpaper:** the original selected image is stored in the browser's local IndexedDB. It is not sent to the developer.
- **Export/import:** JSON files are created and read on the device. An exported file may include preferences and the wallpaper image bytes; users are responsible for protecting and sharing that file.
- **Searches:** when a query is submitted, the browser navigates to the selected provider (Google, Bing, or DuckDuckGo) with the query. That provider receives it under its own privacy practices. Órbita does not receive a copy.

## Sharing, tracking, and retention

The project does not operate a server or user account and has no advertising, analytics, or telemetry. Bookmarks, preferences, and images are not shared with the developer. Local data remains in the browser profile until changed or removed by the user, or until the browser's extension data is cleared.

## Permissions

- `bookmarks`: read and observe bookmark tree changes for the core feature.
- `storage`: save preferences and the last selected category on the device.
- `favicon`: request favicons provided by the browser itself.

## Contact and publication

This policy is included with the source code. Before publishing on the Chrome Web Store, the maintainer should make this page available at a stable public URL and provide that URL in the Developer Dashboard's privacy policy field. The maintainer's name and support contact should be added to the store listing; this project does not assume an identity or contact address.

The extension uses accessed data only for its stated functionality and follows the Limited Use requirements of the Chrome Web Store User Data Policy.

---

## Política de privacidade (Português — Brasil)

**Última atualização:** 16 de dezembro de 2026

O Órbita substitui a página de nova aba e usa os dados abaixo exclusivamente para exibir e personalizar essa página.

### Dados acessados e uso

- **Favoritos do navegador:** a extensão lê a árvore de favoritos para mostrar pastas, títulos e endereços na nova aba e acompanha alterações para atualizar a tela. Os dados são processados localmente; Órbita não os coleta nem os envia ao desenvolvedor.
- **Favicons:** a extensão solicita ao próprio Brave/Chromium os ícones associados aos endereços dos favoritos. Não usa um serviço de favicon de terceiros.
- **Preferências, idioma e categoria atual:** cores, dimensões, pesquisa, idioma e categoria selecionada são guardados em `chrome.storage.local`.
- **Papel de parede:** a imagem original escolhida é guardada no IndexedDB local do navegador. Não é enviada ao desenvolvedor.
- **Exportação/importação:** arquivos JSON são criados e lidos no dispositivo. Um arquivo exportado pode conter as preferências e os bytes da imagem de papel de parede; cabe à pessoa proteger e compartilhar esse arquivo.
- **Pesquisas:** ao enviar uma consulta, o navegador navega até o provedor escolhido (Google, Bing ou DuckDuckGo) com o texto da busca. Esse provedor recebe a consulta conforme suas próprias práticas de privacidade. Órbita não recebe cópia da consulta.

### Compartilhamento, rastreamento e retenção

O projeto não opera servidor, conta de usuário, publicidade, analytics ou telemetria. Não há compartilhamento de favoritos, preferências ou imagens com o desenvolvedor. Os dados locais permanecem no perfil do navegador até serem alterados ou removidos pela pessoa, ou até que os dados da extensão sejam apagados pelo navegador.

### Permissões

- `bookmarks`: ler e observar alterações da árvore de favoritos para a função principal.
- `storage`: salvar preferências, idioma e a última categoria no dispositivo.
- `favicon`: solicitar favicons mantidos pelo próprio navegador.

### Contato e publicação

Esta política acompanha o código-fonte. Antes da publicação na Chrome Web Store, o mantenedor deve disponibilizar esta página em um endereço público estável e informar esse endereço no campo de política de privacidade do Developer Dashboard. O nome e contato do mantenedor devem ser adicionados à listagem da loja; o projeto não presume identidade ou contato.

O uso dos dados acessados pela extensão limita-se à funcionalidade declarada e segue as restrições de uso limitado da política de dados do usuário da Chrome Web Store.
