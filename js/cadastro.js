
import { supabase } from "./config.js";

function limparCPF(cpf) {
  return cpf.replace(/\D/g, "");
}

function validarCPF(cpf) {
  cpf = limparCPF(cpf);

  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
    return false;
  }

  let soma = 0;

  for (let i = 0; i < 9; i++) {
    soma += Number(cpf[i]) * (10 - i);
  }

  let digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;

  if (digito !== Number(cpf[9])) return false;

  soma = 0;

  for (let i = 0; i < 10; i++) {
    soma += Number(cpf[i]) * (11 - i);
  }

  digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;

  return digito === Number(cpf[10]);
}

function emailInterno(cpf) {
  return `${limparCPF(cpf)}@login.fit7.com.br`;
}

const formulario = document.getElementById("formCadastro");

if (formulario) {
  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const cpf = document.getElementById("cpf").value;
    const email = document.getElementById("email").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const senha = document.getElementById("senha").value;
    const confirmar = document.getElementById("confirmarSenha").value;

    const botao = formulario.querySelector(
      'button[type="submit"]'
    );

    const mensagem = document.getElementById("mensagem");

    try {
      if (!nome || !email || !telefone) {
        throw new Error("Preencha todos os campos.");
      }

      if (!validarCPF(cpf)) {
        throw new Error("CPF inválido.");
      }

      if (senha.length < 8) {
        throw new Error("A senha deve ter pelo menos 8 caracteres.");
      }

      if (senha !== confirmar) {
        throw new Error("As senhas não coincidem.");
      }

      botao.disabled = true;

      mensagem.textContent = "Realizando cadastro...";

      const { data, error } = await supabase.auth.signUp({
        email: emailInterno(cpf),
        password: senha,
        options: {
          data: {
            nome,
            cpf: limparCPF(cpf),
            email_contato: email,
            telefone
          }
        }
      });

      if (error) throw error;

      if (!data.session) {
        mensagem.textContent =
          "Cadastro realizado. Verifique a configuração de confirmação de acesso no Supabase.";
        return;
      }

      mensagem.textContent = "Cadastro realizado com sucesso!";

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);

    } catch (error) {
      mensagem.textContent =
        error.message || "Erro ao realizar cadastro.";

      console.error("Erro no cadastro:", error);

    } finally {
      botao.disabled = false;
    }
  });
}
