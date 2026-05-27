# ENEM Planner

Aplicativo web de estudos para o ENEM com visual moderno roxinho, estilo dashboard mobile e foco em produtividade real.

Projeto ideal para uso diario, portfolio e publicacao no GitHub Pages.

## Descricao

O ENEM Planner organiza seu cronograma semanal (Dom, Seg, Qua e Qui), registra status de cada conteudo e acompanha sua evolucao com dashboard inteligente.

Tudo foi feito com tecnologias nativas:
- HTML
- CSS
- JavaScript puro

Sem frameworks, sem dependencias externas de build.

## Funcionalidades

- Cronograma semanal personalizado do ENEM
- Sistema de status por conteudo:
  - Estudado
  - Perdido
  - Nao estudado
- Salvamento automatico no localStorage
- Barra de progresso semanal animada
- Dashboard com:
  - porcentagem concluida
  - sequencia de estudos
  - melhor materia
  - materia para revisar
  - meta semanal
  - curso desejado: Radio e TV
- Contador de dias para o ENEM
- Pomodoro funcional (25 min, iniciar e resetar)
- Area de redacao com tema + texto e autosave
- Sistema de badges:
  - 7 dias estudando
  - 10 conteudos concluidos
  - primeira redacao
- Area de estudos com revisao automatica e materias mais perdidas
- Secoes de recursos:
  - videoaulas
  - sites de redacao
  - sites de exercicios
  - sites de simulados
- Tema claro/escuro
- Layout 100% responsivo para celular

## Estrutura de pastas

```txt
enem-planner/
|-- index.html
|-- css/
|   |-- style.css
|-- js/
|   |-- script.js
|-- assets/
|   |-- imagens/
|-- README.md
```

## Como usar

1. Abra o projeto no VS Code.
2. Execute o arquivo `index.html` no navegador.
3. Clique nos status de cada card para atualizar seu progresso.
4. Use o Pomodoro para ciclos de foco.
5. Escreva sua redacao na area dedicada (o salvamento e automatico).
6. Ative/desative o tema escuro no topo.

## Personalizacao rapida

- Data do ENEM:
  - Edite a constante `ENEM_DATE` em `js/script.js`.
- Duracao do Pomodoro:
  - Edite `POMODORO_SECONDS` em `js/script.js`.
- Paleta de cores:
  - Ajuste as variaveis CSS em `:root` e `body.dark` em `css/style.css`.

## Screenshots

Adicione prints para valorizar o portfolio:

- Desktop dashboard
- Mobile dashboard
- Cronograma com status
- Pomodoro e redacao

Sugestao de nomes:
- `assets/imagens/screenshot-desktop.png`
- `assets/imagens/screenshot-mobile.png`
- `assets/imagens/screenshot-cronograma.png`

## Publicar no GitHub Pages

1. Crie um repositorio no GitHub e envie o projeto.
2. No repositorio, abra **Settings > Pages**.
3. Em **Build and deployment**, selecione:
   - Source: `Deploy from a branch`
   - Branch: `main` (root)
4. Salve as configuracoes.
5. Aguarde alguns segundos e acesse a URL gerada pelo GitHub Pages.

## Licenca

Uso livre para estudos, portfolio e projetos pessoais.
