// Itens da barra de navegação rápida (faixa amarela) por perfil.
// Para mudar o menu de um perfil, basta editar a lista dele.
export const menus = {
  AGENTE: [
    { texto: 'Vítimas', rota: '/vitimas' },
    { texto: 'Planejar Rota', rota: '/rota' },
    { texto: 'Rondas', rota: '/rondas' },
    { texto: 'Registrar Ronda', rota: '/rondas/nova' },
    { texto: 'Ficha resumida', rota: '/ficha-resumida' },
  ],
  SUPERVISOR: [
    { texto: 'Painel', rota: '/painel' },
    { texto: 'Cadastros', rota: '/vitimas' },
    { texto: 'Rondas', rota: '/rondas' },
    { texto: 'Relatórios', rota: '/relatorios' },
  ],
  ADMIN: [
    { texto: 'Painel', rota: '/painel' },
    { texto: 'Usuários e Agentes', rota: '/usuarios' },
    { texto: 'Parâmetros', rota: '/parametros' },
    { texto: 'Logs', rota: '/logs' },
  ],
}

// Perfis que veem o sininho de alertas (o administrador não vê dados operacionais).
export const perfisComAlertas = ['AGENTE', 'SUPERVISOR']
