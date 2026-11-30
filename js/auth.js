import { supabase } from "./supabase.js";

// Remove caracteres especiais do CPF.
export function limparCPF(cpf) {
  return String(cpf).replace(/\D/g, "");
}

// Validação exclusivamente de formato.
// Não verifica existência, titularidade ou autenticidade do CPF.
export function cpfValido(cpf) {
  return /^\d{11}$/.test(limparCPF(cpf));
}

// Gera um identificador fictício para o Supabase Auth.
// O domínio .example é reservado para exemplos.
export function emailInterno(cpf) {
  return `${limparCPF(cpf)}@login.fit7.example`;
}

// Cadastro de usuário fictício.
export async function cadastrarUsuario(dados) {
  const cpf = limparCPF(dados.cpf);

  if (!dados.nome?.trim()) {
    throw new Error("Informe um nome fictício.");
  }

  if (!cpfValido(cpf)) {
    throw new Error("O CPF deve conter 11 números.");
  }

  if (!dados.email?.trim()) {
    throw new Error("Informe um e-mail fictício.");
  }

  if (!dados.telefone?.trim()) {
    throw new Error("Informe um telefone fictício.");
  }

  if (dados.senha.length < 8) {
    throw new Error("A senha precisa ter pelo menos 8 caracteres.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: emailInterno(cpf),
    password: dados.senha,
    options: {
      data: {
        nome: dados.nome.trim(),
        cpf,
        email_contato: dados.email.trim(),
        telefone: dados.telefone.trim()
      }
    }
  });

  if (error) throw error;

  if (!data.session) {
    throw new Error(
      "Cadastro realizado, mas nenhuma sessão foi criada. " +
      "Verifique se a confirmação de e-mail está desativada no Supabase."
    );
  }

  return data;
}

// Login com CPF fictício e senha.
export async function entrarUsuario(cpf, senha) {
  cpf = limparCPF(cpf);

  if (!cpfValido(cpf)) {
    throw new Error("Informe um CPF com 11 números.");
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailInterno(cpf),
    password: senha
  });

  if (error) {
    throw new Error("CPF ou senha incorretos.");
  }

  return data;
}

// Verifica se existe uma sessão no Supabase.
export async function verificarLogin() {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  return data.session;
}

// Obtém o usuário autenticado.
export async function obterUsuario() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  return data.user;
}

// Encerra a sessão.
export async function sair() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;

  window.location.href = "login.html";
}
