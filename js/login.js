
import { supabase } from "./config.js";

function limparCPF(cpf) {
  return cpf.replace(/\D/g, "");
}

function emailInterno(cpf) {
  return `${limparCPF(cpf)}@login.fit7.com.br`;
}

const formulario = document.getElementById("formLogin");

if (formulario) {
  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const cpf = document.getElementById("cpf").value;
    const senha = document.getElementById("senha").value;

    const botao = formulario.querySelector(
      'button[type="submit"]'
    );

    const mensagem = document.getElementById("mensagem");

    try {
      if (limparCPF(cpf).length !== 11) {
        throw new Error("Informe um CPF válido.");
      }

      botao.disabled = true;

      if (mensagem) {
        mensagem.textContent = "Realizando login...";
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: emailInterno(cpf),
        password: senha
      });

      if (error) throw error;

      if (mensagem) {
        mensagem.textContent = "Login realizado com sucesso!";
      }

      window.location.href = "index.html";

    } catch (error) {
      if (mensagem) {
        mensagem.textContent =
          error.message || "Não foi possível entrar.";
      }

      console.error("Erro no login:", error);

    } finally {
      botao.disabled = false;
    }
  });
}
