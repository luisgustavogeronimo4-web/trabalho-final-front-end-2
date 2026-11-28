// ==========================================
// Rota 2 — Detalhes de um personagem específico
// ==========================================

const URL_API = "https://rickandmortyapi.com/api/character/";

// Traduções dos valores que a API envia em inglês
const STATUS_PT = {
  Alive: "Vivo",
  Dead: "Morto",
  unknown: "Desconhecido"
};

const GENERO_PT = {
  Male: "Masculino",
  Female: "Feminino",
  Genderless: "Sem gênero",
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
const detalhes = document.getElementById("detalhes");
const mensagem = document.getElementById("mensagem");
const linkVoltar = document.getElementById("linkVoltar");

// 1) Recuperando o ID e os filtros enviados pela URL
// (ex.: info.html?id=1&page=2&name=rick&status=alive)
const parametros = new URLSearchParams(window.location.search);
const id = parametros.get("id");
const pagina = parametros.get("page") || 1;
const nomeFiltro = parametros.get("name") || "";
const statusFiltro = parametros.get("status") || "";

// O botão "Voltar" retorna para a mesma página e filtros da listagem
linkVoltar.href = "../index.html?page=" + pagina + "&name=" + nomeFiltro + "&status=" + statusFiltro;

// Traduz um valor usando um dos objetos acima.
// Se não houver tradução, devolve o valor original.
function traduzir(tabela, valor) {
  if (tabela[valor]) {
    return tabela[valor];
  }
  return valor;
}

// Cria uma Promise que termina depois de "ms" milissegundos
function esperar(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// A API tem um limite de requisições. Quando ele é ultrapassado,
// ela bloqueia por alguns segundos e o fetch() falha ("Failed to fetch").
// Nesse caso, esperamos 3 segundos e tentamos de novo (até 4 vezes).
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

// 2) Nova consulta à API usando o ID (fetch + .then())
function carregarDetalhes(id) {
  buscarComRetry(URL_API + id)
    .then((resposta) => {
      if (!resposta.ok) {
        throw new Error("Personagem não encontrado.");
      }
      return resposta.json();
    })
    .then((personagem) => {
      mensagem.remove();
      montarDetalhes(personagem);
    })
    .catch((erro) => {
      console.log("Erro:", erro.message);
      mensagem.textContent = erro.message;
      mensagem.classList.add("mensagem--erro");
    });
}

// 3) Cria dinamicamente os elementos com as informações do personagem
function montarDetalhes(personagem) {
  // Imagem
  const figura = document.createElement("figure");
  figura.classList.add("detalhes__figura");

  const imagem = document.createElement("img");
  imagem.classList.add("detalhes__imagem");
  imagem.src = personagem.image;
  imagem.alt = "Imagem de " + personagem.name;

  // Se a imagem falhar por causa do limite da API, tenta de novo (até 3 vezes)
  let tentativas = 0;
  imagem.addEventListener("error", () => {
    if (tentativas < 3) {
      tentativas++;
      setTimeout(() => {
        imagem.src = personagem.image + "?tentativa=" + tentativas;
      }, 3000);
    }
  });

  figura.appendChild(imagem);

  // Informações
  const info = document.createElement("section");
  info.classList.add("detalhes__info");

  const titulo = document.createElement("h1");
  titulo.classList.add("detalhes__nome");
  titulo.textContent = personagem.name;

  const selo = document.createElement("p");
  selo.classList.add("selo");
  selo.classList.add("selo--grande");
  selo.classList.add("selo--" + personagem.status);
  selo.textContent = traduzir(STATUS_PT, personagem.status);

  info.appendChild(titulo);
  info.appendChild(selo);

  // Ficha com os dados (dl = lista de definições, tag semântica)
  const ficha = document.createElement("dl");
  ficha.classList.add("ficha");

  let origem = personagem.origin.name;
  if (origem === "unknown") {
    origem = "Desconhecida";
  }

  let localizacao = personagem.location.name;
  if (localizacao === "unknown") {
    localizacao = "Desconhecida";
  }

  const quantidade = personagem.episode.length;
  let episodios = quantidade + " episódios";
  if (quantidade === 1) {
    episodios = "1 episódio";
  }

  // Cada item é um array: [rótulo, valor]
  const itens = [
    ["Espécie", traduzir(ESPECIE_PT, personagem.species)],
    ["Tipo", personagem.type],
    ["Gênero", traduzir(GENERO_PT, personagem.gender)],
    ["Origem", origem],
    ["Última localização", localizacao],
    ["Aparece em", episodios]
  ];

  itens.forEach((item) => {
    const rotulo = item[0];
    const valor = item[1];

    // Pula os campos vazios (o "Tipo" costuma vir vazio na API)
    if (!valor) {
      return;
    }

    const linha = document.createElement("div");
    linha.classList.add("ficha__item");

    const dt = document.createElement("dt");
    dt.classList.add("ficha__rotulo");
    dt.textContent = rotulo;

    const dd = document.createElement("dd");
    dd.classList.add("ficha__valor");
    dd.textContent = valor;

    linha.appendChild(dt);
    linha.appendChild(dd);
    ficha.appendChild(linha);
  });

  info.appendChild(ficha);

  detalhes.appendChild(figura);
  detalhes.appendChild(info);
}

// Validando o ID antes de consultar a API:
// precisa existir e ser um número inteiro positivo
if (!id || !/^[1-9]\d*$/.test(id)) {
  mensagem.textContent = "ID inválido ou não informado.";
  mensagem.classList.add("mensagem--erro");
} else {
  carregarDetalhes(id);
}
