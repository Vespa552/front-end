import { reactive } from 'vue'

// PROVISÓRIO: enquanto não existe a tela de login, o usuário é fixo.
// Troque o perfil para testar: 'AGENTE' | 'SUPERVISOR' | 'ADMIN'
// Depois, o login vai preencher este objeto com o que a API devolver.
export const sessao = reactive({
  usuario: { nome: 'Usuário de teste', perfil: 'SUPERVISOR' },
})

export function sair() {
  sessao.usuario = null
}
