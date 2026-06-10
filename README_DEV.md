# Tattoo Vault - Guia de Desenvolvimento e Arquitetura

Este documento serve como referência técnica detalhada para desenvolvedores realizarem futuras alterações e manutenções no ecossistema do **Tattoo Vault** (Gerenciador Seguro de Estúdio). 

---

## ─── 📊 1. ESCOPO DO PROJETO E VISÃO GERAL ───
O **Tattoo Vault** é um aplicativo web focado na gestão privativa de estúdios de tatuagem de alta performance. O grande diferencial competitivo do produto consiste na **total privacidade dos dados**: nenhuma informação de cliente, faturamento ou estoque é enviada a servidores de terceiros ou bancos de dados na nuvem sem consentimento explícito. Tudo é salvo localmente de maneira robusta e militarmente blindada.

---

## 📁 2. ARQUITETURA DE ARQUIVOS
A estrutura do projeto segue o padrão modular fluido do Vite com React e TypeScript:

```bash
├── package.json                   # Scripts de build, dev e dependências (React 19, Motion, Vite, Express)
├── vite.config.ts                 # Configuração de bundler e portas de desenvolvimento
├── src
│   ├── main.tsx                   # Entrada principal do script React
│   ├── App.tsx                    # Orquestrador de estado global, criptografia e rotas de abas
│   ├── index.css                  # Importações globais do Tailwind CSS v4 e fontes Google
│   ├── types.ts                   # Interfaces estritas e Tipagens TypeScript do sistema
│   ├── components
│   │   ├── PinLock.tsx            # Tela de login e descriptografia inicial
│   │   ├── CalendarView.tsx       # Agenda de sessões e parametrização de valores
│   │   ├── AlertCenter.tsx        # Alertas de cicatrização (5 dias) e alertas de estoque baixo
│   │   ├── StockManager.tsx       # Catálogo de estoque, frações de consumo e custos unitários
│   │   ├── DrawingBoard.tsx       # Galeria de desenhos e fluxo Kanban de flash sheets
│   │   └── FinanceDashboard.tsx   # Dashboard financeiro (Ganhos brutos, custos reais, margem de lucro)
│   └── utils
│       ├── crypto.ts              # Motor de criptografia (PBKDF2 + AES-GCM 256 bits)
│       └── dummyData.ts           # Dados iniciais criptografados pré-carregados para demonstração
```

---

## 🔒 3. SEGURANÇA E PERSISTÊNCIA (CRIPTO-ENGINE)
O mecanismo de armazenamento baseia-se na **Web Crypto API** (nativa e de alta performance acelerada por hardware).

### Fluxo de Segurança:
1. **Derivação de Chaves (KDF):** Quando o usuário digita a senha master ou PIN, o sistema utiliza PBKDF2 com Salt de 16 bytes gerado via entropia computacional, aplicando **100.000 iterações** com **SHA-256** para derivar uma chave simétrica segura de 256 bits (`AES-GCM`).
2. **Criptografia Simétrica (AES-GCM):** A string do estado JSON (`AppState`) é criptografada usando um vetor de inicialização (`IV`) randômico de 12 bytes gerado na hora.
3. **Persistência Exclusiva:** O formato serializado armazenado em `localStorage` sob a chave `encrypted_tattoo_db` obedece rigorosamente ao padrão:
   `[Salt em Hexadecimal] : [IV em Hexadecimal] : [Texto Criptografado em Hexadecimal]`
4. **Token de Verificação:** A chave `tattoo_db_verification` guarda a string `"VERIFIED"` criptografada com a mesma senha para conferir no próximo login se o PIN digitado é o correto antes de tentar descriptografar o banco completo (evitando travamentos).

---

## 🛠️ 4. MODELAGEM DE DADOS (`src/types.ts`)
A tipagem do sistema é rigorosa. Ao introduzir novos campos, atualize o contrato:

*   **`AppState`**: Agrupamento do estado master guardado em cofre.
    ```typescript
    export interface AppState {
      clients: Client[];
      appointments: Appointment[];
      stockItems: StockItem[];
      drawingTasks: DrawingTask[];
      kitSettings?: { [itemId: string]: number }; // id_do_material -> fração/medida consumida
    }
    ```
