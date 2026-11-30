
import { supabase } from "./supabase.js";

// Remove caracteres especiais do CPF.
export function limparCPF(cpf) {
  return cpf.replace(/\D/g, "");
}

// Valida os digitos verificadores do CPF.
export function cpfValido(cpf) {
  cpf = limparCPF(cpf);

  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
    return false;
  }

  for (let t = 9; t < 11; t++) {
    let soma = 0;

    for (let i = 0; i < t; i++) {
      soma += Number(cpf[i]) * (t + 1 - i);
    }

    let digito = (soma * 10) % 11;
    if (digito === 10) digito = 0;

    if (digito !== Number(cpf[t])) return false;
  }

  return true;
}

// Identificador interno utilizado pelo Supabase Auth.
// O email verdadeiro fica no cadastro do perfil.
export function emailInterno(cpf) {
  return `${limparCPF(cpf)}@login.fit7.com.br`;
}

// Cadastro.
export async function cadastrarUsuario(dados) {
  const cpf = limparCPF(dados.cpf);

  if (!cpfValido(cpf)) {
    throw new Error("CPF inválido.");
  }

  if (dados.senha.length < 8) {
    throw new Error("A senha precisa ter pelo menos 8 caracteres.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: emailInterno(cpf),
    password: dados.senha,
    options: {
      data: {
        nome: dados.nome,
        cpf,
        email_contato: dados.email,
        telefone: dados.telefone
      }
    }
  });

  if (error) throw error;

  if (!data.session) {
    throw new Error(
      "Cadastro recebido, mas a sessão não foi criada. " +
      "Verifique se a confirmação de e-mail está desativada no Supabase."
    );
  }

  return data;
}

// Login com CPF e senha.
export async function entrarUsuario(cpf, senha) {
  cpf = limparCPF(cpf);

  if (!cpfValido(cpf)) {
    throw new Error("Informe um CPF válido.");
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

// Verifica se existe uma sessão.
export async function verificarLogin() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// Encerrar sessão.
export async function sair() {
  await supabase.auth.signOut();
  window.location.href = "login.html";
}
