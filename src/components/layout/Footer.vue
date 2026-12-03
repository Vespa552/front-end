<script setup>
import logo from '@/assets/images/logo.svg'

const ano = new Date().getFullYear()
const voltarAoTopo = () => window.scrollTo({ top: 0, behavior: 'smooth' })
</script>

<template>
  <footer>
    <div class="faixa">
      <div class="marca">
        <img :src="logo" alt="" class="logo" />
        <span class="titulo">VespaContraAtaca</span>
      </div>
      <button type="button" class="topo" @click="voltarAoTopo">
        Voltar ao topo
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.2" />
          <path d="M12 18V7M7.5 11.5L12 7l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <hr />

    <div class="contato">
      <strong>Entre em contato:</strong>
      <a href="mailto:vespacorporation@gmail.com">vespacorporation@gmail.com</a>
    </div>

    <p class="direitos">{{ ano }} VespaContraAtaca © Todos os direitos reservados</p>
  </footer>
</template>

<style scoped>
footer {
  background: var(--marrom);
  color: #fff;
  padding: 40px 5vw 24px;
}
footer :focus-visible { outline-color: var(--amarelo); }

.faixa { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
.marca { display: flex; align-items: center; gap: 24px; }
.logo { height: 90px; width: auto; }
.titulo { font-size: 2.2rem; font-weight: 700; }

.topo {
  display: flex;
  align-items: center;
  gap: 12px;
  background: none;
  border: 0;
  color: #fff;
  font-size: 1.1rem;
}
.topo svg { width: 36px; height: 36px; }

hr { border: 0; border-top: 1px solid #fff; margin: 28px auto; max-width: 70%; }

.contato {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  max-width: 85%;
  margin: 0 auto;
  font-size: 1.2rem;
}
.contato a { color: #fff; }

.direitos { text-align: center; font-size: 0.85rem; margin: 40px 0 0; }

@media (max-width: 700px) {
  .logo { height: 56px; }
  .titulo { font-size: 1.3rem; }
  .contato { max-width: 100%; font-size: 1rem; }
}
</style>
