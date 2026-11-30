const CHAVE_CARRINHO = "fit7_carrinho";

let produtoSelecionado = null;

function obterCarrinho() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
  } catch {
    return [];
  }
}

function salvarCarrinho(carrinho) {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function atualizarContador() {
  const carrinho = obterCarrinho();

  const quantidade = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  const contador = document.getElementById("quantidadeSacola");

  if (contador) {
    contador.textContent = quantidade;
  }
}

function adicionarProduto(produto) {
  const carrinho = obterCarrinho();

  const existente = carrinho.find(
    item =>
      item.nome === produto.nome &&
      item.observacao === produto.observacao
  );

  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({
      id: Date.now(),
      nome: produto.nome,
      preco: produto.preco,
      quantidade: 1,
      observacao: produto.observacao || ""
    });
  }

  salvarCarrinho(carrinho);
  atualizarContador();
}

// Identifica o produto que abriu o modal.
document.addEventListener("show.bs.modal", (event) => {
  if (event.target.id !== "modalProd1") return;

  const botao = event.relatedTarget;

  if (!botao) return;

  const card = botao.closest(".card");

  if (!card) return;

  const nome = card.querySelector(".card-title")?.textContent.trim();
  const precoTexto = card.querySelector(".fs-4")?.textContent || "";

  const preco = Number(
    precoTexto
      .replace("R$", "")
      .replace(/\./g, "")
      .replace(",", ".")
      .trim()
  );

  if (!nome || !Number.isFinite(preco)) return;

  produtoSelecionado = { nome, preco };

  const titulo = document.getElementById("modalProd1Label");

  if (titulo) {
    titulo.textContent = nome;
  }

  const observacao = document.getElementById("obs1");

  if (observacao) {
    observacao.value = "";
  }
});

// Confirma a inclusão na sacola.
document.addEventListener("click", (event) => {
  const botao = event.target.closest(
    "#modalProd1 .modal-footer .btn-warning"
  );

  if (!botao || !produtoSelecionado) return;

  const observacao =
    document.getElementById("obs1")?.value.trim() || "";

  adicionarProduto({
    ...produtoSelecionado,
    observacao
  });

  produtoSelecionado = null;

  alert("Produto adicionado à sacola!");
});

// Atualiza o contador quando a página carrega.
atualizarContador();
