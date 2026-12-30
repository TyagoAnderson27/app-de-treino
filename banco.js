'use strict';
// Dados salvos no aparelho (localStorage). Quando for para a nuvem, a troca é feita aqui.
const SITE = 'https://tyagoanderson27.github.io/portfolio/solucoes/';
const CHAVE = 'treino-tf-v1';

const novo = () => ({ perfil: { nome: '', sexo: '', idade: '', altura: '' }, cfg: null, trocas: {}, medidas: [], hist: [], sessao: null });
let S;
try { S = Object.assign(novo(), JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch { S = novo(); }
const salva = () => localStorage.setItem(CHAVE, JSON.stringify(S));
