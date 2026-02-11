'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';

const DOCUMENTATION = `
# 📖 DOCUMENTAÇÃO COMPLETA — Jalapão Monitor v2.0

> **Universidade Federal do Tocantins (UFT)**
> Bolsista: Rafael Luciano da Silva — Coordenação: Cleiton Silva Ferreira Milagres
> Apoio: FAPT / SEPLAN / Governo do Tocantins

---

## 1. Visão Geral e Arquitetura

### 1.1 O que é o Jalapão Monitor?

O Jalapão Monitor é um sistema de **Gestão de Capacidade de Carga Turística** desenvolvido para controlar o fluxo de visitantes em fervedouros do Parque Estadual do Jalapão (Tocantins). Ele substitui o controle manual por um sistema digital, auditável e resiliente a falhas de conectividade.

**Problema resolvido:** Garantir que o número de pessoas dentro da água nunca exceda o limite legal de capacidade (L.C.A.), preservando o ecossistema e a experiência do turista.

### 1.2 Componentes do Sistema

| Componente | Tecnologia | Função |
|:-----------|:-----------|:-------|
| **App Tablet** | Flutter / Dart | Interface de campo (operador no atrativo) |
| **Banco Local** | Hive (SQLite-like) | Armazenamento offline-first no tablet |
| **Servidor** | PocketBase | Backend na VPS (sincronização e API) |
| **Hub Dashboard** | Next.js / React | Visualização web de métricas e auditoria |

### 1.3 Fluxo de Dados

1. O operador registra a chegada de um grupo no tablet.
2. O dado é salvo **imediatamente** no banco local Hive (funciona sem internet).
3. O \`SyncService\` tenta enviar para o PocketBase a cada **30 segundos**.
4. Se falhar (sem internet), o dado permanece marcado como \`isSynced = false\` e será reenviado na próxima tentativa.
5. O Hub Dashboard lê os dados diretamente do PocketBase para exibir métricas.

### 1.4 Tecnologias e Versões

| Dependência | Versão / Detalhes |
|:------------|:------------------|
| Flutter SDK | 3.x (canal \`stable\`) |
| Dart | ≥ 3.0 |
| \`provider\` | Gerenciamento de estado |
| \`hive\` + \`hive_flutter\` | Banco NoSQL local (Box) |
| \`pocketbase\` | SDK cliente para sincronização |
| \`connectivity_plus\` | Detecção de status de rede |
| \`csv\` | Geração de CSV para exportação |
| \`google_fonts\` | Tipografia (Outfit) |
| PocketBase Server | v0.22+ (backend self-hosted) |
| Next.js | 14+ (App Router) |
| Recharts | Gráficos do Hub |

---

## 2. Regras de Negócio e Cálculos

### 2.1 Lógica de Fila vs. Banho (Fragmentação de Grupo)

O sistema permite que um grupo seja **dividido** ao entrar na água. Isso gera "fragmentos" sob o mesmo \`group_id\`.

**Exemplo concreto:**

- Chegam 10 pessoas (\`group_id: "abc123"\`). Status: \`"fila"\`.
- O operador toca no card e decide "Entram 4":
  - Registro original: \`pax_qty = 6\`, status = \`"fila"\` (sobram na fila)
  - Novo registro: \`pax_qty = 4\`, status = \`"agua"\`, \`group_id = "abc123"\`
- Resultado: 2 registros com o MESMO \`group_id\`, permitindo reconstruir a jornada completa.

### 2.2 Cálculo de Capacidade (Semáforo)

A barra de progresso e o indicador de lotação funcionam com base em uma razão simples:

\`\`\`
ratio = Pessoas_na_Água / Capacidade_Máxima
\`\`\`

| Condição | Cor | Indicador Visual |
|:---------|:----|:-----------------|
| \`ratio < 1.0\` | 🟢 Azul Turquesa | Normal (dentro do limite) |
| \`ratio >= 1.0\` | 🔴 Vermelho | **SUPERLOTAÇÃO** — borda vermelha |

### 2.3 Timer Regressivo (Cronômetro de Banho)

Cada card na seção "Na Água" exibe um cronômetro regressivo:

\`\`\`
tempo_restante = bathTimeMinutes - (agora - entry_time)
\`\`\`

| Estado | Exibição | Cor |
|:-------|:---------|:----|
| \`tempo_restante > 0\` | \`12:45\` (MM:SS) | Marrom (normal) |
| \`tempo_restante <= 0\` | \`+3:15\` (excedido) | 🔴 Vermelho + borda vermelha |

O timer atualiza a cada **1 segundo** via \`Timer.periodic\`.

---

## 3. Estrutura de Dados (Schema)

### 3.1 Hive — Banco Local (Tablet)

**Box: \`visits\` (TypeId: 0 — Classe \`Visit\`)**

| HiveField | Campo | Tipo | Descrição |
|:----------|:------|:-----|:----------|
| 0 | \`id\` | String | ID único (15 chars alfanuméricos) |
| 1 | \`paxQty\` | int | Quantidade de pessoas |
| 2 | \`status\` | String | \`"fila"\` / \`"agua"\` / \`"concluido"\` |
| 3 | \`arrivalTime\` | DateTime | Horário de chegada |
| 4 | \`entryTime\` | DateTime? | Horário de entrada na água |
| 5 | \`exitTime\` | DateTime? | Horário de saída da água |
| 6 | \`isSynced\` | bool | Flag de sincronização |
| 7 | \`atrativo\` | String | Nome do ponto turístico |
| 8 | \`tabletId\` | String | ID do tablet |
| 9 | \`groupId\` | String | ID do grupo (vincula fragmentos) |
| 10 | \`capacityLimit\` | int | Limite de capacidade no registro |

**Box: \`config\` (Chave-Valor)**

| Chave | Tipo | Padrão | Descrição |
|:------|:-----|:-------|:----------|
| \`atrativo\` | String | \`""\` | Nome do atrativo |
| \`tabletId\` | String | \`""\` | ID do tablet |
| \`poolCapacity\` | int | \`6\` | Capacidade máxima |
| \`bathTimeMinutes\` | int | \`20\` | Tempo de banho (min) |
| \`isConfigured\` | bool | \`false\` | Onboarding concluído |

### 3.2 PocketBase — Collection \`visits\`

| Campo | Tipo PB | Descrição |
|:------|:--------|:----------|
| \`id\` | text (PK) | Chave primária (15 chars) |
| \`pax_qty\` | number | Quantidade de pessoas |
| \`status\` | select | \`fila\` / \`agua\` / \`concluido\` |
| \`arrival_time\` | date | ISO 8601 UTC |
| \`entry_time\` | date | ISO 8601 UTC |
| \`exit_time\` | date | ISO 8601 UTC |
| \`atrativo\` | text | Nome do atrativo |
| \`tablet_id\` | text | ID do tablet |
| \`group_id\` | text | Vincula fragmentos |
| \`capacity_limit\` | number | Limite registrado |

---

## 4. Manual de Instalação

### 4.1 Requisitos do Tablet

| Item | Requisito Mínimo |
|:-----|:-----------------|
| Android | 10 (API 29) ou superior |
| Espaço | 100 MB livres |
| Wi-Fi | Intermitente é aceitável |

### 4.2 Gerar o APK

\`\`\`bash
cd jalapao_monitor
flutter pub get
dart run build_runner build --delete-conflicting-outputs
flutter build apk --release
# APK em: build/app/outputs/flutter-apk/app-release.apk
\`\`\`

### 4.3 Instalar no Tablet

1. Transferir o APK via USB, Drive ou \`adb install\`.
2. Habilitar fontes desconhecidas se necessário.
3. Instalar o APK no tablet.

### 4.4 Configuração Inicial

Na primeira abertura, preencher:
- **Nome do Atrativo** (ex: "Fervedouro do Ceiça")
- **ID do Tablet** (ex: "tab-01")
- **Capacidade** (padrão: 6)
- **Tempo de Banho** (15, 20 ou 30 min)

---

## 5. Manual do Operador

### 5.1 Registrar um Grupo
1. Toque em **"+ NOVO GRUPO"**.
2. Selecione o número de pessoas (👤).
3. Toque em **"CONFIRMAR FILA"**.

### 5.2 Mover para a Água
1. Toque no card do grupo na fila.
2. Selecione quantas pessoas vão entrar.
3. Confirme. O cronômetro inicia automaticamente.

### 5.3 Liberar do Banho
1. Toque no card azul na coluna "Na Água".
2. Selecione quantas saem.
3. Confirme. Status muda para "concluido".

### 5.4 Entender o Cronômetro
- **\`12:45\`** → Faltam 12min 45s.
- **\`+3:15\`** (vermelho) → Excedeu em 3min. Solicite a saída.

### 5.5 Sincronização
- **Automática** a cada 30 segundos.
- Toque no ícone ☁️ para forçar.
- Sem internet? Dados ficam salvos e serão enviados depois.

---

## 6. Troubleshooting

### O app não sincroniza

| Verificação | Como checar |
|:-----------|:------------|
| Tablet tem internet? | Abra o navegador. |
| IP da VPS correto? | Código aponta para \`http://92.112.179.111:8090\`. |
| Porta 8090 aberta? | \`sudo ufw allow 8090\`. |
| PocketBase rodando? | \`docker ps\` no servidor. |

### Erro no Banco Local
1. Configurações → Apps → Jalapão Monitor → **Limpar Dados**.
2. Reabra o app (onboarding novamente).
3. ⚠️ Dados não sincronizados serão perdidos!

### Atualizar sem Perder Dados
1. Gere novo APK.
2. Instale **por cima** da versão anterior.
3. Os dados do Hive são preservados entre atualizações.

### Alterar Senha do Hub
1. Edite \`.env\`: \`HUB_PASSWORD=nova_senha\`
2. Reinicie o serviço Next.js.

---

> **Documento gerado em 11/02/2026 — Jalapão Monitor v2.0**
> Contato: rafael.luciano@uft.edu.br | cleiton.milagres@uft.edu.br | 63 9 9937-4165
`;

