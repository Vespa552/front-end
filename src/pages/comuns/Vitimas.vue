<script setup>
import { ref, computed, onMounted } from 'vue'
import Avatar from '@/components/Avatar.vue'
import { sessao } from '@/stores/sessao'

// Só o supervisor edita e troca de lista; o agente apenas vê as vítimas.
const ehSupervisor = computed(() => sessao.usuario?.perfil === 'SUPERVISOR')

// ---------- funções de apoio ----------
const soData = (iso) => iso.slice(0, 10).split('-').reverse().join('/') // 2026-11-01 -> 01/11/2026

function mascararCpf(cpf) {
  const d = (cpf || '').replace(/\D/g, '')
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '—'
}

function haQuanto(iso) {
  const dias = Math.floor((Date.now() - new Date(iso)) / 86400000)
  if (dias < 1) return 'hoje'
  if (dias < 30) return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
  const meses = Math.floor(dias / 30)
  return `há ${meses} ${meses === 1 ? 'mês' : 'meses'}`
}

const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

async function buscar(url) {
  const resp = await fetch(url)
  if (!resp.ok) throw new Error(`Erro ${resp.status} em ${url}`)
  return resp.json()
}

// ---------- abas: cada uma sabe buscar seus dados e transformá-los em "cartões" ----------
// Cartão: { id, titulo, subtitulo, cpf, ativo, status, detalhe1, detalhe2 }
async function carregarVitimas() {
  const vitimas = await buscar('/api/vitimas')

  // Última visita = ronda mais recente de cada vítima (uma única chamada à API)
  const ultima = {}
  try {
    for (const r of await buscar('/api/rondas')) {
      const id = r.vitima?.id
      if (id && (!ultima[id] || r.dataHora > ultima[id])) ultima[id] = r.dataHora
    }
  } catch {
    // sem rondas: a lista aparece mesmo assim, sem a última visita
  }

  return vitimas.map((v) => ({
    id: v.id,
    titulo: v.nome,
    subtitulo: mascararCpf(v.cpf),
    cpf: v.cpf || '',
    ativo: v.ativo !== false, // o campo "ativo" ainda não existe no back-end
    status: v.ativo === false ? 'Inativo' : 'Ativo',
    detalhe1: ultima[v.id] ? `Última visita: ${soData(ultima[v.id])}` : 'Nenhuma visita registrada',
    detalhe2: ultima[v.id] ? haQuanto(ultima[v.id]) : '',
  }))
}

async function carregarAgressores() {
  const agressores = await buscar('/api/agressores')
  return agressores.map((a) => ({
    id: a.id,
    titulo: a.nome,
    subtitulo: mascararCpf(a.cpf),
    cpf: a.cpf || '',
    ativo: a.ativo !== false,
    status: a.ativo === false ? 'Inativo' : 'Ativo',
    detalhe1: '',
    detalhe2: '',
  }))
}

const statusMedida = { ATIVA: 'Ativa', VENCIDA: 'Vencida', DESCUMPRIDA: 'Descumprida' }

async function carregarMedidas() {
  const medidas = await buscar('/api/medidas-protetivas')
  return medidas.map((m) => ({
    id: m.id,
    titulo: m.tipo,
    subtitulo: `Vítima: ${m.vitima?.nome ?? '—'}`,
    cpf: '',
    ativo: m.status === 'ATIVA',
    status: statusMedida[m.status] ?? m.status,
    detalhe1: `Início: ${soData(m.dataInicio)}`,
    detalhe2: m.dataFim ? `Fim: ${soData(m.dataFim)}` : 'Sem prazo definido',
  }))
}

const abas = [
  { chave: 'vitimas', titulo: 'Vítimas', carregar: carregarVitimas },
  { chave: 'agressores', titulo: 'Agressores', carregar: carregarAgressores },
  { chave: 'medidas', titulo: 'Medidas protetivas', carregar: carregarMedidas },
]

// ---------- estado da tela ----------
const abaAtual = ref(abas[0])
const itens = ref([])
const busca = ref('')
const carregando = ref(false)
const erro = ref('')

async function carregar() {
  const aba = abaAtual.value
  carregando.value = true
  erro.value = ''
  itens.value = []
  try {
    const resultado = await aba.carregar()
    if (aba === abaAtual.value) itens.value = resultado // ignora resposta de aba antiga
  } catch {
    erro.value = 'Não foi possível carregar a lista. Confira se o servidor está no ar.'
  } finally {
    carregando.value = false
  }
}

function trocarAba(aba) {
  abaAtual.value = aba
  busca.value = ''
  carregar()
}

const filtrados = computed(() => {
  const termo = normalizar(busca.value.trim())
  if (!termo) return itens.value
  const digitos = termo.replace(/\D/g, '')
  return itens.value.filter(
    (i) =>
      normalizar(`${i.titulo} ${i.subtitulo}`).includes(termo) ||
      (digitos && i.cpf.includes(digitos)),
  )
})

// TODO: levar para a ficha e para a edição quando essas páginas existirem
const ver = (item) => console.log('ver', abaAtual.value.chave, item.id)
const editar = (item) => console.log('editar', abaAtual.value.chave, item.id)