*   **`Appointment`**: Registros de agenda de sessões.
    *   `price?: number`: Valor cobrado na sessão de tatuagem (permite recalcular relatórios retroativos).
    *   `autoConsumeKit?: boolean`: Define se aplicará a dedução programada ao marcar como concluído.
*   **`StockItem`**: Cadastros de estoque físico.
    *   `unitCost?: number`: Preço pago para aquisição de uma unidade fechada (ex: R$ 6.00 pelo rolo de papel).
    *   `currentQty`: Medida decimal (arredondamento controlado de até 3 ordens para floats).
*   **`KitSettings`**: Configuração das proporções de consumo de insumos por sessão concluída (ex: `0.25` equivale a `1/4` de rolo).

---

## 🧭 5. ARQUITETURA DE ROTAS E ABAS (SPA)
As "rotas" do aplicativo são representadas por um estado reativo de navegação interna executado na raiz (`App.tsx`):

*   **`agenda` (`CalendarView`)**: Gerencia o calendário diário, criação de fichas e links para clientes. O controle de alteração do preço individual permite editar o valor de cada tatuagem sem afetar faturamentos passados.
*   **`notifications` (`AlertCenter`)**: Filtra as pendências analiticamente. Um assistente calcula quais clientes realizaram sessões há exatamente **5 dias** e aciona lembretes para envio de mensagem de retorno sugerindo check-up de cicatrização.
*   **`inventory` (`StockManager`)**: Listagem do inventário geral e configuração das quantidades fracionadas. Os botões de seleção de frações (como 1/20 avos, 1/10 avos, 1/4 avos, etc.) atualizam dinamicamente a calculadora para prever o custo de material de uma tatuagem.
*   **`drawings` (`DrawingBoard`)**: Cadastro, gestão visual e Kanban de andamento de desenhos sob medida para cada atendimento agendado.
*   **`finance` (`FinanceDashboard`)**: Gráficos inteligentes simplificados e bento-cards exibindo:
    1. **Receita Bruta**: Faturamento acumulado de sessões concluídas.
    2. **Gasto no Kit**: Custos fracionados de todos os consumíveis gastos nos atendimentos.
    3. **Capital Ativo**: Dinheiro real "parado" em prateleiras fisicamente no estúdio.
    4. **Resultado Líquido**: Lucro residual consolidado e alertas de margem de contribuição.
*   **`settings`**: Painel para download de backups offline criptografados e controle total de redefinição de fábrica.

---

## 🎨 6. IDENTIDADE VISUAL E DESIGN SYSTEM
O visual foi desenhado para simular um cofre minimalista tecnológico, que dialoga com a linguagem dos estúdios modernos (*Modern-Dark/Swiss Vault*):

*   **Cores de Destaque:** Tons profundos de cinza e carvão (`bg-neutral-900`, `bg-neutral-950`) contrastando com tipografia e bordas limpas e afiadas de cor off-white (`bg-white`, `border-neutral-100`). Detalhes de alta prioridade e números importantes utilizam o tom **Amber** (`text-amber-400`, `bg-amber-100/70`).
*   **Tipografia:** A fonte de interface principal é a **Inter** (sans-serif) para facilitar leitura de informações de contato e instruções de biossegurança. Dados analíticos, quantias financeiras e datas de faturamento são renderizados em **JetBrains Mono** (fonte monoespaçada estável).
*   **Animações:** Suaves transições de fade-in e escalonamento reativo de cartões utilizando a biblioteca `motion` (`motion/react`) para dar leveza tátil ao sistema em dispositivos touch.

---

## 🚀 7. COMO EXECUTAR EM MODO DE DESENVOLVIMENTO
Para rodar este aplicativo em sua máquina local ou em qualquer container de teste, siga as instruções:

1.  **Instalação de Dependências:**
    ```bash
    npm install
    ```
2.  **Iniciar Servidor de Desenvolvimento (Vite):**
    ```bash
    npm run dev
    ```
    O servidor iniciará automaticamente na porta mapeada em `http://localhost:3000`.
3.  **Compilar para Produção (Build Estático SPA):**
    ```bash
    npm run build
    ```
    Isso gerará os arquivos estáticos compilados e minificados prontos dentro do diretório `/dist` para serem servidos por qualquer servidor CDN estático como Vercel, Netlify ou Amplify.
