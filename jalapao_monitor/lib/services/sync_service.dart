import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:hive/hive.dart';
import 'package:pocketbase/pocketbase.dart';
import '../models/visit.dart';

class SyncService {
  static const String _pbUrl = 'http://92.112.179.111:8090';

  final PocketBase _pb = PocketBase(_pbUrl);
  final Box<Visit> _visitsBox;
  Timer? _timer;
  bool _isSyncing = false;

  SyncService(this._visitsBox);

  void startPeriodicSync() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => syncAll());
    // Also do an immediate sync attempt
    syncAll();
  }

  void stopSync() {
    _timer?.cancel();
    _timer = null;
  }

  Future<void> syncAll() async {
    if (_isSyncing) return;

    _isSyncing = true;

    try {
      // Check connectivity safely
      try {
        final connectivityResult = await Connectivity().checkConnectivity();
        if (connectivityResult.contains(ConnectivityResult.none)) return;
      } catch (e) {
        debugPrint('Connectivity check failed: $e');
        return; // Assume offline if check fails
      }

      final unsyncedVisits =
          _visitsBox.values.where((v) => !v.isSynced).toList();

      for (var visit in unsyncedVisits) {
        try {
          // PocketBase ID limit: 15 chars.
          // If we have an old UUID (> 15 chars), we sanitize it and migrate Hive.
          if (visit.id.length > 15) {
            final oldId = visit.id;
            final newId = oldId.replaceAll('-', '').substring(0, 15);

            // 1. Delete old record FIRST to free the HiveObject instance
            await _visitsBox.delete(oldId);

            // 2. Update the object
            visit.id = newId;
            if (visit.groupId.length > 15) {
              visit.groupId = visit.groupId.replaceAll('-', '').substring(0, 15);
            }

            // 3. Put back with the new key
            await _visitsBox.put(newId, visit);
          } else if (visit.groupId.length > 15) {
            // Handle case where ID is fine but GroupID is old UUID
            visit.groupId = visit.groupId.replaceAll('-', '').substring(0, 15);
            await visit.save();
          }

          // Try to update existing record first, create if not found
          try {
            await _pb
                .collection('visits')
                .update(visit.id, body: visit.toJson());
          } on ClientException catch (e) {
            if (e.statusCode == 404) {
              await _pb.collection('visits').create(body: visit.toJson());
            } else {
              rethrow;
            }
          }
          visit.isSynced = true;
          await visit.save();
        } catch (e) {
          // Silently skip this record, will retry on next cycle
          debugPrint('Sync failed for visit ${visit.id}: $e');
        }
      }
    } catch (e) {
      debugPrint('General sync error: $e');
    } finally {
      _isSyncing = false;
    }
  }

  void dispose() {
    stopSync();
  }
}
