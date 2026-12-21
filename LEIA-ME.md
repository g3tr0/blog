# getro.me · v17

## Publicar

A pasta `dist/` contém o site completo. Publique seu conteúdo na raiz do domínio. Os links, estilos e imagens usam caminhos a partir de `/`.

## Abrir localmente

Extraia o ZIP e, na pasta que contém este arquivo, execute com Python 3

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Acesse http://127.0.0.1:8000/ no navegador. No Windows, substitua `python3` por `py -3`.

## Editar

- Os textos ficam em `articles/pt/` e `articles/en/`. Os metadados ficam em `articles/index.json`.
- Para atualizar imagens dos artigos, mantenha a mesma estrutura em `articles/images/` e `dist/articles/images/`. As capas ficam em `dist/`.
- O layout usa `template.html`, `preferences.html`, `icons.py` e `build.py`.
- Edite os estilos e a navegação diretamente em `dist/style.css`, `dist/app.js`, `dist/nav.js` e `dist/motion.js`. Preserve a pasta `dist/` ao gerar o HTML.

Para gerar novamente as páginas após editar o conteúdo ou os modelos, instale o Pandoc e o Python 3 e execute na raiz do projeto

```sh
python3 build.py
```
