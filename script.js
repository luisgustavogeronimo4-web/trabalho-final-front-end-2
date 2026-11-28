// ====================================
// Rota 1 — Listagem geral de personagens
// ====================================

const URL_API = "https://rickandmortyapi.com/api/character";

// Traduções dos valores porque a API envia em inglês
const STATUS_PT = {
  Alive: "Vivo",
  Dead: "Morto",
  unknown: "Desconhecido"
};

const ESPECIE_PT = {
  Human: "Humano",
  Alien: "Alienígena",
  Humanoid: "Humanoide",
  Robot: "Robô",
  Animal: "Animal",
  Cronenberg: "Cronenberg",
  "Mythological Creature": "Criatura mitológica",
  Poopybutthole: "Poopybutthole",
  Disease: "Doença",
  unknown: "Desconhecida"
};

// Selecionando os elementos do HTML
const listaPersonagens = document.getElementById("listaPersonagens");
const mensagem = document.getElementById("mensagem");
const paginacao = document.getElementById("paginacao");
const campoBusca = document.getElementById("campoBusca");
const filtroStatus = document.getElementById("filtroStatus");

// Lendo os parametros da URL 
const parametros = new URLSearchParams(window.location.search);
const paginaAtual = Number(parametros.get("page")) || 1;
const nomeBusca = parametros.get("name") || "";
const statusBusca = parametros.get("status") || "";

// Mantem os filtros preenchidos no formulario
campoBusca.value = nomeBusca;
filtroStatus.value = statusBusca;

// Traduz um valor usando um dos objetos acima
// Se não houver tradução, devolve o valor original
function traduzir(tabela, valor)  {
  if (tabela[valor]) {
    return tabela[valor];
  }
  return valor;
}

// Monta o final da URL com a pagina e os filtros atuais.
// É usado nos links de paginação e no link "Ver detalhes".
function montarFiltros(pagina) {
  return "page=" + pagina + "&name=" + nomeBusca + "&status=" + statusBusca;
}

// Cria uma Promise que termina depois de "ms" milissegundos
function esperar(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// A API tem um limite de requisições. Quando ele é ultrapassado, ela responde com o status 429 (Too Many Requests), Nesse caso, esperamos 3 segundos e tentamos de novo (até 4 vezes).

async function buscarComRetry(url) {
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    try {
      const resposta = await fetch(url);
      return resposta;
    } catch {
      mensagem.textContent = "A API pediu uma pausa. Tentando novamente em 3 segundos...";
      await esperar(3000);
    }
  }

  throw new Error("Não foi possível acessar a API. Verifique sua conexão ou aguarde alguns segundos e recarregue a página.");
}

// Consulta a API com fetch() + async/await
async function carregarPersonagens() {
  try {
    let url = URL_API + "?page=" + paginaAtual;

    if (nomeBusca) {
      url = url + "&name=" + nomeBusca;
    }

    if (statusBusca) {
      url = url + "&status=" + statusBusca;
    }

    const resposta = await buscarComRetry(url);

    // A API responde com erro (404) quando a busca não encontra ninguém
    if (!resposta.ok) {
      throw new Error("Nenhum personagem encontrado. Tente outro nome ou filtro.");
    }

    const dados = await resposta.json();
    const total = dados.info.count;
    const totalPaginas = dados.info.pages;

    if (total === 1) {
      mensagem.textContent = "1 personagem encontrado — página " + paginaAtual + " de " + totalPaginas;
    } else {
      mensagem.textContent = total + " personagens encontrados — página " + paginaAtual + " de " + totalPaginas;
    }

    dados.results.forEach((personagem) => {
      const card = criarCard(personagem);
      listaPersonagens.appendChild(card);
    });

    criarPaginacao(totalPaginas);

  } catch (erro) {
    console.log("Erro:", erro.message);
    mensagem.textContent = erro.message;
    mensagem.classList.add("mensagem--erro");
  }
}

// Cria dinamicamente o card de um personagem
function criarCard(personagem) {
  const card = document.createElement("article");
  card.classList.add("card");

  const figura = document.createElement("figure");
  figura.classList.add("card__figura");

  const imagem = criarImagem(personagem);
  figura.appendChild(imagem);

  const corpo = document.createElement("div");
  corpo.classList.add("card__corpo");

  const nome = document.createElement("h3");
  nome.classList.add("card__nome");
  nome.textContent = personagem.name;

  // Selo de status: a classe muda conforme o status (Alive, Dead ou unknown)
  const selo = document.createElement("p");
  selo.classList.add("selo");
  selo.classList.add("selo--" + personagem.status);
  selo.textContent = traduzir(STATUS_PT, personagem.status) + " • " + traduzir(ESPECIE_PT, personagem.species);

  const local = document.createElement("p");
  local.classList.add("card__local");
  if (personagem.location.name === "unknown") {
    local.textContent = "Última localização: Desconhecida";
  } else {
    local.textContent = "Última localização: " + personagem.location.name;
  }

  // Link para a Rota 2. Leva o ID do personagem e os filtros atuais,
  // para que o botão "Voltar" retorne à mesma página da listagem.
  const link = document.createElement("a");
  link.classList.add("botao");
  link.classList.add("card__botao");
  link.textContent = "Ver detalhes";
  link.href = "paginaInfo/info.html?id=" + personagem.id + "&" + montarFiltros(paginaAtual);

  corpo.appendChild(nome);
  corpo.appendChild(selo);
  corpo.appendChild(local);
  corpo.appendChild(link);

  card.appendChild(figura);
  card.appendChild(corpo);

  return card;
}

// Cria a imagem do personagem.
// As imagens também contam no limite da API: se uma falhar,
// esperamos alguns segundos e tentamos carregar de novo (até 3 vezes).
function criarImagem(personagem) {
  const imagem = document.createElement("img");
  imagem.classList.add("card__imagem");
  imagem.src = personagem.image;
  imagem.alt = "Imagem de " + personagem.name;

  let tentativas = 0;

  imagem.addEventListener("error", () => {
    if (tentativas < 3) {
      tentativas++;
      setTimeout(() => {
        imagem.src = personagem.image + "?tentativa=" + tentativas;
      }, 3000);
    }
  });

  return imagem;
}

// Cria os links "Anterior" e "Próxima"
function criarPaginacao(totalPaginas) {
  if (paginaAtual > 1) {
    const anterior = document.createElement("a");
    anterior.classList.add("botao");
    anterior.classList.add("botao--secundario");
    anterior.textContent = "← Anterior";
    anterior.href = "index.html?" + montarFiltros(paginaAtual - 1);
    paginacao.appendChild(anterior);
  }

  const indicador = document.createElement("span");
  indicador.classList.add("paginacao__indicador");
  indicador.textContent = paginaAtual + " / " + totalPaginas;
  paginacao.appendChild(indicador);

  if (paginaAtual < totalPaginas) {
    const proxima = document.createElement("a");
    proxima.classList.add("botao");
    proxima.classList.add("botao--secundario");
    proxima.textContent = "Próxima →";
    proxima.href = "index.html?" + montarFiltros(paginaAtual + 1);
    paginacao.appendChild(proxima);
  }
}

carregarPersonagens();
