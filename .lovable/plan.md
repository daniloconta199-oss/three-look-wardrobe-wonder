# Tela "Camarim" — vestir livremente

Ao tocar em "Jogar", o menu some com um corte elegante e abre o Camarim, no mesmo visual rosa choque, dourado e preto, em formato vertical de celular.

## O que aparece na tela

```text
+---------------------------+
| <- Menu        Glam Studio|   topo: voltar + logo pequeno
|                           |
|      [ modelo no centro ] |   modelo de corpo inteiro
|      sobre fundo camarim  |   (roupas encaixadas em camadas)
|                           |
| Cabelo Roupa Sapato Acess.|   abas de categoria
| [ ][ ][ ][ ][ ] ->        |   carrossel de peças
|  Aleatório  Limpar  SALVAR|   ações
+---------------------------+
```

1. **Modelo** no centro, de corpo inteiro, com animação leve de respirar.
2. **Categorias**: Cabelo, Vestidos/Blusas, Saias/Calças, Sapatos, Acessórios (bolsa, joias, óculos).
3. **Carrossel de peças**: toque numa peça para vestir na hora; toque de novo para tirar. Cada peça tem 4 a 6 opções no começo.
4. **Botões**: "Aleatório" (sorteia um look), "Limpar" e "Salvar Look".
5. **Salvar Look**: mostra a modelo num cartão com brilho dourado e guarda o look na "Galeria" (por enquanto salvo no próprio aparelho).
6. **Galeria**: lista de looks salvos, com opção de abrir ou apagar.
7. O som fashion dos botões também toca ao vestir peças (respeitando a chave "Som").

## Etapas
1. Tela do Camarim com modelo, abas e carrossel (peças geradas como imagens no mesmo estilo).
2. Vestir/tirar peças, Aleatório e Limpar.
3. Salvar Look + Galeria.
4. Depois (opcional): login com Google para guardar looks na nuvem.

## Detalhes técnicos
- Nova rota `src/routes/jogar.tsx`; "JOGAR" no menu navega para ela.
- Modelo base + peças como PNGs transparentes alinhados à mesma moldura, empilhados por camada (corpo < sapatos < calça < blusa/vestido < cabelo < acessórios); hospedados como assets de CDN.
- Catálogo de peças em `src/lib/wardrobe.ts`; estado do look num hook local; looks salvos em localStorage (lidos após hidratação).
- Testes para regras: vestido remove blusa/saia, tocar peça vestida a remove, salvar cria item na galeria.
