# Preparação para a Chrome Web Store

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
