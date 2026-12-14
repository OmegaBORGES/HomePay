# HomeKey

O HomeKey reúne num só lugar tudo sobre a sua casa. Serve tanto para quem nunca comprou um imóvel quanto para quem já comprou e só quer controlar os gastos.

- **Para quem está começando**, ele explica como funciona a compra: entrada, FGTS, financiamento SAC e Price, compra na planta, custos escondidos e quem pode entrar no Minha Casa, Minha Vida.
- **Para quem já está comprando**, ele vira o sistema satélite do imóvel. Lá ficam a configuração da compra, o plano de pagamento, o financiamento, os comprovantes, a divisão entre as pessoas, a planta, os móveis, o 3D e o vídeo do decorado.

> O HomeKey é uma ferramenta educativa e de organização. As regras de programas, as taxas e os impostos mudam com frequência. Confirme sempre com o banco, a Caixa, a prefeitura e o cartório antes de decidir.

## Funcionalidades

### Aprender e simular (sem login)

| Área | O que faz |
| --- | --- |
| **Guias** | Oito guias em linguagem simples: primeiros passos, entrada e FGTS, SAC × Price e CET, amortização, compra na planta (sinal, balões, chaves e pós-chave), Minha Casa Minha Vida, custos além do preço e o passo a passo até as chaves. Também tem um glossário. |
| **Simulador de financiamento** | Compara SAC e Price. Mostra o comprometimento da renda (alerta acima de 30%), a evolução do saldo devedor, o resumo ano a ano e quanto se economiza com uma amortização extra. |
| **Minha Casa, Minha Vida** | Mostra a faixa provável pela renda, os juros estimados, a parcela que cabe na renda e os impedimentos mais comuns. Usa a referência de 2026 (Portaria MCID nº 333/2026). |
| **Assistente** | Chat com IA (Claude) que responde dúvidas sobre compra de imóvel. A resposta aparece em tempo real. |

### Meus imóveis (com login)

| Aba | O que faz |
| --- | --- |
| **Visão geral** | Valor do imóvel e preço por m², quanto já foi pago na compra, outros custos e saldo devedor. Inclui o progresso da compra, as contribuições mês a mês de cada pessoa (gráfico e tabela), os próximos vencimentos e os gastos por categoria. |
| **Configuração** | Tipo e fase do imóvel, m², valor total, entrada e se a compra é solo ou em casal/grupo. Cadastra os participantes, com renda e cor, e permite convidar a outra pessoa por e-mail para editar o imóvel junto. |
| **Plano e financiamento** | Partes do plano com a construtora: sinal, mensais, balões, chaves, pós-chave e outras. Gera o cronograma de parcelas com a situação de cada uma (paga, em aberto ou a vencer). No financiamento bancário (SAC ou Price), mostra saldo devedor, próxima parcela, data de quitação e amortizações extras que reduzem o prazo ou a parcela, com a economia de juros. |
| **Pagamentos** | Lançamentos com categoria e vínculo opcional a uma parcela do plano. A divisão entre participantes pode ser feita por uma pessoa só, em partes iguais ou com valores personalizados. Aceita comprovante anexado. |
| **Importar comprovantes** | Envio de vários PIX, boletos ou recibos (PDF ou imagem) de uma vez. A IA lê data, valor, favorecido e categoria, e a pessoa só revisa e salva. |
| **Planta** | Importa a planta em imagem ou PDF (o PDF vira imagem no navegador). A escala é calibrada com uma medida conhecida, e os cômodos são desenhados e nomeados com área em m². |
| **Móveis** | Editor sobre a planta com catálogo de cerca de 40 móveis em medidas reais. Os móveis podem ser arrastados e girados, e cada layout é salvo como uma versão. Um chat coleta o que a pessoa quer e gera um **novo layout** de móveis sobre a planta. |
| **3D** | Mostra os cômodos, as paredes (inteiras, baixas ou sem paredes), a planta como piso e os móveis do layout escolhido, com câmera orbital. |
| **Vídeo e fotos** | Guarda o vídeo do apartamento decorado, fotos e documentos. Aceita envio de arquivo (até 50 MB) ou link do YouTube, Vimeo ou site da construtora. |
| **Assistente do imóvel** | O mesmo chat, mas já conhecendo os números deste imóvel. |

