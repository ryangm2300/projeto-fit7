import { supabase } from "./supabase.js";

const CHAVE_CARRINHO = "fit7_carrinho";
const $ = (id) => document.getElementById(id);

function obterCarrinho() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function salvarCarrinho(carrinho) {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function normalizarNome(valor) {
  return String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("pt-BR");
}

function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency", currency: "BRL"
  });
}

function mensagem(texto, tipo = "info") {
  const el = $("mensagem");
  el.className = `alert alert-${tipo} mt-3`;
  el.textContent = texto;
  el.hidden = false;
}

function limparMensagem() {
  const el = $("mensagem");
  el.hidden = true;
  el.textContent = "";
}

function atualizarSacola() {
  const carrinho = obterCarrinho();
  const lista = $("listaProdutos");
  lista.replaceChildren();

  if (!carrinho.length) {
    const aviso = document.createElement("div");
    aviso.className = "alert alert-info";
    aviso.textContent = "Sua sacola está vazia. Volte ao cardápio para escolher seus produtos.";
    lista.append(aviso);
  }

  carrinho.forEach((produto, indice) => {
    const item = document.createElement("div");
    item.className = "produto shadow-sm mb-3 p-3 rounded";

    const titulo = document.createElement("h5");
    titulo.className = "fw-bold";
    titulo.textContent = produto.nome;

    const preco = document.createElement("p");
    preco.className = "text-success mb-2";
    preco.textContent = `${moeda(produto.preco)} cada`;

    const controles = document.createElement("div");
    controles.className = "d-flex align-items-center gap-2";

    const menos = document.createElement("button");
    menos.className = "btn btn-outline-secondary btn-sm";
    menos.textContent = "−";
    menos.setAttribute("aria-label", `Diminuir ${produto.nome}`);
    menos.addEventListener("click", () => alterarQuantidade(indice, -1));

    const qtd = document.createElement("strong");
    qtd.textContent = produto.quantidade;

    const mais = document.createElement("button");
    mais.className = "btn btn-outline-secondary btn-sm";
    mais.textContent = "+";
    mais.setAttribute("aria-label", `Aumentar ${produto.nome}`);
    mais.addEventListener("click", () => alterarQuantidade(indice, 1));

    const remover = document.createElement("button");
    remover.className = "btn btn-outline-danger btn-sm ms-auto";
    remover.textContent = "Remover";
    remover.addEventListener("click", () => removerItem(indice));

    controles.append(menos, qtd, mais, remover);
    item.append(titulo, preco, controles);
    lista.append(item);
  });

  const total = carrinho.reduce(
    (soma, item) => soma + Number(item.preco) * Number(item.quantidade),
    0
  );

  $("subtotal").textContent = moeda(total);
  $("total").textContent = moeda(total);
  $("finalizar").disabled = carrinho.length === 0;
  $("limpar").disabled = carrinho.length === 0;
}

function alterarQuantidade(indice, delta) {
  const carrinho = obterCarrinho();

  if (!carrinho[indice]) return;

  carrinho[indice].quantidade =
    Number(carrinho[indice].quantidade) + delta;

  if (carrinho[indice].quantidade <= 0) {
    carrinho.splice(indice, 1);
  }

  if (carrinho[indice] && carrinho[indice].quantidade > 20) {
    carrinho[indice].quantidade = 20;
    mensagem("O limite é de 20 unidades por produto.", "warning");
  }

  salvarCarrinho(carrinho);
  atualizarSacola();
}

function removerItem(indice) {
  const carrinho = obterCarrinho();

  carrinho.splice(indice, 1);

  salvarCarrinho(carrinho);
  atualizarSacola();
}

async function carregarPerfil(user) {
  $("usuario").textContent =
    `Olá, ${user.user_metadata?.nome || "cliente"}!`;

  const { data, error } = await supabase
    .from("usuarios")
    .select("nome, telefone")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.warn(
      "Não foi possível carregar os dados do perfil:",
      error.message
    );
  }

  if (data) {
    if (data.nome) $("nomeCliente").value = data.nome;
    if (data.telefone) $("telefone").value = data.telefone;
  }
}

