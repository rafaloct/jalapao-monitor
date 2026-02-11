import 'package:flutter/material.dart';
import '../theme/jalapao_theme.dart';

class PaxSelector extends StatelessWidget {
  final int maxPax;
  final int selectedCount;
  final ValueChanged<int> onChanged;
  final Color activeColor;
  final String label;

  const PaxSelector({
    super.key,
    this.maxPax = 15,
    required this.selectedCount,
    required this.onChanged,
    this.activeColor = JalapaoTheme.primary,
    this.label = 'Pessoas',
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        // Big number display
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 200),
          transitionBuilder: (child, anim) =>
              ScaleTransition(scale: anim, child: child),
          child: Text(
            '$selectedCount',
            key: ValueKey(selectedCount),
            style: Theme.of(context).textTheme.displayLarge?.copyWith(
              fontSize: 72,
              color: selectedCount > 0 ? activeColor : JalapaoTheme.textSync.withOpacity(0.5),
            ),
          ),
        ),
        Text(
          label,
          style: Theme.of(context).textTheme.bodyLarge?.copyWith(
            color: JalapaoTheme.textSync.withOpacity(0.7),
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 20),
        // Person grid
        _buildPersonGrid(),
      ],
    );
  }

  Widget _buildPersonGrid() {
    final int cols = 5;
    final int rows = (maxPax / cols).ceil();

    return LayoutBuilder(
      builder: (context, constraints) {
        final double itemSize =
            ((constraints.maxWidth - (cols - 1) * 8) / cols).clamp(48.0, 72.0);

        // Capybara Icon Logic
        return Column(
          children: List.generate(rows, (row) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 8.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(cols, (col) {
                  final int index = row * cols + col + 1;
                  if (index > maxPax) return SizedBox(width: itemSize);

                  final bool isSelected = index <= selectedCount;

                  return GestureDetector(
                    onTap: () {
                      if (selectedCount == index) {
                        onChanged(0);
                      } else {
                        onChanged(index);
                      }
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 150),
                      width: itemSize,
                      height: itemSize,
                      margin: const EdgeInsets.symmetric(horizontal: 4),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? activeColor.withOpacity(0.2)
                            : Colors.white.withOpacity(0.5),
                        borderRadius: BorderRadius.circular(16), // Rústico/Adobe
                        border: Border.all(
                          color: isSelected
                              ? activeColor
                              : JalapaoTheme.textSync.withOpacity(0.2),
                          width: isSelected ? 3.0 : 1.5,
                        ),
                      ),
                      padding: const EdgeInsets.all(8),
                      child: Center(
                        child: Text(
                          '👤',
                          style: TextStyle(
                            fontSize: itemSize * 0.6,
                            color: isSelected ? activeColor : JalapaoTheme.textSync.withOpacity(0.4),
                          ),
                        ),
                      ),
                    ),
                  );
                }),
              ),
            );
          }),
        );
      },
    );
  }
}
