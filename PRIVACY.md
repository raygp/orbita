# Política de privacidade do Órbita

**Última atualização:** 4 de dezembro de 2026

Órbita substitui a página de nova aba e usa os dados abaixo exclusivamente para exibir e personalizar essa página.

## Dados acessados e uso

- **Favoritos do navegador:** a extensão lê a árvore de favoritos para mostrar pastas, títulos e endereços na nova aba e acompanha alterações para atualizar a tela. Os dados são processados localmente; Órbita não os coleta nem os envia ao desenvolvedor.
- **Favicons:** a extensão solicita ao próprio Brave/Chromium os ícones associados aos endereços dos favoritos. Não usa um serviço de favicon de terceiros.
- **Preferências e categoria atual:** cores, dimensões, busca e categoria selecionada são guardadas em `chrome.storage.local`.
- **Papel de parede:** a imagem original escolhida é guardada no IndexedDB local do navegador. Não é enviada ao desenvolvedor.
- **Exportação/importação:** arquivos JSON são criados e lidos no dispositivo. Um arquivo exportado pode conter as preferências e os bytes da imagem de papel de parede; cabe à pessoa proteger e compartilhar esse arquivo.
- **Pesquisas:** ao enviar uma consulta, o navegador navega até o provedor escolhido (Google, Bing ou DuckDuckGo) com o texto da busca. Esse provedor recebe a consulta conforme suas próprias práticas de privacidade. Órbita não recebe cópia da consulta.

## Compartilhamento, rastreamento e retenção

O projeto não opera servidor, conta de usuário, publicidade, analytics ou telemetria. Não há compartilhamento de favoritos, preferências ou imagens com o desenvolvedor. Os dados locais permanecem no perfil do navegador até serem alterados ou removidos pela pessoa, ou até que os dados da extensão sejam apagados pelo navegador.

## Permissões

- `bookmarks`: ler e observar alterações da árvore de favoritos para a função principal.
- `storage`: salvar preferências e a última categoria no dispositivo.
- `favicon`: solicitar favicons mantidos pelo próprio navegador.

## Contato e publicação

Esta política acompanha o código-fonte. Antes da publicação na Chrome Web Store, o mantenedor deve disponibilizar esta página em um endereço público estável e informar esse endereço no campo de política de privacidade do Developer Dashboard. O nome e contato do mantenedor devem ser adicionados à listagem da loja; o projeto não presume identidade ou contato.

O uso dos dados acessados pela extensão limita-se à funcionalidade declarada e segue as restrições de uso limitado da política de dados do usuário da Chrome Web Store.