## Tecnologias

- **Frontend:** React 19, Vite 8, TypeScript 6, Tailwind CSS 4, React Router 8, TanStack Query 5, React Hook Form + Zod, Recharts, Three.js com React Three Fiber/Drei, pdf.js.
- **Backend:** Cloudflare Worker (`worker/`). Ele serve o site estático e a API `/api/*`, e a configuração fica em `cloudflare.config.ts`.
- **Banco, autenticação e arquivos:** Supabase (Postgres com RLS, Auth e Storage).
- **IA:** Claude (`claude-opus-5-5`) pela API da Anthropic, usada no assistente, na leitura de comprovantes e na sugestão de móveis. As chamadas usam o *fallback* automático do servidor (`server-side-fallback`). Se o modelo principal recusar um pedido, a própria API tenta outro modelo adequado.

## Arquitetura

```
src/
  app/          shell, rotas, provedores e páginas carregadas sob demanda
  components/   componentes de interface e gráficos reutilizáveis
  domain/       regras puras com testes (financiamento, plano, contribuições, MCMV, geometria)
  features/     uma pasta por área (learn, simulators, properties, payments, floor-plan, furniture, viewer3d...)
  lib/          cliente Supabase, API, formatação, datas e armazenamento
shared/         tipos e catálogos usados pelo app e pelo Worker
worker/         API no Cloudflare Worker (chat, sugestão de layout, leitura de comprovante)
supabase/       migrações SQL (tabelas, RLS, buckets)
```

- O navegador fala direto com o Supabase. As políticas de RLS garantem que cada pessoa só veja os imóveis de que participa, e só `owner` e `editor` podem alterar.
- O Worker recebe o token do usuário, consulta o Supabase **com as permissões desse usuário** e chama a API da Anthropic. A chave da Anthropic nunca vai para o navegador.
- Os arquivos ficam em três buckets privados (`receipts`, `floor-plans`, `media`), no caminho `{imóvel}/{arquivo}`. O acesso é por URL assinada.

## Como rodar localmente

