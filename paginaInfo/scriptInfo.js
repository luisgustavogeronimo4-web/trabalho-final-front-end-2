const URL_API = "https://rickandmortyapi.com/api/character/"; // Endpoint base para consulta individual por ID

// Traduções dos valores que a API envia em inglês
const STATUS_PT = {
  Alive: "Vivo", // Traduz Alive para Vivo
  Dead: "Morto", // Traduz Dead para Morto
  unknown: "Desconhecido" // Traduz unknown para Desconhecido
};

const GENERO_PT = {
  Male: "Masculino", // Traduz Male para Masculino
  Female: "Feminino", // Traduz Female para Feminino
  Genderless: "Sem gênero", // Traduz Genderless para Sem gênero
  unknown: "Desconhecido" // Traduz unknown para Desconhecido
};

const ESPECIE_PT = {
  Human: "Humano", // Traduz Human para Humano
  Alien: "Alienígena", // Traduz Alien para Alienígena
  Humanoid: "Humanoide", // Traduz Humanoid para Humanoide
  Robot: "Robô", // Traduz Robot para Robô
  Animal: "Animal", // Traduz Animal para Animal
  Cronenberg: "Cronenberg", // Mantém Cronenberg
  "Mythological Creature": "Criatura mitológica", // Traduz criatura mitológica
  Poopybutthole: "Poopybutthole", // Mantém Poopybutthole
  Disease: "Doença", // Traduz Disease para Doença
  unknown: "Desconhecida" // Traduz unknown para Desconhecida
};

// Selecionando os elementos do HTML
const detalhes = document.getElementById("detalhes"); // Contêiner principal dos detalhes
const mensagem = document.getElementById("mensagem"); // Elemento de mensagens e erros
const linkVoltar = document.getElementById("linkVoltar"); // Botão/link de retorno à listagem

// Recuperando o ID e os filtros enviados pela URL
const parametros = new URLSearchParams(window.location.search); // Lê parâmetros da URL atual

const id = parametros.get("id"); // Obtém ID do personagem
const pagina = parametros.get("page") || 1; // Obtém página de origem ou 1
const nomeFiltro = parametros.get("name") || ""; // Obtém filtro de nome ou vazio
const statusFiltro = parametros.get("status") || ""; // Obtém filtro de status ou vazio

// O botão "Voltar" retorna para a mesma página e filtros da listagem
const voltarParams = new URLSearchParams(); // Cria construtor de parâmetros de retorno
voltarParams.set("page", pagina); // Define página de retorno
if (nomeFiltro) { // Inclui filtro de nome se existir
  voltarParams.set("name", nomeFiltro); // Codifica e define name
}
if (statusFiltro) { // Inclui filtro de status se existir
  voltarParams.set("status", statusFiltro); // Codifica e define status
}
linkVoltar.href = "../index.html?" + voltarParams.toString(); // Atualiza destino do link voltar

// Traduz um valor usando um dos objetos acima; se não tiver tradução, devolve o valor original
function traduzir(tabela, valor) { // Busca tradução na tabela correspondente
  if (tabela[valor]) { // Verifica se existe chave na tabela
    return tabela[valor]; // Retorna valor traduzido
  }
  return valor; // Retorna valor original caso não exista
}

// Cria uma Promise que termina depois de "ms" milissegundos
function esperar(ms) { // Aguarda tempo em milissegundos
  return new Promise((resolve) => { // Cria nova Promise
    setTimeout(resolve, ms); // Resolve após o tempo informado
  });
}

// Tenta novamente quando a requisição falha por limite ou instabilidade da API
async function buscarComRetry(url) { // Faz fetch com até 4 tentativas
  for (let tentativa = 1; tentativa <= 4; tentativa++) { // Repete até 4 vezes
    try {
      const resposta = await fetch(url); // Executa requisição HTTP
      return resposta; // Retorna resposta obtida
    } catch {
      mensagem.textContent = "A API pediu uma pausa. Tentando novamente em 3 segundos..."; // Informa nova tentativa na tela
      await esperar(3000); // Aguarda 3 segundos antes de tentar novamente
    }
  }

  throw new Error("Não foi possível acessar a API. Verifique sua conexão ou aguarde alguns segundos e recarregue a página."); // Lança erro final após tentativas esgotadas
}

// Nova consulta à API usando o ID
function carregarDetalhes(id) { // Busca e renderiza dados do personagem
  buscarComRetry(URL_API + id) // Consulta endpoint do personagem específico
    .then((resposta) => { // Recebe resposta HTTP
      if (!resposta.ok) { // Verifica status de erro HTTP (ex.: 404)
        throw new Error("Personagem não encontrado."); // Lança erro para personagem inexistente
      }
      return resposta.json(); // Converte resposta para JSON
    })
    .then((personagem) => { // Recebe objeto do personagem
      mensagem.remove(); // Remove mensagem de carregamento
      montarDetalhes(personagem); // Cria elementos dos detalhes na tela
    })
    .catch((erro) => { // Captura falhas ou erros lançados
      console.log("Erro:", erro.message); // Exibe erro no console
      mensagem.textContent = erro.message; // Mostra mensagem de erro ao usuário
      mensagem.classList.add("mensagem--erro"); // Aplica estilo visual de erro
    });
}

