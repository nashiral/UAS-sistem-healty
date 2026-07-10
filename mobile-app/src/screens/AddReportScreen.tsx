import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../store/store';
import { API_URL } from '../config';

export default function AddReportScreen({ navigation }: any) {
  const { token } = useAuthStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<any>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission to access location was denied');
      return;
    }

    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
  };

  const takePhoto = async () => {
    let { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission to access camera was denied');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const submitReport = async () => {
    if (!title || !description) {
      Alert.alert('Error', 'Title and description are required');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/reports`, {
        title,
        description,
        latitude: location?.latitude,
        longitude: location?.longitude,
        photo_url: photo,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Alert.alert('Success', 'Report submitted successfully');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Enter title" testID="titleInput" />

      <Text style={styles.label}>Description</Text>
      <TextInput 
        style={[styles.input, styles.textArea]} 
        value={description} 
        onChangeText={setDescription} 
        placeholder="Enter description" 
        multiline 
        numberOfLines={4} 
        testID="descInput"
      />

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.actionButton} onPress={getLocation}>
          <Text style={styles.actionText}>Get Location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
          <Text style={styles.actionText}>Take Photo</Text>
        </TouchableOpacity>
      </View>

      {location && (
        <Text style={styles.infoText}>Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</Text>
      )}

      {photo && (
        <Image source={{ uri: photo }} style={styles.previewImage} />
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
      ) : (
        <TouchableOpacity style={styles.submitButton} onPress={submitReport} accessibilityLabel="submitButton">
          <Text style={styles.submitText}>Submit Report</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#333' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  textArea: { height: 100, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  actionButton: { backgroundColor: '#17a2b8', padding: 12, borderRadius: 8, flex: 0.48, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: 'bold' },
  infoText: { marginBottom: 10, color: '#666', fontStyle: 'italic' },
  previewImage: { width: '100%', height: 200, borderRadius: 10, marginBottom: 15, resizeMode: 'cover' },
  submitButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 40 },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