async function finalizarPedido() {
  limparMensagem();

  const botao = $("finalizar");
  const carrinho = obterCarrinho();

  if (!carrinho.length) {
    return mensagem("Sua sacola está vazia.", "warning");
  }

  const nome = $("nomeCliente").value.trim();
  const telefone = $("telefone").value.trim();
  const endereco = $("endereco").value.trim();
  const complemento = $("complemento").value.trim();
  const observacao = $("observacao").value.trim();

  if (!nome || !telefone || !endereco) {
    return mensagem(
      "Preencha nome, telefone e endereço para continuar.",
      "warning"
    );
  }

  botao.disabled = true;
  botao.textContent = "Registrando pedido...";

  try {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) {
      throw new Error("Sua sessão expirou. Entre novamente.");
    }

    // O identificador e o preço oficiais vêm do banco, não do localStorage.
    const { data: produtos, error: produtosError } = await supabase
      .from("produtos")
      .select("id, nome, disponivel")
      .eq("disponivel", true);

    if (produtosError) throw produtosError;

    const porNome = new Map(
      (produtos || []).map((p) => [normalizarNome(p.nome), p])
    );

    const itens = carrinho.map((item) => {
      const produto = porNome.get(normalizarNome(item.nome));

      if (!produto) {
        throw new Error(
          `O produto “${item.nome}” não está disponível no cadastro do banco de dados. Atualize o cardápio e tente novamente.`
        );
      }

      const quantidade = Number(item.quantidade);

      if (
        !Number.isInteger(quantidade) ||
        quantidade < 1 ||
        quantidade > 20
      ) {
        throw new Error(`Quantidade inválida para ${item.nome}.`);
      }

      return {
        produto_id: produto.id,
        quantidade
      };
    });

    const { data: pedidoId, error: pedidoError } =
      await supabase.rpc("finalizar_pedido", {
        p_nome: nome,
        p_telefone: telefone,
        p_endereco: endereco,
        p_complemento: complemento || null,
        p_observacao: observacao || null,
        p_itens: itens
      });

    if (pedidoError) throw pedidoError;

    salvarCarrinho([]);
    atualizarSacola();

    mensagem(
      `Pedido registrado com sucesso! Número do pedido: ${pedidoId}. Você pode acompanhar o andamento na seção “Meus pedidos”.`,
      "success"
    );

    await carregarPedidos(authData.user.id);

  } catch (error) {
    console.error("Erro ao registrar pedido:", error);

    mensagem(
      error.message || "Não foi possível registrar o pedido.",
      "danger"
    );

  } finally {
    botao.disabled = obterCarrinho().length === 0;
    botao.textContent = "Finalizar pedido";
  }
}

