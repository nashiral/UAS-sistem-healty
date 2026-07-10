import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { useAuthStore } from '../store/store';
import { API_URL } from '../config';

export default function DashboardScreen({ navigation }: any) {
  const { token, logout, username } = useAuthStore();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchReports();
    });
    return unsubscribe;
  }, [navigation]);

  const deleteReport = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/api/reports/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDesc}>{item.description}</Text>
      <Text style={styles.cardDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
      <TouchableOpacity style={styles.deleteButton} onPress={() => deleteReport(item.id)} accessibilityLabel="deleteButton">
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Hello, {username}</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutButton} accessibilityLabel="logoutButton">
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.emptyText}>No reports found.</Text>}
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AddReport')}
        accessibilityLabel="addReportFab"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff', elevation: 2 },
  headerText: { fontSize: 18, fontWeight: 'bold' },
  logoutButton: {},
  logoutText: { color: 'red', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, margin: 10, borderRadius: 10, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  cardDesc: { marginTop: 5, color: '#666' },
  cardDate: { marginTop: 10, fontSize: 12, color: '#aaa' },
  deleteButton: { marginTop: 10, alignSelf: 'flex-end' },
  deleteText: { color: 'red' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#888' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#007bff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  fabText: { color: '#fff', fontSize: 30, fontWeight: 'bold' },
});
