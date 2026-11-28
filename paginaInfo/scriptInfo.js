const URL_API = "https://rickandmortyapi.com/api/character/"; // Endpoint base da API de personagens

// Traduções dos valores que a API envia em inglês
const STATUS_PT = {
  Alive: "Vivo", // Traduz status vivo
  Dead: "Morto", // Traduz status morto
  unknown: "Desconhecido" // Traduz status desconhecido
};

const GENERO_PT = {
  Male: "Masculino", // Traduz gênero masculino
  Female: "Feminino", // Traduz gênero feminino
  Genderless: "Sem gênero", // Traduz sem gênero
  unknown: "Desconhecido" // Traduz gênero desconhecido
};

const ESPECIE_PT = {
  Human: "Humano", // Traduz espécie humana
  Alien: "Alienígena", // Traduz espécie alienígena
  Humanoid: "Humanoide", // Traduz espécie humanoide
  Robot: "Robô", // Traduz espécie robô
  Animal: "Animal", // Traduz espécie animal
  Cronenberg: "Cronenberg", // Mantém termo Cronenberg
  "Mythological Creature": "Criatura mitológica", // Traduz criatura mitológica
  Poopybutthole: "Poopybutthole", // Mantém nome próprio/espécie
  Disease: "Doença", // Traduz doença
  unknown: "Desconhecida" // Traduz espécie desconhecida
};

// Selecionando os elementos do HTML
const detalhes = document.getElementById("detalhes"); // Contêiner principal dos detalhes
const mensagem = document.getElementById("mensagem"); // Elemento para avisos e erros
const linkVoltar = document.getElementById("linkVoltar"); // Link de retorno à listagem

// Recuperando o ID e os filtros enviados pela URL
const parametros = new URLSearchParams(window.location.search); // Lê query string da URL

const id = parametros.get("id"); // Obtém o ID do personagem

const pagina = parametros.get("page") || 1; // Obtém a página atual ou usa 1

const nomeFiltro = parametros.get("name") || ""; // Obtém o filtro de nome ou vazio

const statusFiltro = parametros.get("status") || ""; // Obtém o filtro de status ou vazio

// O botão "Voltar" retorna para a mesma pagina e filtros da listagem
linkVoltar.href = "../index.html?page=" + pagina + "&name=" + nomeFiltro + "&status=" + statusFiltro; // Monta URL de retorno com estado

// Traduz um valor usando um dos objetos acima, se não tiver tradução, devolve o valor original
function traduzir(tabela, valor) { // Recebe mapa de tradução e valor bruto
  if (tabela[valor]) { // Verifica se existe tradução cadastrada
    return tabela[valor]; // Retorna valor traduzido
  }
  return valor; // Retorna valor original caso não exista
}

// Cria uma Promise que termina depois de "ms" milissegundos
function esperar(ms) { // Recebe tempo em milissegundos
  return new Promise((resolve) => { // Cria promessa baseada em temporizador
    setTimeout(resolve, ms); // Resolve a promessa após o tempo informado
  });
}

// A API tem um limite de requisições. Quando ele é ultrapassado, ela bloqueia por alguns segundos e o fetch() falha ("Failed to fetch"). 
// Nesse caso, esperamos 3 segundos e tentamos de novo (até 4 vezes dessa vez).
async function buscarComRetry(url) { // Função assíncrona com novas tentativas
  for (let tentativa = 1; tentativa <= 4; tentativa++) { // Tenta até 4 vezes
    try {
      const resposta = await fetch(url); // Faz a requisição HTTP
      return resposta; // Devolve a resposta obtida
    } catch {
      mensagem.textContent = "A API pediu uma pausa. Tentando novamente em 3 segundos..."; // Informa nova tentativa na tela
      await esperar(3000); // Aguarda 3 segundos antes da próxima tentativa
    }
  }

  throw new Error("Não foi possível acessar a API. Verifique sua conexão ou aguarde alguns segundos e recarregue a página.");
  // Lança erro após esgotar tentativas
}

// Nova consulta a API usando o ID 
function carregarDetalhes(id) { // Busca dados de um personagem específico
  buscarComRetry(URL_API + id) // Consulta o endpoint do ID
    .then((resposta) => { // Recebe o objeto Response
      if (!resposta.ok) { // Verifica se o status HTTP indica erro
        throw new Error("Personagem não encontrado."); // Lança erro para ID inexistente ou falha HTTP
      }
      return resposta.json(); // Converte corpo da resposta para JSON
    })
    .then((personagem) => { // Recebe os dados já convertidos
      mensagem.remove(); // Remove mensagem de carregamento
      montarDetalhes(personagem); // Renderiza os detalhes na tela
    })
    .catch((erro) => { // Captura falhas de rede ou erros lançados
      console.log("Erro:", erro.message); // Registra erro no console
      mensagem.textContent = erro.message; // Exibe mensagem de erro na tela
      mensagem.classList.add("mensagem--erro"); // Aplica classe visual de erro
    });
}

