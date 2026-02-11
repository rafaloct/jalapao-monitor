# 📖 DOCUMENTAÇÃO COMPLETA — Jalapão Monitor v2.0

> **Universidade Federal do Tocantins (UFT)**
> Bolsista: Rafael Luciano da Silva — Coordenação: Cleiton Silva Ferreira Milagres
> Apoio: FAPT / SEPLAN / Governo do Tocantins

---

## Índice

1. [Visão Geral e Arquitetura](#1-visão-geral-e-arquitetura)
2. [Regras de Negócio e Cálculos](#2-regras-de-negócio-e-cálculos)
3. [Estrutura de Dados (Schema)](#3-estrutura-de-dados-schema)
4. [Manual de Instalação](#4-manual-de-instalação)
5. [Manual do Operador](#5-manual-do-operador)
6. [Guia de Manutenção e Troubleshooting](#6-guia-de-manutenção-e-troubleshooting)

---

## 1. Visão Geral e Arquitetura

### 1.1 O que é o Jalapão Monitor?

O Jalapão Monitor é um sistema de **Gestão de Capacidade de Carga Turística** desenvolvido para controlar o fluxo de visitantes em fervedouros do Parque Estadual do Jalapão (Tocantins). Ele substitui o controle manual por um sistema digital, auditável e resiliente a falhas de conectividade.

**Problema resolvido:** Garantir que o número de pessoas dentro da água nunca exceda o limite legal de capacidade (L.C.A.), preservando o ecossistema e a experiência do turista.

### 1.2 Componentes do Sistema

| Componente         | Tecnologia        | Função                                  |
|:-------------------|:------------------|:----------------------------------------|
| **App Tablet**     | Flutter / Dart    | Interface de campo (operador no atrativo) |
| **Banco Local**    | Hive (SQLite-like)| Armazenamento offline-first no tablet   |
| **Servidor**       | PocketBase        | Backend na VPS (sincronização e API)    |
| **Hub Dashboard**  | Next.js / React   | Visualização web de métricas e auditoria|

### 1.3 Fluxo de Dados

```mermaid
graph LR
    A["👤 Operador no Tablet"] -->|Toca na tela| B["App Flutter"]
    B -->|Salva localmente| C["Hive DB (Tablet)"]
    C -->|A cada 30s| D{"Internet disponível?"}
    D -->|Sim| E["PocketBase API (VPS)"]
    D -->|Não| C
    E -->|Dados consolidados| F["Hub Dashboard (Next.js)"]
    F -->|CSV / BigQuery| G["Análise de Dados"]
```

**Ciclo de vida de um registro:**
1. O operador registra a chegada de um grupo no tablet.
2. O dado é salvo **imediatamente** no banco local Hive (funciona sem internet).
3. O `SyncService` tenta enviar para o PocketBase a cada **30 segundos**.
4. Se falhar (sem internet), o dado permanece marcado como `isSynced = false` e será reenviado na próxima tentativa.
5. O Hub Dashboard lê os dados diretamente do PocketBase para exibir métricas.

### 1.4 Tecnologias e Versões

| Dependência         | Versão / Detalhes                  |
|:---------------------|:-----------------------------------|
| Flutter SDK          | 3.x (canal `stable`)              |
| Dart                 | ≥ 3.0                             |
| `provider`           | Gerenciamento de estado           |
| `hive` + `hive_flutter`| Banco NoSQL local (Box)         |
| `pocketbase`         | SDK cliente para sincronização    |
| `connectivity_plus`  | Detecção de status de rede        |
| `csv`                | Geração de CSV para exportação    |
| `share_plus`         | Compartilhamento de arquivos      |
| `google_fonts`       | Tipografia (Outfit)               |
| `intl`               | Formatação de datas/horas         |
| PocketBase Server    | v0.22+ (backend self-hosted)      |
| Next.js              | 14+ (App Router)                  |
| Recharts             | Gráficos do Hub                   |
| Tailwind CSS         | Estilização do Hub                |

---

## 2. Regras de Negócio e Cálculos

### 2.1 Lógica de Fila vs. Banho (Fragmentação de Grupo)

O sistema permite que um grupo seja **dividido** ao entrar na água. Isso gera "fragmentos" sob o mesmo `group_id`.

**Exemplo concreto:**
```
Chegam 10 pessoas (group_id: "abc123"). Status: "fila".

O operador toca no card e decide "Entram 4":
  → Registro original: pax_qty = 6, status = "fila" (sobram na fila)
  → Novo registro:     pax_qty = 4, status = "agua", group_id = "abc123"

Depois, os 6 restantes entram:
  → Registro atualizado: pax_qty = 6, status = "agua", group_id = "abc123"

Resultado: 3 registros com o MESMO group_id, permitindo reconstruir a jornada.
```

**Código-fonte:** `visit_provider.dart`, método `moveToWater()` (linhas 102-135).

### 2.2 Cálculo de Capacidade (Semáforo)

A barra de progresso e o indicador de lotação funcionam com base em uma **razão simples**:

```
ratio = Pessoas_na_Água / Capacidade_Máxima
```

| Condição       | Cor         | Indicador Visual           |
|:---------------|:------------|:---------------------------|
| `ratio < 1.0`  | 🟢 Azul Turquesa | Normal (dentro do limite) |
| `ratio >= 1.0` | 🔴 Vermelho      | **SUPERLOTAÇÃO** — borda vermelha no card |

**Código-fonte:** `dashboard_screen.dart`, método `_buildWaterColumn()` (linhas 529 e 557).

```dart
final double ratio = cap > 0 ? (occ / cap).clamp(0.0, 1.0) : 0;
// ...
color: ratio >= 1.0 ? JalapaoTheme.error : JalapaoTheme.secondary,
```

### 2.3 Timer Regressivo (Cronômetro de Banho)

Cada card na seção "Na Água" exibe um cronômetro regressivo baseado no `bathTimeMinutes` configurado.

**Lógica:**
```
tempo_restante = bathTimeMinutes - (agora - entry_time)
```

| Estado                        | Exibição         | Cor         |
|:------------------------------|:-----------------|:------------|
| `tempo_restante > 0`         | `12:45` (MM:SS)  | Marrom (normal) |
| `tempo_restante <= 0`        | `+3:15` (excedido) | 🔴 Vermelho + borda vermelha |

**Código-fonte:** `dashboard_screen.dart`, método `_getTimerInfo()` (linhas 691-715).

```dart
if (remaining.isNegative) {
  final over = elapsed - total;
  return _TimerInfo(
    color: JalapaoTheme.error,  // VERMELHO
    label: '+${over.inMinutes}:${...}',
    isExpired: true,            // Ativa borda vermelha no card
  );
}
```

O timer atualiza a cada **1 segundo** via `Timer.periodic` no `initState()` (linha 23).

---

## 3. Estrutura de Dados (Schema)

### 3.1 Hive — Banco Local (Tablet)

#### Box: `visits` (TypeId: 0 — Classe `Visit`)

| HiveField | Campo           | Tipo Dart      | Descrição                                             |
|:----------|:----------------|:---------------|:------------------------------------------------------|
| 0         | `id`            | `String`       | ID único (15 chars alfanuméricos, compatível PocketBase) |
| 1         | `paxQty`        | `int`          | Quantidade de pessoas neste fragmento                 |
| 2         | `status`        | `String`       | `"fila"` \| `"agua"` \| `"concluido"`                |
| 3         | `arrivalTime`   | `DateTime`     | Horário de chegada do grupo                           |
| 4         | `entryTime`     | `DateTime?`    | Horário de entrada na água (null se ainda na fila)    |
| 5         | `exitTime`      | `DateTime?`    | Horário de saída da água (null se ainda no banho)     |
| 6         | `isSynced`      | `bool`         | Flag de sincronização (local only, não vai para PB)   |
| 7         | `atrativo`      | `String`       | Nome do ponto turístico (ex: "fervedouro circas")     |
| 8         | `tabletId`      | `String`       | Identificador do tablet (ex: "tab-03")                |
| 9         | `groupId`       | `String`       | ID do grupo original (vincula fragmentos)             |
| 10        | `capacityLimit` | `int`          | Limite de capacidade no momento do registro           |

#### Box: `config` (Untyped — Chave-Valor)

| Chave            | Tipo    | Padrão | Descrição                          |
|:-----------------|:--------|:-------|:-----------------------------------|
| `atrativo`       | String  | `""`   | Nome do atrativo configurado       |
| `tabletId`       | String  | `""`   | ID do tablet                       |
| `poolCapacity`   | int     | `6`    | Capacidade máxima da piscina       |
| `bathTimeMinutes`| int     | `20`   | Tempo de banho em minutos          |
| `isConfigured`   | bool    | `false`| Se o onboarding foi concluído      |

### 3.2 PocketBase — Collection `visits`

| Campo            | Tipo PB       | Regra API      | Descrição                          |
|:-----------------|:-------------|:---------------|:-----------------------------------|
| `id`             | text (PK)    | Auto (15 chars)| Chave primária                     |
| `pax_qty`        | number       | —              | Quantidade de pessoas              |
| `status`         | select       | —              | `fila` / `agua` / `concluido`      |
| `arrival_time`   | date         | —              | Timestamp ISO 8601 UTC             |
| `entry_time`     | date         | —              | Timestamp ISO 8601 UTC             |
| `exit_time`      | date         | —              | Timestamp ISO 8601 UTC             |
| `atrativo`       | text         | —              | Nome do atrativo                   |
| `tablet_id`      | text         | —              | ID do tablet de origem             |
| `group_id`       | text         | —              | Vincula fragmentos do mesmo grupo  |
| `capacity_limit` | number       | —              | Limite de capacidade registrado    |

**Regras de API importantes:**
- **List/View:** Liberado (sem autenticação) para o Hub consumir.
- **Create/Update:** Liberado para os tablets enviarem dados.

**URL do PocketBase:** `http://92.112.179.111:8090`

---

## 4. Manual de Instalação

### 4.1 Requisitos do Tablet

| Item              | Requisito Mínimo                 |
|:------------------|:---------------------------------|
| Sistema Operacional| Android 10 (API 29) ou superior |
| Espaço em Disco   | 100 MB livres                   |
| Conectividade     | Wi-Fi (intermitente é aceitável)|
| Orientação        | Paisagem (Landscape) — forçado pelo app |

### 4.2 Gerar o APK

No computador de desenvolvimento com Flutter instalado:

```bash
# 1. Navegar até o diretório do projeto
cd jalapao_monitor

# 2. Garantir dependências
flutter pub get

# 3. Gerar código Hive (se necessário)
dart run build_runner build --delete-conflicting-outputs

# 4. Build do APK de Release
flutter build apk --release

# O APK estará em:
# build/app/outputs/flutter-apk/app-release.apk
```

### 4.3 Instalar no Tablet

1. **Transferir o APK** para o tablet via cabo USB, Google Drive ou ADB:
   ```bash
   adb install build/app/outputs/flutter-apk/app-release.apk
   ```
2. **Habilitar fontes desconhecidas** (se necessário): Configurações → Segurança → Permitir instalação de apps desconhecidos.
3. **Abrir o APK** no gerenciador de arquivos do tablet e tocar em "Instalar".

### 4.4 Configuração Inicial (Onboarding)

Na primeira abertura, o app exibe a tela de configuração:

| Campo              | O que preencher                   | Exemplo             |
|:-------------------|:----------------------------------|:--------------------|
| **Nome do Atrativo** | Nome oficial do fervedouro       | `Fervedouro do Ceiça` |
| **ID do Tablet**   | Identificador único deste device | `tab-01`            |
| **Capacidade**     | Nº máximo de pessoas na água    | `6` (padrão)        |
| **Tempo de Banho** | Escolher entre 15, 20 ou 30 min | `20` (padrão)       |

Após salvar, o app navega automaticamente para o Dashboard.

---

## 5. Manual do Operador

### 5.1 Registrar um Grupo (Chegada)

1. Toque no botão **"+ NOVO GRUPO"** (laranja, canto inferior esquerdo).
2. Na janela que abre, toque nos ícones 👤 para selecionar o número de pessoas.
3. Toque em **"CONFIRMAR FILA"**.
4. O grupo aparecerá como um card na coluna **"FILA DE ESPERA"** (lado esquerdo).

### 5.2 Mover para a Água

1. Toque no card do grupo na fila.
2. Uma janela perguntará quantas pessoas vão entrar.
3. **Se o grupo inteiro entra:** selecione todos e confirme.
4. **Se apenas parte entra:** selecione o número que vai entrar. O restante permanece na fila automaticamente.
5. O card aparecerá na coluna **"NA ÁGUA"** (lado direito) com o cronômetro iniciado.

### 5.3 Liberar do Banho (Saída)

1. Toque no card azul na coluna "Na Água".
2. Selecione quantas pessoas estão saindo.
3. Confirme. O registro é marcado como **"concluido"** com o horário de saída.

### 5.4 Entender o Cronômetro

- **`12:45`** → Faltam 12 minutos e 45 segundos para o tempo limite.
- **`+3:15`** (vermelho) → O grupo **excedeu** o tempo em 3 minutos e 15 segundos. O card fica com borda vermelha. **Ação:** Solicite educadamente a saída do grupo.

### 5.5 Entender o Indicador de Lotação

No topo direito da coluna "Na Água":
- **`4 / 6`** → 4 pessoas na água de um máximo de 6. Normal.
- **`7 / 6`** (vermelho) → **Superlotação!** Não permita novas entradas.

### 5.6 Sincronização

- A sincronização é **automática** a cada 30 segundos.
- Se o ícone de nuvem (☁️) estiver no header, toque nele para **forçar** uma sincronização imediata.
- **Sem internet?** Os dados ficam salvos localmente e serão enviados assim que a conexão voltar. **Nenhum dado é perdido.**

### 5.7 Exportar CSV

1. Toque no ícone de **Histórico** (🕐) no header.
2. Na tela de histórico, toque em **"Compartilhar CSV"**.
3. Escolha o app de destino (WhatsApp, Email, Drive, etc.).

---

## 6. Guia de Manutenção e Troubleshooting

### 6.1 O app não sincroniza

| Verificação                     | Como checar                                                     |
|:-------------------------------|:----------------------------------------------------------------|
| O tablet tem internet?         | Abra o navegador e acesse qualquer site.                        |
| O IP da VPS está correto?      | O código aponta para `http://92.112.179.111:8090`. Verifique se o servidor está acessível. |
| A porta 8090 está aberta?      | No servidor: `sudo ufw allow 8090` ou checar regras do firewall.|
| O PocketBase está rodando?     | No servidor: `docker ps` ou `systemctl status pocketbase`.      |

**Teste rápido de conectividade (no computador):**
```bash
curl http://92.112.179.111:8090/api/health
# Deve retornar: {"code":200,"message":"API is healthy."}
```

### 6.2 Erro de Banco de Dados Local (Reset do Hive)

Se o app apresentar comportamento estranho (tela branca, crashes), pode ser necessário limpar o banco local:

1. **No tablet:** Configurações → Apps → Jalapão Monitor → **Limpar Dados**.
2. Reabra o app. Ele exibirá a tela de Onboarding novamente.

⚠️ **ATENÇÃO:** Isso apaga **todos os registros locais não sincronizados**. Antes de limpar, tente forçar uma sincronização.

### 6.3 Atualização do App (Nova Versão)

1. Gere o novo APK (`flutter build apk --release`).
2. Transfira para o tablet.
3. Instale **por cima** da versão anterior. O Android perguntará "Deseja atualizar?". Confirme.
4. **Os dados do Hive são preservados** entre atualizações, pois ficam no diretório de dados do app.

⚠️ **Risco:** Se o schema do Hive mudar (novos campos no `Visit`), execute `build_runner` para regenerar o adapter antes do build.

### 6.4 Backup e Recuperação de Dados

**Backup via Hub:**
1. Acesse o Hub Dashboard (`http://92.112.179.111:3000`).
2. Clique em **"Backups"** no header.
3. O modal lista todos os dias com dados. Clique em **"CSV"** para baixar.

**Backup via PocketBase Admin:**
1. Acesse `http://92.112.179.111:8090/_/`.
2. Faça login como admin.
3. Na collection `visits`, use o botão de exportação.

### 6.5 Alterar o IP do Servidor

Se a VPS mudar de IP, é necessário atualizar:

1. **No App Flutter:** Editar `lib/services/sync_service.dart`, linha 9:
   ```dart
   static const String _pbUrl = 'http://NOVO_IP:8090';
   ```
   Depois, rebuildar e reinstalar o APK.

2. **No Hub Dashboard:** Editar `src/lib/data-service.ts`, a URL do PocketBase.

### 6.6 Alterar a Senha do Hub

1. Editar o arquivo `.env` na raiz do projeto `jalapao_monitor_hub`:
   ```
   HUB_PASSWORD=nova_senha_aqui
   ```
2. Reiniciar o serviço Next.js.

---

> **Documento gerado em 11/02/2026 — Jalapão Monitor v2.0**
> Para dúvidas técnicas: rafael.luciano@uft.edu.br | cleiton.milagres@uft.edu.br
