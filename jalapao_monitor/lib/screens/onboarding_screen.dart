import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/visit_provider.dart';
import '../widgets/pax_selector.dart';
import 'dashboard_screen.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _nameController = TextEditingController();
  final _tabletIdController = TextEditingController();
  int _poolCapacity = 6;
  int _bathTimeMinutes = 20;

  @override
  void initState() {
    super.initState();
    // Pre-fill if already configured (in case of re-configuration)
    final provider = context.read<VisitProvider>();
    if (provider.atrativo.isNotEmpty) {
      _nameController.text = provider.atrativo;
      _tabletIdController.text = provider.tabletId;
      _poolCapacity = provider.poolCapacity;
      _bathTimeMinutes = provider.bathTimeMinutes;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _tabletIdController.dispose();
    super.dispose();
  }

  void _save() {
    if (_nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Digite o nome do atrativo'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }
    if (_tabletIdController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Digite o ID deste Tablet'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }
    if (_poolCapacity == 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Selecione a capacidade da piscina'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    final provider = context.read<VisitProvider>();
    provider.saveConfig(
      atrativo: _nameController.text.trim(),
      tabletId: _tabletIdController.text.trim(),
      poolCapacity: _poolCapacity,
      bathTimeMinutes: _bathTimeMinutes,
    );

    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const DashboardScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0D1117),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 48, vertical: 24),
            child: Column(
              children: [
                // Logo / Title
                const Icon(
                  Icons.water,
                  size: 80,
                  color: Color(0xFF58A6FF),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Jalapão Monitor',
                  style: TextStyle(
                    fontSize: 36,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                    letterSpacing: -1,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Configuração Inicial',
                  style: TextStyle(
                    fontSize: 18,
                    color: Colors.grey.shade500,
                  ),
                ),
                const SizedBox(height: 48),

                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // ── Name Field ─────────────────────────────
                    Expanded(
                      flex: 2,
                      child: _buildSection(
                        icon: Icons.location_on,
                        title: 'NOME DO ATRATIVO',
                        child: TextField(
                          controller: _nameController,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 22,
                          ),
                          decoration: InputDecoration(
                            hintText: 'Ex: Fervedouro do Ceiça',
                            hintStyle: TextStyle(color: Colors.grey.shade600),
                            filled: true,
                            fillColor: const Color(0xFF161B22),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(16),
                              borderSide:
                                  BorderSide(color: Colors.grey.shade800),
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 24),
                    // ── Tablet ID Field ────────────────────────
                    Expanded(
                      flex: 1,
                      child: _buildSection(
                        icon: Icons.tablet_android,
                        title: 'ID DO TABLET',
                        child: TextField(
                          controller: _tabletIdController,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 22,
                          ),
                          decoration: InputDecoration(
                            hintText: 'Ex: TAB-01',
                            hintStyle: TextStyle(color: Colors.grey.shade600),
                            filled: true,
                            fillColor: const Color(0xFF161B22),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(16),
                              borderSide:
                                  BorderSide(color: Colors.grey.shade800),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 40),

                // ── Pool Capacity ──────────────────────────
                _buildSection(
                  icon: Icons.pool,
                  title: 'CAPACIDADE DA PISCINA',
                  child: PaxSelector(
                    selectedCount: _poolCapacity,
                    activeColor: const Color(0xFF58A6FF),
                    label: 'Capacidade Máxima',
                    onChanged: (v) => setState(() => _poolCapacity = v),
                  ),
                ),
                const SizedBox(height: 40),

                // ── Bath Time ──────────────────────────────
                _buildSection(
                  icon: Icons.timer,
                  title: 'TEMPO DE BANHO',
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [15, 20, 30].map((mins) {
                      final bool selected = _bathTimeMinutes == mins;
                      return Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 8),
                        child: GestureDetector(
                          onTap: () => setState(() => _bathTimeMinutes = mins),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            width: 110,
                            height: 80,
                            decoration: BoxDecoration(
                              color: selected
                                  ? const Color(0xFF58A6FF)
                                  : const Color(0xFF161B22),
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(
                                color: selected
                                    ? const Color(0xFF58A6FF)
                                    : Colors.grey.shade700,
                                width: selected ? 2.5 : 1,
                              ),
                              boxShadow: selected
                                  ? [
                                      BoxShadow(
                                        color: const Color(0xFF58A6FF)
                                            .withValues(alpha: 0.3),
                                        blurRadius: 12,
                                      )
                                    ]
                                  : [],
                            ),
                            alignment: Alignment.center,
                            child: Text(
                              '${mins}min',
                              style: TextStyle(
                                fontSize: 26,
                                fontWeight: FontWeight.w800,
                                color: selected
                                    ? Colors.white
                                    : Colors.grey.shade400,
                              ),
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ),
                const SizedBox(height: 48),

                // ── Save Button ────────────────────────────
                SizedBox(
                  width: 320,
                  height: 64,
                  child: ElevatedButton.icon(
                    onPressed: _save,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF238636),
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                      elevation: 4,
                    ),
                    icon: const Icon(Icons.check_circle, size: 28),
                    label: const Text(
                      'SALVAR E INICIAR',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSection({
    required IconData icon,
    required String title,
    required Widget child,
  }) {
    return Container(
      width: double.infinity,
      constraints: const BoxConstraints(maxWidth: 800),
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: const Color(0xFF161B22),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.grey.shade800),
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: const Color(0xFF58A6FF), size: 24),
              const SizedBox(width: 8),
              Text(
                title,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: Colors.grey.shade400,
                  letterSpacing: 1.5,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          child,
        ],
      ),
    );
  }
}