// Cria dinamicamente os elementos com as informações do personagem
function montarDetalhes(personagem) { // Monta estrutura completa de detalhes
  // Imagem
  const figura = document.createElement("figure"); // Cria contêiner figure da imagem
  figura.classList.add("detalhes__figura"); // Adiciona classe de estilo da figura

  const imagem = document.createElement("img"); // Cria elemento img
  imagem.classList.add("detalhes__imagem"); // Adiciona classe de estilo da imagem
  imagem.src = personagem.image; // Define URL da imagem
  imagem.alt = "Imagem de " + personagem.name; // Define texto alternativo acessível

  // Se a imagem falhar por causa do limite da API, tenta de novo (até 3 vezes)
  let tentativas = 0; // Inicializa contador de novas tentativas da imagem

  imagem.addEventListener("error", () => { // Escuta falha ao carregar imagem
    if (tentativas < 3) { // Limita a 3 tentativas
      tentativas++; // Incrementa contador
      setTimeout(() => { // Aguarda 3 segundos para nova tentativa
        imagem.src = personagem.image + "?tentativa=" + tentativas; // Força recarregamento da imagem
      }, 3000);
    }
  });

  figura.appendChild(imagem); // Insere imagem na figura

  // Informações
  const info = document.createElement("section"); // Cria seção de informações principais
  info.classList.add("detalhes__info"); // Adiciona classe de estilo da seção

  const titulo = document.createElement("h1"); // Cria título principal do personagem
  titulo.classList.add("detalhes__nome"); // Adiciona classe de estilo do título
  titulo.textContent = personagem.name; // Define nome do personagem

  const selo = document.createElement("p"); // Cria parágrafo do selo de status
  selo.classList.add("selo"); // Adiciona classe base do selo
  selo.classList.add("selo--grande"); // Adiciona variação grande para detalhes
  selo.classList.add("selo--" + personagem.status); // Adiciona classe conforme status
  selo.textContent = traduzir(STATUS_PT, personagem.status); // Exibe status traduzido

  info.appendChild(titulo); // Adiciona título à seção de informações
  info.appendChild(selo); // Adiciona selo à seção de informações

  // Ficha com os dados
  const ficha = document.createElement("dl"); // Cria lista de definições para os atributos
  ficha.classList.add("ficha"); // Adiciona classe de estilo da ficha

  let origem = personagem.origin.name; // Lê nome da origem
  if (origem === "unknown") { // Verifica se origem é desconhecida
    origem = "Desconhecida"; // Traduz para Desconhecida
  }

  let localizacao = personagem.location.name; // Lê nome da última localização
  if (localizacao === "unknown") { // Verifica se localização é desconhecida
    localizacao = "Desconhecida"; // Traduz para Desconhecida
  }

  const quantidade = personagem.episode.length; // Conta total de episódios
  let episodios = quantidade + " episódios"; // Texto padrão no plural
  if (quantidade === 1) { // Ajusta para singular quando houver 1 episódio
    episodios = "1 episódio"; // Texto no singular
  }

  // Cada item é um array com rótulo e valor
  const itens = [ // Lista de linhas exibidas na ficha
    ["Espécie", traduzir(ESPECIE_PT, personagem.species)], // Linha de espécie traduzida
    ["Tipo", personagem.type], // Linha de tipo
    ["Gênero", traduzir(GENERO_PT, personagem.gender)], // Linha de gênero traduzido
    ["Origem", origem], // Linha de origem
    ["Última localização", localizacao], // Linha de última localização
    ["Aparece em", episodios] // Linha de quantidade de episódios
  ];

  itens.forEach((item) => { // Percorre cada campo da ficha
    const rotulo = item[0]; // Obtém rótulo do campo
    const valor = item[1]; // Obtém valor do campo

    // Pula os campos vazios (o "Tipo" costuma vir vazio nessa API)
    if (!valor) { // Ignora campos sem valor preenchido
      return; // Avança para o próximo item
    }

    const linha = document.createElement("div"); // Cria agrupador da linha
    linha.classList.add("ficha__item"); // Adiciona classe de estilo da linha

    const dt = document.createElement("dt"); // Cria termo da definição
    dt.classList.add("ficha__rotulo"); // Adiciona classe de estilo do rótulo
    dt.textContent = rotulo; // Define texto do rótulo

    const dd = document.createElement("dd"); // Cria descrição da definição
    dd.classList.add("ficha__valor"); // Adiciona classe de estilo do valor
    dd.textContent = valor; // Define texto do valor

    linha.appendChild(dt); // Adiciona rótulo à linha
    linha.appendChild(dd); // Adiciona valor à linha
    ficha.appendChild(linha); // Adiciona linha à ficha
  });

  info.appendChild(ficha); // Insere ficha na seção de informações

  detalhes.appendChild(figura); // Insere figura no artigo de detalhes
  detalhes.appendChild(info); // Insere informações no artigo de detalhes
}

// Validando o ID antes de consultar a API: precisa existir e ser um número inteiro positivo
if (!id || !/^[1-9]\d*$/.test(id)) { // Valida formato numérico positivo do ID
  mensagem.textContent = "ID inválido ou não informado."; // Exibe mensagem de validação
  mensagem.classList.add("mensagem--erro"); // Aplica estilo de erro
} else {
  carregarDetalhes(id); // Busca detalhes do personagem válido
}