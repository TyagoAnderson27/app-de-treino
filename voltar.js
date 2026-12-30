/* ===== Botão "voltar" do celular =====
   O app mantém uma entrada extra no histórico do navegador. Quando o usuário aperta "voltar",
   em vez de sair, o app volta um passo: fecha a folha ou o menu, sai do detalhe do treino,
   pausa a sessão ou volta para a aba Treino.
   Na tela inicial, o primeiro toque só avisa; o segundo, em até 2 s, fecha o app. */
(() => {
  const ESPERA_SAIR = 2000;
  let avisouEm = 0;

  const prende = () => history.pushState({ treinoTF: 'guarda' }, '');

  // Executa um passo de "voltar". Retorna false quando já está na tela inicial.
  function voltaUmPasso() {
    if ($('#folha').classList.contains('on')) { fechaFolha(); return true; }
    if ($('#gaveta').classList.contains('on')) { fechaMenu(); return true; }
    if (!S.cfg) return false;                                   // tela de boas-vindas
    if (tela === 'treino' && S.sessao && !S.sessao.pausa) {      // sessão em andamento: pausa e mostra a semana
      S.sessao.pausa = true; salva(); sub = null; renderSemSessao(); scrollTo(0, 0); return true;
    }
    if (tela === 'treino' && sub) { sub = null; render(); return true; }
    if (tela !== 'treino') { tela = 'treino'; sub = null; diaSel = null; render(); return true; }
    if (diaSel != null) { diaSel = null; render(); return true; }
    return false;
  }

  addEventListener('popstate', () => {
    if (voltaUmPasso()) { avisouEm = 0; prende(); return; }
    if (Date.now() - avisouEm < ESPERA_SAIR) { history.back(); return; }  // segundo toque: sai
    avisouEm = Date.now(); toast('Toque de novo para sair'); prende();
  });

  history.replaceState({ treinoTF: 'base' }, '');
  prende();
})();