Pré-requisitos: Node.js 22 ou mais recente e uma conta gratuita no [Supabase](https://supabase.com).

### 1. Instalar

```bash
npm install
```

### 2. Criar o banco no Supabase

1. Crie um projeto no Supabase.
2. Aplique as migrações da pasta `supabase/migrations`, em ordem. Há dois jeitos:
   - pela [CLI do Supabase](https://supabase.com/docs/guides/cli):
     ```bash
     npx supabase login
     npx supabase link --project-ref SEU_PROJECT_REF
     npx supabase db push
     ```
   - ou colando o conteúdo de cada arquivo, na ordem do nome, em **SQL Editor** no painel do Supabase.
3. Em **Authentication → URL Configuration**, coloque `http://localhost:5173` em *Site URL* e adicione `http://localhost:5173/**` em *Redirect URLs*. O `/**` é necessário porque o link do e-mail volta para `/imoveis`. Mais tarde, acrescente o domínio de produção do mesmo jeito.
4. Mantenha a confirmação de e-mail ligada. Convites entre participantes só são aceitos por quem tem o e-mail confirmado.

As migrações criam as tabelas, as políticas de acesso e os buckets com seus limites: comprovantes 10 MB, plantas 15 MB e mídia 50 MB.

### 3. Configurar as variáveis

Copie os exemplos e preencha com os dados de **Project Settings → API** do Supabase:

```bash
cp .env.example .env.local      # usado pelo navegador
cp .dev.vars.example .dev.vars  # usado pelo Worker em desenvolvimento
```

| Variável | Onde | Valor |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | `.env.local` | chave pública `anon` |
| `SUPABASE_URL` | `.dev.vars` | mesma URL |
| `SUPABASE_ANON_KEY` | `.dev.vars` | mesma chave `anon` |
| `ANTHROPIC_API_KEY` | `.dev.vars` | chave da API da Anthropic |

A chave da Anthropic é criada no [Console da Anthropic](https://console.anthropic.com/). Sem ela, guias, simuladores, pagamentos, planta, editor de móveis e 3D funcionam normalmente. Só o assistente, a leitura automática de comprovantes e a sugestão de móveis respondem que a IA não está configurada.

`.env.local` e `.dev.vars` estão no `.gitignore`. Nunca faça commit desses arquivos.

### 4. Rodar

```bash
npm run dev
```

Abra `http://localhost:5173`. O mesmo servidor entrega o site e a API (`/api/health`, `/api/chat`, `/api/layouts/suggest`, `/api/receipts/extract`), com o Worker rodando no runtime da Cloudflare.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento (site + Worker) |
| `npm test` | testes (Vitest) das regras de financiamento, plano, contribuições, MCMV, geometria, móveis, 3D e vídeos |
| `npm run lint` | ESLint |
| `npm run typecheck` | gera os tipos do Worker e checa todo o TypeScript |
| `npm run build` | build de produção em `.cloudflare/output` |
| `npm run preview` | build + pré-visualização local |
| `npm run deploy` | build + publicação na Cloudflare |

## Publicar na Cloudflare

1. Faça o login na Cloudflare pela CLI `cf`, que já vem nas dependências do projeto:
   ```bash
   npx cf auth login
   ```
2. Cadastre os segredos do Worker. São os mesmos três do `.dev.vars`, com os valores de produção. Escolha uma das formas:
   - no painel: **Workers & Pages → homekey → Settings → Variables and Secrets**;
   - ou crie um arquivo `.prod.vars` (já está no `.gitignore`) e publique com `npm run build && npx cf deploy --prebuilt --secrets-file .prod.vars`.
3. Confira `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Elas entram no código do navegador durante o `vite build`. Publicando da sua máquina, o `.env.local` já é usado; num CI, defina as duas como variáveis de ambiente do build.
4. Publique:
   ```bash
   npm run deploy
   ```
5. No Supabase, troque a *Site URL* pelo domínio publicado e acrescente `https://SEU-DOMINIO/**` em *Redirect URLs*.

## Minha Casa, Minha Vida: valores de referência

Os valores usados nos guias, no simulador e no assistente seguem a Portaria MCID nº 333/2026, em vigor desde abril de 2026:

| Faixa | Renda familiar bruta | Juros | Imóvel até | Subsídio |
| --- | --- | --- | --- | --- |
| 1 | até R$ 3.200 | 4% a 4,5% a.a. | R$ 275 mil (varia por município) | até R$ 55 mil (R$ 65 mil no Norte) |
| 2 | R$ 3.200,01 a R$ 5.000 | 4,75% a 7% a.a. | R$ 275 mil | até R$ 55 mil |
| 3 | R$ 5.000,01 a R$ 9.600 | 7,66% a 8,16% a.a. | R$ 400 mil | não há |
| 4 | R$ 9.600,01 a R$ 13.000 | 10% a 10,5% a.a. | R$ 600 mil | não há |

O prazo vai até 420 meses. Para atualizar os números, edite `src/domain/mcmv.ts`, que alimenta o simulador e os guias, e `worker/prompts/assistant-instructions.ts`, que alimenta o assistente.

## Próximos passos

- Correção das parcelas por índice (INCC antes das chaves, IPCA/IGP-M depois) e TR no financiamento.
- Exportação do histórico de pagamentos em planilha e PDF.
- Lembretes de vencimento por e-mail.
- Cômodos com formatos além do retângulo e portas/janelas no 3D.