onMounted(carregar)
</script>

<template>
  <section class="pagina">
    <form class="busca" role="search" @submit.prevent>
      <input
        v-model="busca"
        type="search"
        placeholder="Buscar por nome ou CPF"
        aria-label="Buscar por nome ou CPF"
      />
      <button type="submit" aria-label="Buscar">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M15 15l6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </button>
    </form>

    <div v-if="ehSupervisor" class="abas" role="tablist">
      <button
        v-for="aba in abas"
        :key="aba.chave"
        type="button"
        role="tab"
        :aria-selected="aba === abaAtual"
        :class="{ ativa: aba === abaAtual }"
        @click="trocarAba(aba)"
      >
        {{ aba.titulo }}
      </button>
    </div>

    <div class="lista">
      <p v-if="carregando" class="aviso">Carregando…</p>
      <p v-else-if="erro" class="aviso">{{ erro }}</p>
      <p v-else-if="!filtrados.length" class="aviso">Nenhum registro encontrado.</p>

      <template v-else>
        <article v-for="item in filtrados" :key="item.id" class="cartao">
          <Avatar class="avatar" />

          <div class="dados">
            <h3>{{ item.titulo }}</h3>
            <p class="subtitulo">{{ item.subtitulo }}</p>
            <p class="status">
              Status:
              <span class="selo" :class="{ inativo: !item.ativo }">{{ item.status }}</span>
            </p>
          </div>

          <div class="detalhes">
            <p>{{ item.detalhe1 }}</p>
            <p>{{ item.detalhe2 }}</p>
          </div>

          <div class="acoes">
            <button v-if="ehSupervisor" type="button" aria-label="Editar" @click="editar(item)">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
              </svg>
            </button>
            <button type="button" aria-label="Ver ficha" @click="ver(item)">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
              </svg>
            </button>
          </div>
        </article>
      </template>
    </div>
  </section>
</template>

<style scoped>
.pagina { max-width: 1240px; margin: 0 auto; padding: 48px 5vw 80px; }

/* busca */
.busca {
  display: flex;
  max-width: 870px;
  margin: 0 auto 40px;
  border: 2px solid var(--marrom);
  border-radius: 10px;
}
.busca input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  padding: 18px 20px;
  font: inherit;
  font-size: 1.1rem;
  color: var(--marrom);
}
.busca input:focus-visible { outline: none; }
.busca:focus-within { outline: 3px solid var(--marrom); outline-offset: 2px; }
.busca button { background: none; border: 0; padding: 0 18px; color: var(--marrom); }
.busca svg { width: 32px; height: 32px; }

/* abas (só supervisor) */
.abas { display: flex; flex-wrap: wrap; gap: 32px; margin-bottom: 36px; }
.abas button {
  min-width: 180px;
  padding: 12px 24px;
  border: 2px solid var(--marrom);
  border-radius: 10px;
  background: none;
  color: var(--marrom);
  font-size: 1.25rem;
}
.abas button.ativa { background: var(--marrom); color: var(--amarelo); }

/* lista rolável */
.lista {
  height: 65vh;
  min-height: 360px;
  overflow-y: auto;
  border: 2px solid var(--marrom);
  scrollbar-color: var(--amarelo-claro) transparent;
}
.aviso { padding: 32px; margin: 0; font-size: 1.1rem; }

.cartao {
  display: grid;
  grid-template-columns: auto 1fr 1fr auto;
  align-items: center;
  gap: 24px;
  padding: 24px;
  border-bottom: 2px solid #ddd;
}
.avatar { width: 82px; height: 82px; }

.dados h3 { margin: 0 0 12px; font-size: 1.35rem; font-weight: 400; }
.dados p, .detalhes p { margin: 0; font-size: 1.3rem; }
.subtitulo { margin-bottom: 10px !important; }
.detalhes p + p { margin-top: 14px; }

.selo {
  display: inline-block;
  margin-left: 16px;
  padding: 10px 34px;
  border-radius: 10px;
  background: var(--amarelo);
  font-weight: 700;
}
.selo.inativo { background: var(--marrom); color: var(--amarelo); }

.acoes { display: flex; flex-direction: column; gap: 14px; }
.acoes button {
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--marrom);
}
.acoes svg { width: 100%; height: 100%; }

@media (max-width: 700px) {
  .pagina { padding: 24px 16px 48px; }
  .abas { gap: 12px; }
  .abas button { min-width: 0; flex: 1; font-size: 1rem; padding: 12px 8px; }
  .cartao { grid-template-columns: auto 1fr auto; gap: 12px 16px; padding: 16px; }
  .avatar { width: 56px; height: 56px; }
  .dados h3 { font-size: 1.1rem; }
  .dados p, .detalhes p { font-size: 1rem; }
  .selo { padding: 6px 20px; margin-left: 8px; }
  .detalhes { grid-column: 1 / -1; grid-row: 2; }
  .acoes { grid-column: 3; grid-row: 1; }
}
</style>
