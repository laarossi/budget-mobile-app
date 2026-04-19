import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { Plus, Bell, Trash2, AlertTriangle, Clock } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { alertService, AlertResponse } from '@/services/alert.service';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { AlertModal } from '@/components/alert-modal';
import { Card } from '@/components/ui/card';
import { NotFound } from '@/components/ui/not-found';

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState<AlertResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  const { wrapApiCall } = useApiWrapper();
  const tintColor = useThemeColor({}, 'tint');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const errorColor = useThemeColor({}, 'expense');

  const fetchAlerts = useCallback(async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);

    const result = await wrapApiCall(
      () => alertService.getAlerts(),
      'Fetch Alerts Error'
    );

    if (result) {
      setAlerts(result.data);
    }
    
    setLoading(false);
    setRefreshing(false);
  }, [wrapApiCall]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleDeleteAlert = async (id: string) => {
    const success = await wrapApiCall(
      () => alertService.deleteAlert(id),
      'Delete Alert Error'
    );

    if (success) {
      setAlerts(prev => prev.filter(a => a.id !== id));
    }
  };

  const getTargetLabel = (alert: AlertResponse) => {
    if (alert.budgetId) return 'Budget';
    if (alert.debtId) return 'Debt';
    if (alert.savingGoalId) return 'Saving Goal';
    if (alert.bankAccountId) return 'Bank Account';
    return 'General';
  };

  const renderAlertItem = (alert: AlertResponse) => (
    <Card key={alert.id} style={styles.alertCard}>
      <View style={styles.alertHeader}>
        <View style={styles.alertTitleContainer}>
          <View style={[styles.iconContainer, { backgroundColor: tintColor + '15' }]}>
            <Bell size={20} color={tintColor} />
          </View>
          <View>
            <ThemedText style={styles.alertName}>{alert.name}</ThemedText>
            <ThemedText type="secondary" style={styles.alertTarget}>
              {getTargetLabel(alert)} • Threshold: ${alert.threshold.toLocaleString()}
            </ThemedText>
          </View>
        </View>
        <TouchableOpacity 
          onPress={() => handleDeleteAlert(alert.id)}
          style={styles.deleteButton}
        >
          <Trash2 size={18} color={errorColor} />
        </TouchableOpacity>
      </View>
      
      {alert.lastTriggeredAt && (
        <View style={styles.alertFooter}>
          <Clock size={12} color={secondaryTextColor} />
          <ThemedText style={styles.lastTriggered}>
            Last triggered: {new Date(alert.lastTriggeredAt).toLocaleDateString()}
          </ThemedText>
        </View>
      )}
    </Card>
  );

  return (
    <ThemedView style={styles.container}>
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      ) : alerts.length > 0 ? (
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => fetchAlerts(true)} tintColor={tintColor} />
          }
        >
          <View style={styles.header}>
            <View>
              <ThemedText type="subtitle">Your Alerts</ThemedText>
              <ThemedText type="secondary">Manage your financial notifications</ThemedText>
            </View>
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <View style={[styles.addIconSmall, { backgroundColor: tintColor }]}>
                <Plus size={20} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>
          
          {alerts.map(renderAlertItem)}
          
          <View style={{ height: 100 }} />
        </ScrollView>
      ) : (
        <NotFound
          title="No Alerts Set"
          description="You haven't created any alerts yet. Create one to stay on top of your budget and goals."
          icon={<Bell size={48} color={useThemeColor({}, 'textSecondary')} />}
          actionTitle="Create First Alert"
          onAction={() => setModalVisible(true)}
        />
      )}

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: tintColor }]}
        onPress={() => setModalVisible(true)}
      >
        <Plus color="#FFF" size={24} />
      </TouchableOpacity>

      <AlertModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)}
        onSuccess={() => fetchAlerts()}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  addIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertCard: {
    marginBottom: 15,
    padding: 15,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  alertTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertName: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
  alertTarget: {
    fontSize: 13,
    marginTop: 2,
  },
  deleteButton: {
    padding: 5,
  },
  alertFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  lastTriggered: {
    fontSize: 11,
    marginLeft: 5,
    opacity: 0.6,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  }
});
