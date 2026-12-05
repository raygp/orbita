# AGENTS.md — Órbita

## Identidade e princípios

Órbita — Your Digital Space é uma extensão de nova aba leve e focada em privacidade para Brave e Chromium com Manifest V3. Use JavaScript, HTML e CSS nativos. Não adicione frameworks, serviços remotos, telemetria ou dependências sem justificativa técnica. A extensão deve funcionar offline, exceto pela navegação solicitada pelo usuário e buscas na web.

## Arquitetura

- Separe a lógica de favoritos, aparência, configurações e armazenamento por responsabilidade.
- Preserve os módulos existentes quando corretos; prefira alterações pequenas e testáveis.
- Use APIs nativas do navegador e trate erros, dados ausentes e estados vazios.
- Mantenha permissões no mínimo necessário; favoritos são somente leitura.

## Favoritos

- A árvore do navegador é a fonte da verdade e deve ser percorrida integralmente.
- Pastas reais dos contêineres técnicos do Chromium são categorias de nível superior; subpastas são navegáveis como subcategorias.
- Não exiba os nomes técnicos dos contêineres e não ofereça categoria geral “Todos”.
- Favoritos diretamente nos contêineres técnicos permanecem acessíveis pela categoria contextual “Favoritos sem pasta”, quando existirem.
- Reabra preferencialmente a última categoria válida; se removida, selecione a primeira categoria disponível.
- Nunca crie, exclua, renomeie, mova ou altere favoritos ou pastas do navegador.

## Interface e personalização

- Preserve o estilo minimalista espacial em preto suave, cinza frio, lavanda e roxo discreto.
- Categorias, pesquisa e grade são centralizadas por padrão; a última linha da grade também deve permanecer centralizada.
- Posição vertical, dimensões, espaçamentos, cores, opacidade, desfoque e papel de parede são configuráveis.
- Wallpaper e recursos grandes ficam em IndexedDB; preferências e última categoria ficam em `chrome.storage.local`.
- Não use imagens remotas obrigatórias nem altere o conteúdo original do wallpaper.

## Escopo

- Painel avançado de personalização faz parte da interface atual.
- Exportação e importação local das configurações e do papel de parede só devem ser alteradas conforme solicitação explícita; arquivos devem ser validados antes de restaurar.
- Não remova funcionalidades que já funcionem sem justificar a mudança.

## Idiomas

- A interface da extensão usa inglês por padrão e oferece português do Brasil no painel de configurações.
- A preferência de idioma fica em `chrome.storage.local` e é aplicada sem traduzir nomes de pastas, favoritos ou outros dados do usuário.
- Documentação voltada ao público deve estar disponível em inglês e português do Brasil.

## Desenvolvimento

1. Leia esta orientação, a especificação e os arquivos envolvidos antes de editar.
2. Confirme se a funcionalidade já existe e preserve suas decisões válidas.
3. Explique mudanças arquiteturais relevantes em andamento.
4. Execute os testes disponíveis e verificações pertinentes ao código alterado.
5. Relate apenas validações realmente executadas; diferencie testes simulados de execução no navegador.

## Qualidade e privacidade

- Use nomes descritivos e funções focadas.
- Não transmita favoritos, preferências ou wallpapers.
- Valide URLs antes de torná-las navegáveis e não execute protocolos inseguros.
- Mantenha compatibilidade com Brave/Chromium MV3 e acessibilidade por teclado.
