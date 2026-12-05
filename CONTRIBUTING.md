# Contribuindo

Órbita usa JavaScript, HTML e CSS nativos e não requer instalação de dependências.

## Verificação local

Requisitos: Node.js 18 ou superior e Python 3.9 ou superior.

```sh
npm test
npm run check
npm run package
```

Teste também a extensão em Brave/Chromium por `brave://extensions` ou `chrome://extensions`, carregando a pasta sem compactação. Mudanças em favoritos devem continuar somente de leitura; não inclua telemetria, serviços externos, frameworks ou permissões sem necessidade documentada.

Abra uma issue para mudanças maiores antes de investir em uma implementação. Nunca publique dados pessoais, arquivos de backup, papéis de parede privados ou informações de segurança em issues públicas.
