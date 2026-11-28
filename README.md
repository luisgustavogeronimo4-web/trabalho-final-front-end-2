# Multiverso — Trabalho Final de Front-End II

Aplicação web feita com HTML, CSS e JavaScript que consome uma API externa com `fetch()` e mostra os personagens da série Rick and Morty.

## Tema escolhido

**Rick and Morty**: catálogo de personagens da série.

- **Rota 1 — Listagem geral (`index.html`)**: mostra os personagens em cards (imagem, nome, status, espécie e última localização), com busca por nome, filtro por status e paginação. Cada card tem o link **"Ver detalhes"**.
- **Rota 2 — Detalhes (`paginaInfo/info.html?id=...`)**: recupera o ID do personagem pela URL, valida esse ID, faz uma nova consulta na API e mostra a imagem e a ficha completa (espécie, tipo, gênero, origem, última localização e quantidade de episódios). Tem o link **"Voltar para a listagem"**, que volta para a mesma pagina e os mesmos filtros.

## API externa utilizada

- **The Rick and Morty API**: https://rickandmortyapi.com/documentation
- Listagem: `https://rickandmortyapi.com/api/character?page=1`
- Busca e filtro: `https://rickandmortyapi.com/api/character?page=1&name=rick&status=alive`
- Personagem específico: `https://rickandmortyapi.com/api/character/1`

A API é gratuita e não precisa de chave de acesso.

## Estrutura de arquivos

```
trabalho-final-front-end-2/
-- paginaInfo/
   |-- info.html -> (detalhes)
   |-- styleInfo.css -> estilos da página de detalhes
   |-- scriptInfo.js -> consulta do personagem pelo ID

-- index.html -> (listagem)
-- style.css -> estilos da listagem
-- script.js -> consulta na API e criação dos cards 

-- README.md

```

## Como executar

1. Descompactar o arquivo `.zip`.
2. Abra a pasta do projeto no VS Code.
3. Clique com o botão direito em `index.html` e execute.
4. É necessario estar conectado à internet, porque os dados vêm da API.

## Conceitos aplicados

| Conceito | Onde foi usado |
|---|---|
| (HTML semântico | `header`, `nav`, `main`, `section`, `article`, `figure`, `dl/dt/dd`, `footer`) |
| (`fetch()` | Consulta da listagem e do personagem específico ) |
| (`async/await` | `carregarPersonagens()` e `buscarComRetry()` ) |
| (`.then()` / `.catch()` | `carregarDetalhes()`)|
| (`try/catch` e `throw` | Tratamento de erros (personagem não encontrado, falha de conexão, limite da API) )|
| (`response.ok` e `response.json()` | Verificação e conversão da resposta ) |
| (`forEach()` | Percorrer os personagens e os itens da ficha ) |
| (`document.getElementById()` | Selecionar os elementos do HTML) |
| (`document.createElement()` e `appendChild()` | Criar os cards, a paginação e a ficha )|
| (`textContent` | Inserir o texto nos elementos criados )|
| (`classList.add()` | Adicionar classes CSS pelo JavaScript )|
| (`remove()` | Remover a mensagem de "Carregando" )|
| (`addEventListener()` | Tentar carregar de novo uma imagem que falhou )|
| (`for`, `setTimeout()` e `Promise` | Esperar 3 segundos e tentar de novo )|
| (`window.location` e `URLSearchParams` | Passar o ID e os filtros pela URL )|
| (Expressão regular | Validar o ID recebido )|
| (Objetos | Tabelas de tradução (inglês → português) ) |

## Observações

- **Limite de requisições da API:** a API aceita um número limitado de requisições em pouco tempo (as imagens também contam nisso). Quando o limite é ultrapassado, ela responde com o status **429 (Too Many Requests)**. A função `buscarComRetry()` trata isso: ela espera 3 segundos e tenta de novo (até 4 vezes), mostrando um aviso na tela. As imagens que falham também tentam carregar de novamente.
- **Tradução:** a API envia os dados em inglês. Status, espécie, gênero e locais desconhecidos são traduzidos para o português no próprio JavaScript. Mas já os nomes de personagens, locais e o campo "Tipo" ficam no original.

## Alunos

- Amanda Pereira
- Ana Carolina Cesar Ambrizi
- Luis Gustavo Geronimo
- Maisa Teixeira da Silva
- Raquel Nonato