# Rumo à PMERJ – curso gratuito para Soldado

App de estudo gratuito para o concurso de Soldado da PMERJ. Funciona no celular e no PC, pode ser instalado como aplicativo e roda offline.

> App independente: não é material oficial da PMERJ nem da banca. O conteúdo segue o edital nº 001/2023 (FGV) e a legislação atualizada até 2026.

## O que tem

| Módulo | Conteúdo |
| --- | --- |
| **Curso** | 50 aulas escritas (10 por matéria), com teoria, pontos-chave, pegadinhas da banca, flashcards e questões |
| **Aula narrada** | Botão "Ouvir aula", que lê a aula em voz alta e destaca o trecho lido (funciona melhor no Chrome e no Edge) |
| **Videoaulas** | Em cada aula, um botão abre a busca de videoaulas gratuitas no YouTube sobre o tema exato |
| **Questões** | 126 questões no estilo FGV com comentário, com filtros por matéria, aula, inéditas ou erradas |
| **Simulados** | Completo (50 questões, 4h) e rápido (20 questões, 1h), corrigidos pelo critério do edital |
| **Revisar** | 150 flashcards com revisão espaçada e um caderno de erros automático |
| **Redação** | 8 temas, estrutura, cronômetro de 60 min, contador de linhas e autoavaliação |
| **Plano** | Cronograma de 12 semanas ligado às aulas, com a missão do dia na tela inicial |
| **TAF** | Índices por sexo, registro de treinos e plano de treino |
| **Backup** | Código de texto para copiar e restaurar o progresso em outro aparelho |

### Atualizações já incluídas
- Lei 14.751/2023 (Lei Orgânica Nacional das PMs), que revogou a maior parte do DL 667/69.
- Feminicídio como crime autônomo (art. 121-A do CP, Lei 14.994/2024).
- Decreto 12.341/2024 (uso da força).
- Decisão do STF de 2024 sobre porte de maconha para uso pessoal.
- Leis penais de 2025 e 2026 (15.272/25, 15.280/25, 15.358/26, 15.397/26, entre outras).

## Usar no PC sem publicar

- **Mais fácil:** dê dois cliques no **Rumo-PMERJ.html**. Ele tem tudo dentro de um arquivo só.
- Para usar o `index.html`, primeiro extraia o zip (botão direito → **Extrair tudo**). Aberto direto de dentro do zip, ele não encontra a pasta `data`.

## Publicar grátis no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `rumo-pmerj`).
2. Envie **todos** os arquivos e a pasta `data/` (botão **Add file → Upload files**, arrastando a pasta inteira).
3. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)` e salve.
4. Em 1 ou 2 minutos, o app estará em `https://SEU-USUARIO.github.io/rumo-pmerj/`.

## Instalar como app
- **Android (Chrome):** menu ⋮ → **Instalar app**.
- **iPhone (Safari):** Compartilhar → **Adicionar à Tela de Início**.
- **PC (Chrome ou Edge):** ícone de instalar na barra de endereço.

## Estrutura

```
index.html      layout e estilos
app.js          lógica do app (telas, questões, revisão, TTS)
data/*.js       conteúdo das aulas, por matéria
sw.js           modo offline
manifest.json   instalação como app
```

## Adicionar conteúdo

Cada arquivo em `data/` tem uma lista `aulas`. Cada aula segue o formato:

```js
{t:'Título', r:['parágrafo 1','parágrafo 2'], k:['ponto-chave'], p:'pegadinha',
 fc:[['pergunta','resposta']],
 q:[{q:'Enunciado', o:['A','B','C','D','E'], a:1, c:'Comentário'}]}
```

`a` é o índice da alternativa certa (0 = A). Acrescente aulas e questões sempre no final da lista, porque o progresso salvo usa a posição de cada item.