export default function DocsPage() {
    return (
        <main className="min-h-screen bg-jalapao-terra">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-jalapao-border px-8 py-4 flex items-center gap-4">
                <Link href="/" className="flex items-center gap-2 text-jalapao-primary hover:text-jalapao-primary/80 transition-colors font-bold text-sm">
                    <ArrowLeft className="w-4 h-4" />
                    Dashboard
                </Link>
                <div className="h-6 w-px bg-jalapao-border" />
                <div className="flex items-center gap-2 text-jalapao-text">
                    <BookOpen className="w-5 h-5 text-jalapao-secondary" />
                    <span className="font-black uppercase tracking-wider text-sm">Documentação Técnica</span>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-8 py-12">
                <article className="bg-white rounded-2xl shadow-xl border border-jalapao-border p-8 md:p-12 prose prose-lg max-w-none
          prose-headings:text-jalapao-text prose-headings:font-black prose-headings:tracking-tight
          prose-h1:text-3xl prose-h1:text-jalapao-primary prose-h1:border-b-2 prose-h1:border-jalapao-primary/20 prose-h1:pb-4
          prose-h2:text-2xl prose-h2:text-jalapao-primary prose-h2:mt-12 prose-h2:border-b prose-h2:border-jalapao-border prose-h2:pb-3
          prose-h3:text-xl prose-h3:text-jalapao-text prose-h3:mt-8
          prose-p:text-jalapao-text/80 prose-p:leading-relaxed
          prose-strong:text-jalapao-text
          prose-a:text-jalapao-secondary prose-a:no-underline hover:prose-a:underline
          prose-code:text-jalapao-primary prose-code:bg-jalapao-terra prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-jalapao-text prose-pre:text-white prose-pre:rounded-xl prose-pre:shadow-lg
          prose-blockquote:border-l-jalapao-secondary prose-blockquote:bg-jalapao-terra/50 prose-blockquote:rounded-r-xl prose-blockquote:py-1
          prose-table:text-sm
          prose-th:bg-jalapao-primary prose-th:text-white prose-th:font-bold prose-th:px-4 prose-th:py-3 prose-th:text-left
          prose-td:px-4 prose-td:py-3 prose-td:border-b prose-td:border-jalapao-border prose-td:text-jalapao-text/80
          prose-tr:hover:bg-jalapao-terra/30
          prose-hr:border-jalapao-border
          prose-li:text-jalapao-text/80
          prose-ol:text-jalapao-text/80
          prose-ul:text-jalapao-text/80
        ">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{DOCUMENTATION}</ReactMarkdown>
                </article>
            </div>

            {/* Footer */}
            <footer className="text-center py-8 text-xs text-jalapao-text/40 font-mono">
                JALAPÃO MONITOR V2.0 | UFT & FAPT/SEPLAN | 2026
            </footer>
        </main>
    );
}
