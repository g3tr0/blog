---
title: "CTF Intigriti LeakyJar"
date: "30 de junho de 2026"
readTime: "4 min"
tag: "CTF Intigriti"
---


# Introdução

Essa é a minha solução (write-up) do CTF **Intigriti LeakyJar**. Espero que gostem!

Durante o dia, meu amigo **MDR** me avisou que havia um novo CTF na Intigriti. Bom, decidi me arriscar nessa aventura...

## O site

Somos apresentados ao site **Leaky Jar**, que a princípio se descreve como um site *"where bakers share their best cookie recipes — and argue about them in the reviews."* — ou seja, uma comunidade onde padeiros compartilham receitas de cookies e discutem sobre elas nas avaliações.

O site tem várias opções e um painel de registro. Como todo bom usuário, me registrei.

![Tela inicial do Leaky Jar](articles/images/leakyjar/01-home.png)

## Entendendo a aplicação

O site tem várias páginas, então comecei visitando e me aprofundando em cada uma para entender o funcionamento. Logo percebi alguns pesquisadores testando payloads de **XSS**. A princípio achei que poderia ser esse o caminho, porém em nenhum dos pontos que testei havia uma saída (output) com sanitização deficiente — então descartei essa hipótese.

Dois detalhes, no entanto, chamaram minha atenção:

1. As requisições **POST** eram enviadas com `Content-Type: application/x-www-form-urlencoded`, um forte indício de possibilidade de **CSRF**.
2. O cookie de sessão era definido com `SameSite=None`.

E o que isso significa? Que se um formulário de CSRF for disparado a partir de **outro site**, o navegador envia os cookies junto com a requisição. Ou seja, conseguimos fazer uma requisição para um endpoint da vítima usando os cookies dela.

![Análise das requisições e do cookie de sessão](articles/images/leakyjar/02-requests-cookie.png)

## A ideia

Sabendo disso, temos também dois pontos importantes a destacar na aplicação.

O primeiro é o endpoint `https://leakyjar.intigriti.io/submit`, que nos permite enviar uma URL para o **admin (Master Baker)**. Sabemos, então, que ele vai clicar no nosso link caso a gente o envie.

![Endpoint /submit para enviar URL ao admin](articles/images/leakyjar/03-submit.png)

O segundo ponto — e a pergunta fundamental em cenários como esse — é: **o que conseguimos fazer caso tenhamos um CSRF?** A aplicação tem vários vetores possíveis, como enviar mensagens em nome do usuário ou salvar valores controlados por nós. Vários deles fariam mais sentido se tivéssemos um XSS, mas no caso em questão o que nos interessa está em `https://leakyjar.intigriti.io/vault`, que tem duas opções:

- **Share my recipe box**
- **Shared with you**

Testando o **Share my recipe box**, vemos que ele pede um valor: o *username* do usuário com quem queremos compartilhar a nossa caixa de receitas. A requisição enviada é um **POST** com `Content-Type` urlencoded — perfeito para o nosso ataque. E o fator decisivo: a seção **Shared with you** mostra justamente as caixas de receita que foram compartilhadas conosco.

![Opções Share my recipe box e Shared with you no /vault](articles/images/leakyjar/04-vault.png)

## A exploração

Com tudo isso em mente, podemos montar o ataque. A ideia é forçar o admin, via CSRF, a **compartilhar a caixa de receitas dele conosco** — e é lá que a flag está.

Primeiro, fazemos um compartilhamento com o nosso próprio usuário para capturar a requisição legítima:

![Compartilhando a caixa com o próprio usuário](articles/images/leakyjar/05-share-self.png)

Em seguida, pegamos essa requisição via proxy (Burp, Caido) e, a partir dela, criamos o payload de CSRF. A diferença é que, em vez de um username qualquer, colocamos o **nosso próprio username** (`g3tr0`) como destinatário — assim, quando o admin disparar a requisição, é a caixa de receitas *dele* que será compartilhada *conosco*:

```html
<html>
  <body>
    <form action="https://leakyjar.intigriti.io/share" method="POST">
      <input type="hidden" name="username" value="g3tr0" />
      <input type="submit" value="Submit request" />
    </form>
    <script>
      history.pushState('', '', '/');
      document.forms[0].submit();
    </script>
  </body>
</html>
```

Depois, basta hospedar a página — no meu caso, hospedei no meu próprio servidor.

Por fim, enviamos a POC para o admin através do `/submit`. Ao voltarmos para o `/vault`, vemos que o admin compartilhou algo conosco. Clicamos em **view** e... pronto! Pegamos a flag.

![Caixa do admin compartilhada conosco no /vault](articles/images/leakyjar/06-shared-by-admin.png)

![Flag capturada](articles/images/leakyjar/07-flag.png)

## Conclusão

O desafio explorava uma combinação clássica, mas muitas vezes esquecida: um cookie de sessão com `SameSite=None`, requisições `POST` em formato urlencoded (sem proteção anti-CSRF) e uma funcionalidade sensível — o compartilhamento da caixa de receitas. Juntando isso com um endpoint que entrega um clique do admin garantido, conseguimos um **CSRF** que força a vítima a compartilhar dados privados conosco.

E é isso! Espero que tenham gostado!
