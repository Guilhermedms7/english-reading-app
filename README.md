# Prática de leitura em inglês

Aplicação estática para praticar leitura em inglês com histórias de jogos, séries e filmes. Cada história tem seu próprio nível CEFR, categoria, resumo, duração estimada e exercício de preencher lacunas. A interface está em português do Brasil; textos dos exercícios estão em inglês.

O app oferece filtros de categoria e faixa de nível, modo prática com feedback imediato e modo teste com correção ao final. Respostas parciais, a última história aberta e as conclusões são salvas localmente no navegador.

## Requisitos

- **Node.js 22.12 ou superior** (recomendado: versão LTS atual). Inclui o npm.
- **npm 10 ou superior**.
- Um navegador moderno.
- Um editor de código, como VS Code, é recomendado, mas não obrigatório.
- Acesso à internet somente para instalar as dependências na primeira configuração.

Confira as versões instaladas:

```sh
node --version
npm --version
```

No Windows, se `node` ou `npm` não forem reconhecidos após instalar o Node.js, abra um terminal novo para carregar as atualizações do `PATH`.

## Instalação

No terminal, entre na pasta do projeto:

```sh
cd english-reading-app
```

Instale as dependências:

```sh
npm install
```

## Desenvolvimento

Inicie o servidor local:

```sh
npm run dev
```

Abra no navegador o endereço informado pelo Vite, normalmente `http://localhost:5173`.

## Testes, conteúdo e build

```sh
npm test
npm run validate:content
npm run build
```

- `npm test` executa os testes unitários com Vitest e Testing Library.
- `npm run validate:content` verifica a estrutura dos exercícios JSON.
- `npm run build` executa a verificação de tipos TypeScript e cria o site estático em `dist/`.
- `npm run test:watch` mantém os testes em execução durante o desenvolvimento.

Para conferir o build localmente:

```sh
npm run preview
```

O comando `preview` disponibilizado pelo Vite serve a pasta `dist/` localmente. Ele não é um servidor de produção.

## Tecnologias

- React e React DOM
- TypeScript
- Vite
- React Router
- CSS Modules e variáveis CSS
- Vitest, jsdom e Testing Library
- npm para instalar e gerenciar dependências

Não é necessário instalar ou configurar backend, banco de dados ou serviços externos. As rotas do app estático são `/` e `/historia/:id`. O host de publicação deve servir `index.html` como fallback para essas rotas.

## Estrutura principal

```text
src/
  components/       Componentes de apresentação e navegação
  content/          Tipos, parser, catálogo e exercícios JSON
  hooks/            Lógica local dos exercícios e progresso
  i18n/             Textos da interface em português
  pages/            Páginas e rotas
  styles/           Estilos globais e variáveis de tema
scripts/            Validação de conteúdo
```

## Adicionar um exercício

1. Crie um arquivo JSON em `src/content/exercises/`. O catálogo encontra os arquivos automaticamente; não é necessário registrá-los em componentes.
2. Siga esta estrutura:

   ```json
   {
     "id": "minecraft-a2",
     "level": "A2",
     "category": "games",
     "title": "Minecraft",
     "summary": "Sua primeira noite sobrevivendo",
     "durationMinutes": 4,
     "instructions": "Fill the blanks using context clues",
     "paragraphs": [
       "Players explore a {{world}} made from simple blocks."
     ],
     "distractors": ["garden", "window"]
   }
   ```

3. Use `{{resposta}}` no texto em inglês para marcar cada lacuna. O `id` deve ser único e terminar com o nível em minúsculas, como `minecraft-a2`. `topicId` é opcional e agrupa versões da mesma história em outros níveis.
4. Escreva um texto de aproximadamente **220 a 330 palavras**, dividido em **6 a 10 parágrafos**, com uma ideia principal por parágrafo. Inclua entre **12 e 16 lacunas** distribuídas pelo texto e use uma categoria configurada em `CATEGORY_CONFIG`, em `src/content/types.ts`. Inclua o nome traduzido em `src/i18n/pt-BR.ts` e a categoria aceita pelo validador em `scripts/validate-content.mjs`. As categorias disponíveis são Jogos, Séries, Animes, Filmes e Mundo real. A categoria Mundo real pode reunir histórias sobre tecnologia, mídia, saúde e culturas; inclua esses temas no resumo do exercício.
5. Distratores não podem se repetir nem ser iguais a uma resposta. Revise manualmente se cada palavra tem sentido no contexto.
6. Execute `npm run validate:content`.

## Níveis CEFR do catálogo

Os níveis foram ajustados para refletir a dificuldade de leitura do texto — vocabulário, estruturas das frases e inferências necessárias — e não apenas o tema da história. A classificação é uma estimativa editorial, não uma certificação oficial.

- **A2:** Minecraft, Bluey, Finding Nemo, The Sims, Sleep and Daily Routines e Movement in Everyday Life.
- **B1:** Friends, Toy Story, The Office, Zelda: Breath of the Wild, Stranger Things, Harry Potter, Cyberpunk: Edgerunners (Season 1), Building Balanced Meals, Everyday Culture in Japan, Culture and Change in South Korea e The Many Cultures of China.
- **B2:** Red Dead Redemption 2, Black Mirror, Interstellar, Jurassic Park, Death Stranding, Cyberpunk 2077, Cyberpunk: Edgerunners (Season 2), Brain Rot and Digital Habits, Understanding Artificial Intelligence e Fake News and Online Claims.
- **C1:** Disco Elysium, Succession e The Godfather.

Não há atualmente histórias classificadas como A1 ou C2. Ao adicionar conteúdo, use um nível que corresponda à linguagem efetivamente usada; a complexidade do assunto, por si só, não determina o nível. Esta alteração também migra automaticamente para os novos IDs as respostas, conclusões e links antigos.

As rotas são `/` e `/historia/:id`; filtros compartilháveis usam `?nivel=A|B|C&categoria=<slug-da-categoria>` (por exemplo, `?categoria=animes` ou `?categoria=mundo-real`). O catálogo contém 30 histórias originais distribuídas em cinco categorias. O filtro Mundo real reúne os exercícios sobre tecnologia, mídia, saúde e culturas. O host de publicação deve servir `index.html` como fallback para essas rotas.

Os textos da interface ficam em `src/i18n/pt-BR.ts`. O progresso e as respostas são armazenados no `localStorage` do navegador; não há backend nem sincronização entre dispositivos.

## Conteúdo e direitos autorais

Os títulos das histórias identificam as obras abordadas. Os textos de exercício deste repositório foram escritos para o app e não reproduzem sinopses, diálogos, livros ou letras. Ao adicionar conteúdo, use texto original, evite transcrever material protegido e revise se cada distrator realmente não cabe na lacuna.