// Cria dinamicamente os elementos com as informações do personagem
function montarDetalhes(personagem) { // Monta estrutura HTML dos detalhes
  // Imagem
  const figura = document.createElement("figure"); // Cria elemento figure

  figura.classList.add("detalhes__figura"); // Adiciona classe de estilo à figura

  const imagem = document.createElement("img"); // Cria elemento img

  imagem.classList.add("detalhes__imagem"); // Adiciona classe de estilo à imagem
  imagem.src = personagem.image; // Define URL da imagem do personagem
  imagem.alt = "Imagem de " + personagem.name; // Define texto alternativo acessível

  // Se a imagem falhar por causa do limite da API, tenta de novo (até 3 vezes)
  let tentativas = 0; // Controla quantidade de recarregamentos da imagem

  imagem.addEventListener("error", () => { // Escuta falha no carregamento da imagem
    if (tentativas < 3) { // Limita a 3 novas tentativas
      tentativas++; // Incrementa contador de tentativas
      setTimeout(() => { // Agenda nova tentativa após 3 segundos
        imagem.src = personagem.image + "?tentativa=" + tentativas; // Força nova requisição da imagem
      }, 3000);
    }
  });

  figura.appendChild(imagem); // Insere a imagem dentro da figura

  // Informações
  const info = document.createElement("section"); // Cria seção de informações

  info.classList.add("detalhes__info"); // Adiciona classe de estilo à seção

  const titulo = document.createElement("h1"); // Cria título principal do personagem

  titulo.classList.add("detalhes__nome"); // Adiciona classe de estilo ao título
  titulo.textContent = personagem.name; // Preenche com o nome do personagem

  const selo = document.createElement("p"); // Cria parágrafo para status

  selo.classList.add("selo"); // Adiciona classe base do selo
  selo.classList.add("selo--grande"); // Adiciona variação grande do selo
  selo.classList.add("selo--" + personagem.status); // Adiciona classe conforme status
  selo.textContent = traduzir(STATUS_PT, personagem.status); // Preenche status traduzido

  info.appendChild(titulo); // Adiciona título à seção de informações
  info.appendChild(selo); // Adiciona selo à seção de informações

  // Ficha com os dados 
  const ficha = document.createElement("dl"); // Cria lista de definições para a ficha

  ficha.classList.add("ficha"); // Adiciona classe de estilo à ficha

  let origem = personagem.origin.name; // Lê nome da origem do personagem
  if (origem === "unknown") { // Verifica se a origem é desconhecida
    origem = "Desconhecida"; // Traduz origem desconhecida
  }

  let localizacao = personagem.location.name; // Lê nome da última localização
  if (localizacao === "unknown") { // Verifica se a localização é desconhecida
    localizacao = "Desconhecida"; // Traduz localização desconhecida
  }

  const quantidade = personagem.episode.length; // Conta em quantos episódios aparece
  let episodios = quantidade + " episódios"; // Formata texto no plural por padrão
  if (quantidade === 1) { // Verifica se aparece em apenas 1 episódio
    episodios = "1 episódio"; // Ajusta texto para o singular
  }

  // Cada item é um array: 
  const itens = [ // Lista de campos exibidos na ficha
    ["Espécie", traduzir(ESPECIE_PT, personagem.species)], // Campo espécie
    ["Tipo", personagem.type], // Campo tipo
    ["Gênero", traduzir(GENERO_PT, personagem.gender)], // Campo gênero
    ["Origem", origem], // Campo origem
    ["Última localização", localizacao], // Campo localização atual
    ["Aparece em", episodios] // Campo contagem de episódios
  ];

  itens.forEach((item) => { // Percorre cada campo da ficha
    const rotulo = item[0]; // Obtém rótulo do campo
    const valor = item[1]; // Obtém valor do campo

    // Pula os campos vazios (o "Tipo" costuma vir vazio nessa API)
    if (!valor) { // Ignora valores vazios ou nulos
      return; // Interrompe iteração atual
    }

    const linha = document.createElement("div"); // Cria agrupador da linha da ficha

    linha.classList.add("ficha__item"); // Adiciona classe de estilo à linha

    const dt = document.createElement("dt"); // Cria termo da definição

    dt.classList.add("ficha__rotulo"); // Adiciona classe de estilo ao rótulo
    dt.textContent = rotulo; // Define texto do rótulo

    const dd = document.createElement("dd"); // Cria descrição da definição

    dd.classList.add("ficha__valor"); // Adiciona classe de estilo ao valor
    dd.textContent = valor; // Define texto do valor

    linha.appendChild(dt); // Insere rótulo na linha
    linha.appendChild(dd); // Insere valor na linha
    ficha.appendChild(linha); // Insere linha na ficha
  });

  info.appendChild(ficha); // Insere ficha na seção de informações

  detalhes.appendChild(figura); // Insere figura no artigo de detalhes
  detalhes.appendChild(info); // Insere informações no artigo de detalhes
}

// Validando o ID antes de consultar a API: precisa existir e ser um número inteiro positivo
if (!id || !/^[1-9]\d*$/.test(id)) { // Valida se o ID é inteiro positivo válido
  mensagem.textContent = "ID inválido ou não informado."; // Exibe mensagem de ID inválido
  mensagem.classList.add("mensagem--erro"); // Aplica estilo de erro à mensagem
} else {
  carregarDetalhes(id); // Inicia carregamento dos detalhes do personagem
}