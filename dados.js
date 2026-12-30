'use strict';
// Ciência do treino: objetivos, níveis, divisões semanais, variações para trocar de ficha,
// aquecimento, alongamento e lista de medidas.
// c = multiarticular (composto), i = isolado, core = abdômen
const OBJETIVOS = {
  hipertrofia: { nome: 'Hipertrofia', desc: 'Ganhar massa', c: { r: '8–10', d: 90 }, i: { r: '10–12', d: 60 }, core: { r: '15–20', d: 45 } },
  forca:       { nome: 'Força', desc: 'Ficar mais forte', c: { r: '4–6', d: 180 }, i: { r: '8–10', d: 90 }, core: { r: '12–15', d: 60 } },
  definicao:   { nome: 'Definição', desc: 'Perder gordura', c: { r: '12–15', d: 60 }, i: { r: '15–20', d: 45 }, core: { r: '20', d: 30 } },
};
const NIVEIS = {
  iniciante:     { nome: 'Iniciante', desc: 'até 6 meses', c: 3, i: 3, core: 3 },
  intermediario: { nome: 'Intermediário', desc: '6 meses a 2 anos', c: 4, i: 3, core: 3 },
  avancado:      { nome: 'Avançado', desc: 'mais de 2 anos', c: 4, i: 4, core: 4 },
};
const DIAS_PADRAO = { 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] };
const NOME_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const DIVISOES = {
  3: { nome: 'ABC · Empurrar, Puxar e Pernas',
    porque: 'Com 3 dias, cada grupo muscular é treinado uma vez por semana com bastante volume, e há 48 a 72 horas de descanso entre os treinos. Músculos que trabalham juntos ficam no mesmo dia (peito com tríceps, costas com bíceps), então um treino não atrapalha o seguinte.',
    t: [
      { k: 'A', nome: 'Peito, ombros e tríceps', sup: 1, ex: [['Supino','c'],['Supino Inclinado com Halteres','c'],['Voador na Máquina','i'],['Desenvolvimento de Ombro no Banco com Halteres','c'],['Elevação lateral de braços com halteres','i'],['Tríceps pulley corda','i'],['Tríceps Francês com Halteres','i']] },
      { k: 'B', nome: 'Costas, bíceps e trapézio', sup: 1, ex: [['Puxada Alta','c'],['Remada Curvada com Barra','c'],['Remada Sentada com Cabo','c'],['Pulldown com corda','i'],['Voador invertido','i'],['Rosca Direta com Barra','i'],['Rosca martelo','i'],['Encolhimento com Halteres','i']] },
      { k: 'C', nome: 'Pernas completas e abdômen', sup: 0, ex: [['Agachamento','c'],['Leg Press','c'],['Cadeira extensora','i'],['Stiff com barra','c'],['Mesa flexora','i'],['Elevação Pélvica Com Barra','c'],['Elevação de Panturrilha em Máquina em pé','i'],['Contração abdominal','core']] },
    ] },
  4: { nome: 'Superior e Inferior · 2× na semana',
    porque: 'Cada músculo é treinado duas vezes por semana, o que traz mais resultado do que treinar uma vez só. Os dias de superior e inferior se alternam: enquanto um descansa, o outro trabalha. O primeiro treino de cada metade é mais pesado e o segundo tem mais volume.',
    t: [
      { k: 'A', nome: 'Superior · foco em força', sup: 1, ex: [['Supino','c'],['Remada Curvada com Barra','c'],['Desenvolvimento militar com barra','c'],['Puxada Alta','c'],['Rosca Direta com Barra','i'],['Tríceps testa com barra','i'],['Torções do Cotovelo para o Joelho','core']] },
      { k: 'B', nome: 'Inferior · foco em quadríceps', sup: 0, ex: [['Agachamento','c'],['Leg Press','c'],['Agachamento Búlgaro com Halteres','c'],['Cadeira extensora','i'],['Mesa flexora','i'],['Elevação de Panturrilha em Máquina em pé','i'],['Contração abdominal','core']] },
      { k: 'C', nome: 'Superior · foco em volume', sup: 1, ex: [['Supino Inclinado com Halteres','c'],['Remada Sentada com Cabo','c'],['Desenvolvimento de Ombro no Banco com Halteres','c'],['Puxada Alta com Triângulo','c'],['Cross over polia Alta','i'],['Elevação lateral de braços com halteres','i'],['Rosca alternada com halteres sentado','i'],['Tríceps pulley corda','i']] },
      { k: 'D', nome: 'Inferior · posterior e glúteos', sup: 0, ex: [['Levantamento Terra Romeno','c'],['Elevação Pélvica Com Barra','c'],['Agachamento na Máquina Hack','c'],['Cadeira flexora','i'],['Máquina de Abdução de Quadril','i'],['Elevação de Panturrilha Sentado com Alavanca','i'],['Escalador de Montanha','core']] },
    ] },
  5: { nome: 'ABCDE · um grupo por dia',
    porque: 'Cada dia tem um grupo principal com bastante volume, e ele tem uma semana inteira para se recuperar. Os músculos menores (tríceps, bíceps) entram logo depois do grupo grande que já os aqueceu. Funciona bem para quem já treina há algum tempo.',
    t: [
      { k: 'A', nome: 'Peito e tríceps', sup: 1, ex: [['Supino','c'],['Supino Inclinado com Halteres','c'],['Crucifixo com halteres','i'],['Cross over polia baixa','i'],['Tríceps pulley barra','i'],['Tríceps testa com barra','i'],['Tríceps Coice com Halteres','i']] },
      { k: 'B', nome: 'Costas e bíceps', sup: 1, ex: [['Barra Fixa Assistida','c'],['Remada Curvada com Barra','c'],['Serrote','c'],['Remada Sentada na Máquina','c'],['Pullover com Cabo','i'],['Rosca Scott com Barra W','i'],['Rosca bíceps inclinada com halteres sentado','i'],['Rosca martelo','i']] },
      { k: 'C', nome: 'Quadríceps e panturrilhas', sup: 0, ex: [['Agachamento','c'],['Agachamento na Máquina Hack','c'],['Leg Press','c'],['Afundo com Halteres','c'],['Cadeira extensora','i'],['Elevação de Panturrilha em Máquina em pé','i'],['Elevação de Panturrilha Sentado com Alavanca','i']] },
      { k: 'D', nome: 'Ombros, trapézio e abdômen', sup: 1, ex: [['Desenvolvimento militar com barra','c'],['Desenvolvimento Arnold','c'],['Elevação lateral de braços com halteres','i'],['Elevação lateral unilateral com cabo','i'],['Voador invertido','i'],['Encolhimento de Barra','i'],['Face Pull','i'],['Contração abdominal','core'],['Elevação com Giro do Cotovelo Oposto para o Joelho','core']] },
      { k: 'E', nome: 'Posterior, glúteos e lombar', sup: 0, ex: [['Stiff com barra','c'],['Elevação Pélvica Com Barra','c'],['Mesa flexora','i'],['Cadeira flexora','i'],['Glúteo Coice Na Máquina','i'],['Máquina de Abdução de Quadril','i'],['Hiperextensão','i']] },
    ] },
  6: { nome: 'Empurrar, Puxar e Pernas · 2×',
    porque: 'Empurrar, Puxar e Pernas duas vezes por semana, com domingo livre. Cada músculo recebe dois estímulos: a primeira rodada é mais pesada, a segunda tem mais volume. É a divisão de quem treina quase todo dia; só use se o sono e a alimentação estiverem em dia.',
    t: [
      { k: 'A', nome: 'Empurrar · peito, ombro e tríceps', sup: 1, ex: [['Supino','c'],['Desenvolvimento militar com barra','c'],['Supino Inclinado com Halteres','c'],['Elevação lateral de braços com halteres','i'],['Paralelas','c'],['Tríceps pulley corda','i']] },
      { k: 'B', nome: 'Puxar · costas e bíceps', sup: 1, ex: [['Levantamento Terra','c'],['Barra fixa','c'],['Remada Curvada com Barra','c'],['Face Pull','i'],['Rosca Direta com Barra','i'],['Rosca martelo','i']] },
      { k: 'C', nome: 'Pernas · quadríceps', sup: 0, ex: [['Agachamento','c'],['Leg Press','c'],['Cadeira extensora','i'],['Mesa flexora','i'],['Elevação de Panturrilha em Máquina em pé','i'],['Contração abdominal','core']] },
      { k: 'D', nome: 'Empurrar · volume', sup: 1, ex: [['Supino com Halteres','c'],['Supino inclinado com barra','c'],['Desenvolvimento de ombro na máquina','c'],['Voador na Máquina','i'],['Máquina de elevação lateral','i'],['Tríceps francês na polia com corda','i']] },
      { k: 'E', nome: 'Puxar · volume', sup: 1, ex: [['Puxada Alta','c'],['Remada Sentada com Cabo','c'],['Remada Curvada em T','c'],['Pulldown com corda','i'],['Voador invertido','i'],['Encolhimento com Halteres','i'],['Rosca concentrada','i'],['Rosca no Cabo','i']] },
      { k: 'F', nome: 'Pernas · posterior e glúteos', sup: 0, ex: [['Levantamento Terra Romeno','c'],['Agachamento Búlgaro com Halteres','c'],['Elevação Pélvica Com Barra','c'],['Cadeira flexora','i'],['Máquina de Adução de Quadril','i'],['Elevação de Panturrilha Sentado com Alavanca','i'],['Escalador de Montanha','core']] },
    ] },
};
// Ficha 2, 3...: os básicos ficam; os outros giram entre variações do mesmo músculo e mesmo tipo.
const BASICOS = ['Supino', 'Agachamento', 'Levantamento Terra', 'Remada Curvada com Barra'];
const VAR = {
  'Supino Inclinado com Halteres': ['Supino inclinado com barra', 'Supino na máquina'], 'Supino inclinado com barra': ['Supino Inclinado com Halteres', 'Supino com Halteres'],
  'Supino com Halteres': ['Supino na máquina', 'Supino Declinado com Halteres'], 'Voador na Máquina': ['Crucifixo com halteres', 'Cross over polia Alta'],
  'Crucifixo com halteres': ['Voador na Máquina', 'Crucifixo com Halteres Inclinado'], 'Cross over polia Alta': ['Cross over polia baixa', 'Voador na Máquina'],
  'Cross over polia baixa': ['Crucifixo com Halteres Inclinado', 'Cross over polia Alta'], 'Paralelas': ['Supino Declinado com Halteres', 'Mergulho de tríceps'],
  'Desenvolvimento de Ombro no Banco com Halteres': ['Desenvolvimento de ombro na máquina', 'Desenvolvimento Arnold'], 'Desenvolvimento militar com barra': ['Desenvolvimento de Ombro no Banco com Halteres', 'Desenvolvimento Arnold'],
  'Desenvolvimento de ombro na máquina': ['Desenvolvimento Arnold', 'Desenvolvimento de Ombro no Banco com Halteres'], 'Desenvolvimento Arnold': ['Desenvolvimento de ombro na máquina', 'Desenvolvimento militar com barra'],
  'Elevação lateral de braços com halteres': ['Elevação lateral unilateral com cabo', 'Máquina de elevação lateral'], 'Elevação lateral unilateral com cabo': ['Máquina de elevação lateral', 'Elevação lateral de braços com halteres'],
  'Máquina de elevação lateral': ['Elevação lateral unilateral com cabo', 'Elevação lateral de braços com halteres'], 'Voador invertido': ['Face Pull'], 'Face Pull': ['Voador invertido', 'Remada Alta com Cabo'],
  'Encolhimento com Halteres': ['Encolhimento de Barra'], 'Encolhimento de Barra': ['Encolhimento com Halteres'],
  'Tríceps pulley corda': ['Tríceps pulley barra', 'Tríceps francês na polia com corda'], 'Tríceps pulley barra': ['Tríceps pulley corda', 'Mergulho de tríceps'],
  'Tríceps Francês com Halteres': ['Tríceps francês na polia com corda', 'Tríceps testa com barra'], 'Tríceps testa com barra': ['Tríceps Francês com Halteres', 'Supino Fechado'],
  'Tríceps Coice com Halteres': ['Mergulho de tríceps', 'Tríceps pulley barra'], 'Tríceps francês na polia com corda': ['Tríceps Francês com Halteres', 'Tríceps testa com barra'],
  'Puxada Alta': ['Puxada Alta com Triângulo', 'Barra Fixa Assistida'], 'Puxada Alta com Triângulo': ['Puxada Alta', 'Barra Fixa Assistida'],
  'Barra Fixa Assistida': ['Puxada Alta', 'Barra fixa'], 'Barra fixa': ['Barra Fixa Assistida', 'Puxada Alta'],
  'Remada Sentada com Cabo': ['Remada Sentada na Máquina', 'Serrote'], 'Remada Sentada na Máquina': ['Remada Sentada com Cabo', 'Remada Curvada em T'],
  'Serrote': ['Remada Curvada em T', 'Remada Sentada com Cabo'], 'Remada Curvada em T': ['Serrote', 'Remada Sentada na Máquina'],
  'Pulldown com corda': ['Pullover com Cabo'], 'Pullover com Cabo': ['Pulldown com corda'],
  'Rosca Direta com Barra': ['Rosca direta com barra w', 'Rosca Scott com Barra W'], 'Rosca martelo': ['Rosca alternada com halteres sentado', 'Rosca no Cabo'],
  'Rosca alternada com halteres sentado': ['Rosca bíceps inclinada com halteres sentado', 'Rosca martelo'], 'Rosca Scott com Barra W': ['Rosca concentrada', 'Rosca direta com barra w'],
  'Rosca bíceps inclinada com halteres sentado': ['Rosca alternada com halteres sentado', 'Rosca no Cabo'], 'Rosca concentrada': ['Rosca Scott com Barra W', 'Rosca no Cabo'], 'Rosca no Cabo': ['Rosca concentrada', 'Rosca martelo'],
  'Leg Press': ['Agachamento na Máquina Hack', 'Agachamento no Smith'], 'Agachamento na Máquina Hack': ['Leg Press', 'Agachamento no Smith'],
  'Agachamento Búlgaro com Halteres': ['Afundo com Halteres', 'Agachamento Goblet com Haltere'], 'Afundo com Halteres': ['Agachamento Búlgaro com Halteres', 'Agachamento Sumô com Halteres'],
  'Stiff com barra': ['Stiff com Halter', 'Levantamento Terra Romeno'], 'Levantamento Terra Romeno': ['Stiff com barra', 'Bom dia'],
  'Mesa flexora': ['Cadeira flexora'], 'Cadeira flexora': ['Mesa flexora'], 'Elevação Pélvica Com Barra': ['Elevação Pélvica Na Máquina'],
  'Glúteo Coice Na Máquina': ['Extensão de Quadril com Cabo'], 'Máquina de Abdução de Quadril': ['Abdução de quadril com cabo'],
  'Elevação de Panturrilha em Máquina em pé': ['Elevação de Panturrilha no Leg Press', 'Panturrilhas em Pé'], 'Elevação de Panturrilha Sentado com Alavanca': ['Elevação de Panturrilha no Leg Press'],
  'Hiperextensão': ['Superman'], 'Contração abdominal': ['Torções do Cotovelo para o Joelho', 'V-Up com Bola de Estabilidade'],
  'Torções do Cotovelo para o Joelho': ['Elevação com Giro do Cotovelo Oposto para o Joelho', 'Contração abdominal'], 'Escalador de Montanha': ['V-Up com Bola de Estabilidade', 'Torções do Cotovelo para o Joelho'],
  'Elevação com Giro do Cotovelo Oposto para o Joelho': ['Escalador de Montanha'],
};
function variacao(t, i, f) {
  const n = t.ex[i][0];
  if (f < 2 || BASICOS.includes(n) || !VAR[n]) return n;
  const usados = new Set(t.ex.map(x => x[0]).filter((_, j) => j !== i));
  for (let j = 0; j < i; j++) usados.add(variacao(t, j, f));
  const alts = VAR[n];
  for (let k = 0; k < alts.length; k++) { const c = alts[(f - 2 + k) % alts.length]; if (!usados.has(c)) return c; }
  return n;
}
const AQUEC = { 1: [['Bike', 300], ['Círculos com os braços', 45], ['Rotação da coluna torácica de joelhos', 45]],
                0: [['Esteira Ergométrica', 300], ['Joelho Alternado no Peito', 45]] };
const ALONG = { 1: ['Alongamento do peitoral e do ombro na porta', 'Alongamento de ombro com o braço cruzado', 'Alongamento de tríceps em pé', 'Alongamento da parte superior das costas'],
                0: ['Alongamento Em Pé dos Quadríceps', 'Alongamento dos isquiotibiais em pé', 'Alongamento dos flexores de quadril ajoelhado', 'Alongamento de panturrilha na parede'] };
const MEDIDAS = [['pescoco','Pescoço'],['ombros','Ombros'],['peito','Peitoral'],['cintura','Cintura'],['abdomen','Abdômen'],['quadril','Quadril'],['bracoD','Braço direito'],['bracoE','Braço esquerdo'],['antebraco','Antebraço'],['coxaD','Coxa direita'],['coxaE','Coxa esquerda'],['panturrilha','Panturrilha']];
