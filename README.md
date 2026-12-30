# Treino TF · Ficha de Musculação

PWA de treino: divisão semanal conforme objetivo, nível e dias, cronômetro de descanso, GIF de cada exercício, IMC, peso ideal, % de gordura pela fita (método da Marinha americana), medidas, troca de ficha por ciclo e histórico de evolução.

Desenvolvido por Tiago Ferreira · Soluções em Tecnologia.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Estrutura da página e ordem dos scripts |
| `style.css` | Todo o visual (cores em `:root`, vermelho em `--lima`) |
| `exercicios.js` | Catálogo dos exercícios (nome do GIF original → `img/gifs/<id>.webp`) |
| `dados.js` | Objetivos, níveis, divisões semanais, variações de ficha, aquecimento, alongamento e medidas |
| `banco.js` | Estado salvo no aparelho (`localStorage`, chave `treino-tf-v1`) |
| `app.js` | Telas, menu, cronômetro de descanso e eventos |
| `voltar.js` | Botão voltar do celular: volta um passo e só sai com dois toques na tela inicial |
| `abertura.js` | Preloader com a logo |
| `sw.js` | Modo offline (subir o número do `CACHE` a cada mudança) |
| `manifest.webmanifest` | Instalação como app |
| `img/` | Todas as imagens: `icon.svg`, `logo-tf.webp` e `gifs/` (523 GIFs de musculação em WebP) |

A ordem dos scripts no `index.html` importa: `exercicios.js` → `dados.js` → `banco.js` → `app.js` → `voltar.js` → `abertura.js`.

## Rodar local

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Abrir http://127.0.0.1:8765. Abrindo direto pelo arquivo também funciona, mas sem o modo offline.

## Nuvem

Por enquanto tudo fica no aparelho, com backup e restauração pelo menu. Para levar para a nuvem, a troca é no `banco.js`, seguindo o padrão `firebase-config.js` + `banco-nuvem.js`.
