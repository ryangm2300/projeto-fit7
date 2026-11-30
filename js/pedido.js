
import { supabase } from "./config.js";

const CHAVE_CARRINHO = "fit7_carrinho";

function obterCarrinho() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
  } catch {
    return [];
  }
}

function salvarCarrinho(carrinho) {
  localStorage.setItem(
    CHAVE_CARRINHO,
    JSON.stringify(carrinho)
  );
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function atualizarPedido() {
  const lista = document.getElementById("listaProdutos");

  if (!lista) return;

  const carrinho = obterCarrinho();

  lista.replaceChildren();

  let total = 0;

  carrinho.forEach((produto, indice) => {
    const subtotal = produto.preco * produto.quantidade;
    total += subtotal;

    const item = document.createElement("div");
    item.className = "produto mb-3 p-3 border rounded";

    const titulo = document.createElement("h5");
    titulo.textContent = produto.nome;

    const preco = document.createElement("p");
    preco.textContent = formatarMoeda(subtotal);

    const quantidade = document.createElement("span");
    quantidade.textContent = `Quantidade: ${produto.quantidade}`;

    const remover = document.createElement("button");
    remover.className = "btn btn-danger btn-sm ms-3";
    remover.textContent = "Remover";

    remover.addEventListener("click", () => {
      const novoCarrinho = obterCarrinho();
      novoCarrinho.splice(indice, 1);
      salvarCarrinho(novoCarrinho);
      atualizarPedido();
    });

    item.append(titulo, preco, quantidade, remover);
    lista.appendChild(item);
  });

  const elementoTotal = document.getElementById("total");

  if (elementoTotal) {
    elementoTotal.textContent = formatarMoeda(total);
  }

  const botao = document.getElementById("finalizar");

  if (botao) {
    botao.disabled = carrinho.length === 0;
  }
}

async function finalizarPedido() {
  const mensagem = document.getElementById("mensagem");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    if (!data.user) {
      mensagem.textContent =
        "Faça login antes de finalizar o pedido.";

      window.location.href = "login.html";
      return;
    }

    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
      mensagem.textContent = "Sua sacola está vazia.";
      return;
    }

    const total = carrinho.reduce(
      (soma, produto) =>
        soma + produto.preco * produto.quantidade,
      0
    );

    mensagem.textContent =
      `Pedido demonstrativo finalizado! Total: ${formatarMoeda(total)}.`;

    // Simulação acadêmica:
    // não registra pedidos no banco de dados.

    salvarCarrinho([]);
    atualizarPedido();

  } catch (error) {
    mensagem.textContent =
      error.message || "Erro ao finalizar pedido.";

    console.error("Erro no pedido:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarPedido();

  const botao = document.getElementById("finalizar");

  if (botao) {
    botao.addEventListener("click", finalizarPedido);
  }
});