async function carregarPedidos(usuarioId) {
  const area = $("listaPedidos");

  area.replaceChildren();

  const { data: pedidos, error } = await supabase
    .from("pedidos")
    .select("id, criado_em, valor_total, status, nome_cliente")
    .eq("usuario_id", usuarioId)
    .order("criado_em", { ascending: false });

  if (error) {
    area.textContent =
      "Não foi possível carregar seus pedidos. Confira se as políticas e tabelas do banco foram atualizadas.";

    console.error(error);
    return;
  }

  if (!pedidos?.length) {
    area.textContent = "Você ainda não possui pedidos registrados.";
    return;
  }

  const ids = pedidos.map((p) => p.id);

  const { data: itens, error: itensError } = await supabase
    .from("itens_pedido")
    .select(
      "pedido_id, nome_produto, quantidade, preco_unitario, subtotal"
    )
    .in("pedido_id", ids);

  if (itensError) {
    console.error(
      "Erro ao carregar itens dos pedidos:",
      itensError
    );
  }

  const itensPorPedido = new Map();

  for (const item of itens || []) {
    if (!itensPorPedido.has(item.pedido_id)) {
      itensPorPedido.set(item.pedido_id, []);
    }

    itensPorPedido.get(item.pedido_id).push(item);
  }

  for (const pedido of pedidos) {
    const card = document.createElement("article");
    card.className = "card shadow-sm mb-3";

    const corpo = document.createElement("div");
    corpo.className = "card-body";

    const topo = document.createElement("div");
    topo.className =
      "d-flex flex-wrap justify-content-between gap-2";

    const titulo = document.createElement("h5");
    titulo.className = "fw-bold mb-1";
    titulo.textContent =
      `Pedido ${pedido.id.slice(0, 8).toUpperCase()}`;

    const status = document.createElement("span");

    status.className =
      `badge ${
        pedido.status === "Cancelado"
          ? "bg-danger"
          : pedido.status === "Entregue"
            ? "bg-success"
            : "bg-primary"
      }`;

    status.textContent = pedido.status;

    topo.append(titulo, status);

    const data = document.createElement("p");
    data.className = "text-muted small mb-2";
    data.textContent =
      new Date(pedido.criado_em).toLocaleString("pt-BR");

    const lista = document.createElement("ul");
    lista.className = "mb-2";

    for (const item of itensPorPedido.get(pedido.id) || []) {
      const li = document.createElement("li");

      li.textContent =
        `${item.quantidade} × ${item.nome_produto} — ${moeda(item.subtotal)}`;

      lista.append(li);
    }

    const total = document.createElement("p");
    total.className = "fw-bold mb-2";
    total.textContent = `Total: ${moeda(pedido.valor_total)}`;

    corpo.append(topo, data, lista, total);

    if (pedido.status === "Recebido") {
      const cancelar = document.createElement("button");

      cancelar.className = "btn btn-outline-danger btn-sm";
      cancelar.textContent = "Cancelar pedido";

      cancelar.addEventListener(
        "click",
        () => cancelarPedido(pedido.id, cancelar)
      );

      corpo.append(cancelar);
    }

    card.append(corpo);
    area.append(card);
  }
}

async function cancelarPedido(pedidoId, botao) {
  const confirmar = window.confirm(
    "Tem certeza de que deseja cancelar este pedido? Essa ação não poderá ser desfeita."
  );

  if (!confirmar) return;

  botao.disabled = true;
  botao.textContent = "Cancelando...";

  try {
    const { data, error } = await supabase.rpc(
      "cancelar_pedido_usuario",
      {
        p_pedido_id: pedidoId
      }
    );

    if (error) throw error;

    if (data !== true) {
      throw new Error(
        "O pedido não pôde ser cancelado. Talvez já esteja em preparação ou tenha sido atualizado."
      );
    }

    mensagem("Pedido cancelado com sucesso.", "success");

    const { data: authData } = await supabase.auth.getUser();

    if (authData.user) {
      await carregarPedidos(authData.user.id);
    }

  } catch (error) {
    console.error("Erro ao cancelar pedido:", error);

    mensagem(
      error.message || "Não foi possível cancelar o pedido.",
      "danger"
    );

    botao.disabled = false;
    botao.textContent = "Cancelar pedido";
  }
}

async function iniciar() {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    if (!data.user) {
      window.location.href = "login.html";
      return;
    }

    await carregarPerfil(data.user);
    await carregarPedidos(data.user.id);

  } catch (error) {
    console.error(error);

    mensagem(
      "Não foi possível verificar sua sessão. Entre novamente.",
      "danger"
    );

    window.location.href = "login.html";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarSacola();
  iniciar();

  $("finalizar").addEventListener("click", finalizarPedido);

  $("limpar").addEventListener("click", () => {
    salvarCarrinho([]);
    atualizarSacola();
    mensagem("Sacola limpa.", "info");
  });

  $("btnSair").addEventListener("click", async () => {
    const botao = $("btnSair");

    botao.disabled = true;

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      window.location.href = "login.html";

    } catch (error) {
      mensagem(
        error.message || "Não foi possível encerrar a sessão.",
        "danger"
      );

      botao.disabled = false;
    }
  });
});
