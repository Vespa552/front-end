<script setup>
import { computed } from 'vue'
import logo from '@/assets/images/logo.svg'
import Avatar from '@/components/Avatar.vue'
import { sessao, sair } from '@/stores/sessao'
import { menus, perfisComAlertas } from '@/config/menus'

const perfil = computed(() => sessao.usuario?.perfil)
const itens = computed(() => menus[perfil.value] ?? [])
const mostraAlertas = computed(() => perfisComAlertas.includes(perfil.value))

const estaNaPagina = (rota) => window.location.pathname === rota
</script>

<template>
  <header>
    <div class="topo">
      <a href="/" class="marca">
        <img :src="logo" alt="" class="logo" />
        <span class="titulo">VespaContraAtaca</span>
      </a>

      <div v-if="sessao.usuario" class="acoes">
        <a v-if="mostraAlertas" href="/alertas" class="botao-icone" aria-label="Alertas">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#5a1500" d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5-6.7V3a2 2 0 0 0-4 0v1.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z" />
            <path fill="#ffc343" d="M12.5 7l-3 5h2.5l-.5 4 3-5h-2.5z" />
          </svg>
        </a>
        <a href="/perfil" class="botao-icone" aria-label="Meu perfil">
          <Avatar class="avatar" />
        </a>
      </div>
    </div>

    <nav class="menu" aria-label="Navegação principal">
      <ul>
        <li v-for="item in itens" :key="item.rota">
          <a :href="item.rota" :class="{ ativo: estaNaPagina(item.rota) }">{{ item.texto }}</a>
        </li>
        <li>
          <button v-if="sessao.usuario" type="button" class="sair" @click="sair">Sair</button>
          <a v-else href="/login" class="ativo">Entrar</a>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.topo {
  background: var(--ciano);
  padding: 16px 5vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.marca { display: flex; align-items: center; gap: 16px; text-decoration: none; }
.logo { height: 110px; width: auto; }
.titulo { font-size: 1.9rem; font-weight: 700; }

.acoes { display: flex; align-items: center; gap: 40px; }
.botao-icone { display: block; line-height: 0; }
.botao-icone svg { width: 48px; height: 48px; }
.botao-icone .avatar { width: 82px; height: 82px; }

.menu { background: var(--amarelo); }
.menu ul {
  list-style: none;
  margin: 0;
  padding: 0 5vw;
  display: flex;
  justify-content: space-between;
  overflow-x: auto; /* no celular, o menu rola para o lado */
}
.menu a, .menu button {
  display: block;
  padding: 20px 14px;
  font-weight: 700;
  font-size: 1rem;
  white-space: nowrap;
  text-decoration: none;
  color: var(--marrom);
  background: none;
  border: 0;
}
.menu a.ativo, .menu a:hover, .menu button:hover { text-decoration: underline; }

@media (max-width: 700px) {
  .logo { height: 56px; }
  .titulo { font-size: 1.15rem; }
  .acoes { gap: 16px; }
  .botao-icone svg { width: 36px; height: 36px; }
  .botao-icone .avatar { width: 44px; height: 44px; }
  .menu ul { justify-content: flex-start; padding: 0 8px; }
  .menu a, .menu button { padding: 16px 12px; }
}
</style>
v