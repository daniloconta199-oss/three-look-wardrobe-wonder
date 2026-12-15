# Animação fashion do JOGAR ao Vestiário

Substituir a passagem atual por uma sequência visivelmente animada: o botão reage ao toque, solta brilhos, cortinas de cetim se fecham e depois se abrem revelando o Vestiário. Não haverá foto, GIF, vídeo ou painel editorial parado no centro.

## Estado atual confirmado

- O botão JOGAR já possui um pequeno afundamento e um reflexo ao iniciar a entrada.
- A passagem atual mostra fitas, partículas, lâmpadas e um painel central com cabide e textos.
- O Vestiário aparece após 1,8 segundo e os controles são liberados após 2,25 segundos.
- A troca de tela atualmente desmonta a passagem do menu e usa uma cobertura separada de chegada no Vestiário.

## Sequência aprovada

```text
0 ms        Toque em JOGAR
            botão afunda + pulso dourado + partículas rosa/lilás

160–750 ms  Cortinas de cetim entram dos dois lados e se encontram
            feixes suaves de passarela atravessam o tecido

750 ms      Vestiário é montado atrás das cortinas, já com o look salvo

750–1250 ms Cortinas abrem para os lados e revelam a personagem
            últimos brilhos sobem e desaparecem

1250 ms     Controles do Vestiário liberados
```

## Alterações visuais

1. **Reação imediata no JOGAR**
   - Criar uma camada de partículas ao redor do botão, ativada somente durante a entrada.
   - Animar cada partícula com direção, distância, escala e atraso próprios.
   - Acrescentar um anel de luz que se expande e some, mantendo o afundamento físico existente.
   - Preservar o som atual, a chave Som e o bloqueio contra toques repetidos.

2. **Cortinas de passarela**
   - Remover o painel editorial, o cabide, as frases e as fitas diagonais da passagem.
   - Criar duas cortinas independentes, esquerda e direita, com gradientes rosa/lilás, dobras de cetim e acabamento dourado discreto.
   - Fechar as cortinas com movimento lateral real e abri-las na direção oposta para revelar o jogo.
   - Adicionar feixes de luz suaves e poucos brilhos animados, sem clarão amarelo ou tela dourada.
   - Recortar todos os efeitos dentro da área vertical do jogo, sem alterar seu tamanho ou criar rolagem.

3. **Chegada contínua ao Vestiário**
   - Usar o mesmo desenho de cortina antes e depois da troca de tela para não haver corte ou flash entre elas.
   - Montar o Vestiário enquanto as cortinas estão fechadas e iniciar sua revelação no mesmo ponto visual.
   - Fazer a cena do Vestiário surgir com uma leve aproximação e aumento de opacidade, sem mudar o tamanho final da personagem, os cards ou as bordas aprovadas.
   - Manter o bloqueio síncrono durante toda a sequência e liberar Voltar, Som e os looks somente após a abertura.

4. **Movimento reduzido e desempenho**
   - Animar principalmente `transform` e `opacity`, evitando efeitos pesados de desfoque em toda a tela.
   - Em `prefers-reduced-motion`, remover partículas, feixes e deslocamentos; usar apenas uma transição curta de opacidade.
   - Não gerar nem baixar mídia nova: toda a animação será feita com CSS e elementos decorativos já existentes no projeto.

## Verificação

- Atualizar os testes temporizados existentes para os novos marcos de chegada e liberação.
- Confirmar que toques repetidos em JOGAR não criam duas entradas e que voltar ao menu continua funcionando.
- Executar os testes do projeto e conferir o resultado da verificação automática.
- Testar no navegador em 387 × 590 com toque e em 1280 × 1800:
  - o botão afunda, pulsa e emite partículas;
  - as posições das cortinas realmente mudam entre o fechamento e a abertura;
  - o painel editorial antigo não aparece;
  - o Vestiário chega sem flash amarelo, cortes, rolagem ou mudança de layout;
  - o look salvo continua selecionado e os controles só respondem após a chegada;
  - a opção de movimento reduzido apresenta uma transição simples e funcional.
- Atualizar as regras técnicas e o acompanhamento do trabalho para refletir a nova sequência.

## Detalhes técnicos

- `src/components/MenuPrincipal.tsx`: substituir a marcação editorial pelas partículas do botão e pelas cortinas de fechamento; alinhar os temporizadores à sequência de 1,25 segundo.
- `src/components/Vestiario.tsx`: transformar a cobertura de chegada nas mesmas cortinas em movimento de abertura, preservando todas as funções atuais.
- `src/styles.css`: substituir os estilos e keyframes da passagem editorial pelas animações de botão, partículas, cetim, luzes e revelação.
- `src/test/vestiario.test.tsx` e `src/test/menu-sound.test.tsx`: ajustar somente os tempos e as verificações de comportamento afetados.
- Não haverá alterações em rotas, banco de dados, armazenamento dos looks, cores aprovadas ou funcionamento do botão COMEÇAR.
