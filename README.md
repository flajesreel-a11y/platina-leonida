# Platina Leonida

Mapa e guia da platina e do 100% de Leonida, como programa para Windows que funciona sem internet.

## Como as atualizações funcionam

- Ao abrir, o programa lê o arquivo `versao.json` deste repositório.
- Se a versão for mais nova que a instalada, ele mostra as novidades e, com um clique, baixa o pacote listado em `partes` (pasta `atualizacoes/`), confere o `sha256` e aplica.
- Pacotes podem trazer `site/` (mapa e guia), `blob/` (fotos) e `core/` (código do programa). Com `core/`, o programa reinicia sozinho.
- O progresso e as fotos do usuário ficam em `%APPDATA%\Platina Leonida` e nunca são apagados pelas atualizações.
- Também dá para conferir na mão: menu **Arquivo → Verificar atualizações**.

## Pastas

- `versao.json`: versão atual, notas e lista de partes do pacote.
- `atualizacoes/`: pacotes de atualização, em partes de até 90 MB.
- `programa/`: código do programa (Electron) e o script do instalador (NSIS).

Dados dos pontos: Open GTA 6 Map (comunidade). Mapa: GTADB, CC BY 4.0.
