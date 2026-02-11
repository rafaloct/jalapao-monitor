import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'history_screen.dart';
import '../models/visit.dart';
import '../providers/visit_provider.dart';
import '../widgets/pax_selector.dart';
import '../theme/jalapao_theme.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  Timer? _tickTimer;

  @override
  void initState() {
    super.initState();
    _tickTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _tickTimer?.cancel();
    super.dispose();
  }

  // ── Add to Queue Dialog ──────────────────────────────
  void _showAddToQueueDialog() {
    int selected = 0;
    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => Dialog(
          backgroundColor: JalapaoTheme.background,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'CHEGADA DE GRUPO',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.displayMedium?.copyWith(
                    color: JalapaoTheme.primary,
                  ),
                ),
                const SizedBox(height: 24),
                PaxSelector(
                  selectedCount: selected,
                  activeColor: JalapaoTheme.primary,
                  label: 'Quantas Pessoas?',
                  onChanged: (v) => setDialogState(() => selected = v),
                ),
                const SizedBox(height: 24),
                Row(
                  children: [
                    Expanded(
                      child: TextButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'CANCELAR',
                          style: TextStyle(
                            color: JalapaoTheme.textSync.withOpacity(0.6),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: selected > 0
                            ? () {
                                context.read<VisitProvider>().addToQueue(selected);
                                Navigator.pop(ctx);
                              }
                            : null,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: JalapaoTheme.primary,
                        ),
                        child: const Text('CONFIRMAR FILA'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ── Move to Water Dialog ─────────────────────────────
  void _showMoveToWaterDialog(Visit visit) {
    final provider = context.read<VisitProvider>();
    final int maxAllowed = provider.poolCapacity - provider.currentOccupancy;
    final bool isOverCapacity = maxAllowed < 0;
    int selected = 0;
    final int maxSelectable = visit.paxQty;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => Dialog(
          backgroundColor: JalapaoTheme.background,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'ENTRAR NO FERVEDOURO',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.displayMedium?.copyWith(
                    color: JalapaoTheme.secondary,
                  ),
                ),
                const SizedBox(height: 8),
                isOverCapacity
                    ? Text(
                        '⚠️ Piscina Lotada! (${maxAllowed.abs()} acima)',
                        style: TextStyle(
                          fontSize: 14,
                          color: JalapaoTheme.error,
                          fontWeight: FontWeight.bold,
                        ),
                      )
                    : Text(
                        'Vagas disponíveis: $maxAllowed',
                        style: TextStyle(
                          fontSize: 14,
                          color: JalapaoTheme.textSync.withOpacity(0.7),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                const SizedBox(height: 24),
                PaxSelector(
                  maxPax: maxSelectable,
                  selectedCount: selected,
                  activeColor: JalapaoTheme.secondary,
                  label: 'Mergulhando',
                  onChanged: (v) => setDialogState(() => selected = v),
                ),
                const SizedBox(height: 24),
                Row(
                  children: [
                    Expanded(
                      child: TextButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'CANCELAR',
                          style: TextStyle(
                            color: JalapaoTheme.textSync.withOpacity(0.6),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: selected > 0
                            ? () {
                                provider.moveToWater(visit, selected);
                                Navigator.pop(ctx);
                              }
                            : null,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: JalapaoTheme.secondary,
                        ),
                        child: const Text('ENTRAR NA ÁGUA'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ── Release Dialog ───────────────────────────────────
  void _showReleaseDialog(Visit visit) {
    int selected = 0;
    if (visit.paxQty == 1) {
      context.read<VisitProvider>().release(visit);
      return;
    }

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => Dialog(
          backgroundColor: JalapaoTheme.background,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'SAÍDA DO BANHO',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.displayMedium?.copyWith(
                    color: Colors.green[700],
                  ),
                ),
                const SizedBox(height: 24),
                PaxSelector(
                  maxPax: visit.paxQty,
                  selectedCount: selected,
                  activeColor: const Color(0xFF2E7D32),
                  label: 'Saindo...',
                  onChanged: (v) => setDialogState(() => selected = v),
                ),
                const SizedBox(height: 24),
                Row(
                  children: [
                    Expanded(
                      child: TextButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'CANCELAR',
                          style: TextStyle(
                            color: JalapaoTheme.textSync.withOpacity(0.6),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: selected > 0
                            ? () {
                                context.read<VisitProvider>().releasePartially(visit, selected);
                                Navigator.pop(ctx);
                              }
                            : null,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF2E7D32),
                        ),
                        child: const Text('CONFIRMAR SAÍDA'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  String _elapsed(DateTime from) {
    final diff = DateTime.now().difference(from);
    if (diff.inHours > 0) return '${diff.inHours}h ${diff.inMinutes % 60}min';
    return '${diff.inMinutes}min';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: JalapaoTheme.background,
      body: SafeArea(
        child: Consumer<VisitProvider>(
          builder: (context, provider, _) {
            return Column(
              children: [
                _buildHeader(provider),
                Expanded(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // ── Left: Queue Column (Terra) ─────
                      Expanded(
                        child: Container(
                          decoration: BoxDecoration(
                            border: Border(
                              right: BorderSide(
                                color: JalapaoTheme.primary.withOpacity(0.1),
                                width: 2,
                              ),
                            ),
                          ),
                          child: _buildQueueColumn(provider),
                        ),
                      ),
                      // ── Right: Water Column (Fervedouro) 
                      Expanded(child: _buildWaterColumn(provider)),
                    ],
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _buildHeader(VisitProvider provider) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
      decoration: BoxDecoration(
        color: JalapaoTheme.background,
        boxShadow: [
          BoxShadow(
            color: JalapaoTheme.textSync.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: JalapaoTheme.primary.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Text(
              '👤',
              style: TextStyle(fontSize: 24),
            ),
          ),
          const SizedBox(width: 16),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                provider.atrativo.toUpperCase(),
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w900,
                  color: JalapaoTheme.textSync,
                  letterSpacing: 1.2,
                ),
              ),
              Row(
                children: [
                  Icon(Icons.timer, size: 14, color: JalapaoTheme.secondary),
                  const SizedBox(width: 4),
                  Text(
                    'Ciclo de Banho: ${provider.bathTimeMinutes}min',
                    style: TextStyle(
                      fontSize: 14,
                      color: JalapaoTheme.textSync.withOpacity(0.7),
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ],
          ),
          const Spacer(),
          IconButton(
            onPressed: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const HistoryScreen())),
            icon: const Icon(Icons.history, color: JalapaoTheme.primary),
            tooltip: 'Histórico',
          ),
          const SizedBox(width: 8),
          IconButton(
            onPressed: () => provider.forceSync(),
            icon: const Icon(Icons.cloud_sync, color: JalapaoTheme.secondary),
            tooltip: 'Sincronizar',
          ),
        ],
      ),
    );
  }

  Widget _buildQueueColumn(VisitProvider provider) {
    final queue = provider.queueVisits;

    return Column(
      children: [
        Container(
          padding: const EdgeInsets.all(24),
          child: Row(
            children: [
              Text(
                'FILA DE ESPERA',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w900,
                  color: JalapaoTheme.primary,
                  letterSpacing: 1.5,
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: JalapaoTheme.primary.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '${queue.length} GRUPOS',
                  style: const TextStyle(
                    color: JalapaoTheme.primary,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: queue.isEmpty
              ? _buildEmptyState('Fila Vazia', 'Ninguém esperando na terra firme.', JalapaoTheme.primary)
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 24),
                  itemCount: queue.length,
                  itemBuilder: (context, index) => _buildQueueCard(queue[index], provider),
                ),
        ),
        Padding(
          padding: const EdgeInsets.all(24),
          child: SizedBox(
            width: double.infinity,
            height: 64,
            child: ElevatedButton.icon(
              onPressed: _showAddToQueueDialog,
              style: ElevatedButton.styleFrom(
                backgroundColor: JalapaoTheme.primary,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                elevation: 8,
                shadowColor: JalapaoTheme.primary.withOpacity(0.4),
              ),
              icon: const Icon(Icons.add, size: 32),
              label: const Text('NOVO GRUPO', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildQueueCard(Visit visit, VisitProvider provider) {
    return GestureDetector(
      onTap: () => _showMoveToWaterDialog(visit),
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: JalapaoTheme.cardQueue, // Cor de Adobe/Creme
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: JalapaoTheme.textSync.withOpacity(0.05),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Expanded(
              child: Wrap(
                spacing: -8, // Slight overlap for "herd" effect
                runSpacing: 4,
                children: List.generate(
                  visit.paxQty,
                  (_) => Text(
                    '👤',
                    style: TextStyle(
                      fontSize: 24,
                      color: JalapaoTheme.textSync.withOpacity(0.8),
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '${visit.paxQty} PAX',
                  style: const TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w900,
                    color: JalapaoTheme.textSync,
                  ),
                ),
                Text(
                  '${_elapsed(visit.arrivalTime)} de espera',
                  style: TextStyle(
                    fontSize: 14,
                    color: JalapaoTheme.textSync.withOpacity(0.6),
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
            const SizedBox(width: 12),
            IconButton(
              onPressed: () => provider.removeFromQueue(visit),
              icon: Icon(Icons.close, color: JalapaoTheme.error.withOpacity(0.5)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWaterColumn(VisitProvider provider) {
    final water = provider.waterVisits;
    final int occ = provider.currentOccupancy;
    final int cap = provider.poolCapacity;
    final double ratio = cap > 0 ? (occ / cap).clamp(0.0, 1.0) : 0;

    return Container(
      color: JalapaoTheme.secondary.withOpacity(0.05), // Fundo azulado suave
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            child: Row(
              children: [
                Text(
                  'NA ÁGUA',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                    color: JalapaoTheme.secondary,
                    letterSpacing: 1.5,
                  ),
                ),
                const Spacer(),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      '$occ / $cap',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w900,
                        color: ratio >= 1.0 ? JalapaoTheme.error : JalapaoTheme.secondary,
                      ),
                    ),
                    SizedBox(
                      width: 100,
                      child: LinearProgressIndicator(
                        value: ratio,
                        backgroundColor: JalapaoTheme.secondary.withOpacity(0.2),
                        valueColor: AlwaysStoppedAnimation(
                            ratio >= 1.0 ? JalapaoTheme.error : JalapaoTheme.secondary),
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          Expanded(
            child: water.isEmpty
                ? _buildEmptyState('Fervedouro Vazio', 'Águas calmas e cristalinas.', JalapaoTheme.secondary)
                : ListView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 24),
                    itemCount: water.length,
                    itemBuilder: (context, index) => _buildWaterCard(water[index], provider),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildWaterCard(Visit visit, VisitProvider provider) {
    final timer = _getTimerInfo(visit, provider.bathTimeMinutes);

    return GestureDetector(
      onTap: () => _showReleaseDialog(visit),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: JalapaoTheme.cardWater, // Azul Turquesa
          borderRadius: BorderRadius.circular(20),
          border: timer.isExpired
              ? Border.all(color: JalapaoTheme.error, width: 3)
              : Border.all(color: Colors.transparent, width: 0),
          boxShadow: [
            BoxShadow(
              color: JalapaoTheme.secondary.withOpacity(0.1),
              blurRadius: 12,
              offset: const Offset(0, 6),
            ),
          ],
        ),
        child: Row(
          children: [
            Expanded(
              child: Wrap(
                spacing: -8,
                runSpacing: 4,
                children: List.generate(
                  visit.paxQty,
                  (_) => const Text(
                    '👤',
                    style: TextStyle(
                      fontSize: 24,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                  decoration: BoxDecoration(
                    color: timer.color.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    timer.label, // Timer
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w900,
                      color: timer.color == Colors.red ? JalapaoTheme.error : JalapaoTheme.textSync,
                    ),
                  ),
                ),
                Text(
                  'misto quente',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: JalapaoTheme.textSync.withOpacity(0.5),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState(String title, String subtitle, Color color) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.eco, size: 64, color: color.withOpacity(0.3)),
          const SizedBox(height: 16),
          Text(
            title,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: color.withOpacity(0.6),
            ),
          ),
          Text(
            subtitle,
            style: TextStyle(
              fontSize: 14,
              color: JalapaoTheme.textSync.withOpacity(0.4),
            ),
          ),
        ],
      ),
    );
  }

  _TimerInfo _getTimerInfo(Visit visit, int bathMinutes) {
    if (visit.entryTime == null) {
      return _TimerInfo(remaining: Duration.zero, color: Colors.green, label: '--:--', isExpired: false);
    }
    final elapsed = DateTime.now().difference(visit.entryTime!);
    final total = Duration(minutes: bathMinutes);
    final remaining = total - elapsed;

    if (remaining.isNegative) {
      final over = elapsed - total;
      return _TimerInfo(
        remaining: remaining,
        color: JalapaoTheme.error,
        label: '+${over.inMinutes}:${(over.inSeconds % 60).toString().padLeft(2, '0')}',
        isExpired: true,
      );
    } else {
      return _TimerInfo(
        remaining: remaining,
        color: JalapaoTheme.textSync,
        label: '${remaining.inMinutes}:${(remaining.inSeconds % 60).toString().padLeft(2, '0')}',
        isExpired: false,
      );
    }
  }
}

class _TimerInfo {
  final Duration remaining;
  final Color color;
  final String label;
  final bool isExpired;

  _TimerInfo({required this.remaining, required this.color, required this.label, required this.isExpired});
}
