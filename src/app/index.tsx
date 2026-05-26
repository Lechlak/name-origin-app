import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ActivityIndicator, Alert } from 'react-native';
import { Link } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function IndexScreen() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const fetchNameInfo = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const [agifyRes, genderizeRes, nationalizeRes] = await Promise.all([
        fetch(`https://api.agify.io/?name=${name}`),
        fetch(`https://api.genderize.io/?name=${name}`),
        fetch(`https://api.nationalize.io/?name=${name}`),
      ]);

      const agify = await agifyRes.json();
      const genderize = await genderizeRes.json();
      const nationalize = await nationalizeRes.json();

      setResult({
        name: name.trim(),
        age: agify.age,
        gender: genderize.gender,
        nationality: nationalize.country?.[0]?.country_id || 'Unknown',
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch name information.');
    } finally {
      setLoading(false);
    }
  };

  const saveToFavorites = async () => {
    if (!result) return;
    try {
      const savedFavorites = await AsyncStorage.getItem('favorites');
      let favorites = savedFavorites ? JSON.parse(savedFavorites) : [];
      
      // Prevent duplicates
      if (!favorites.some((fav: any) => fav.name.toLowerCase() === result.name.toLowerCase())) {
        favorites.push(result);
        await AsyncStorage.setItem('favorites', JSON.stringify(favorites));
        Alert.alert('Success', 'Saved to favorites!');
      } else {
        Alert.alert('Info', 'This name is already in favorites.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save to favorites.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search a Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter a name"
        value={name}
        onChangeText={setName}
      />
      <Button title="Search" onPress={fetchNameInfo} disabled={loading || !name.trim()} />

      {loading && <ActivityIndicator style={styles.loader} size="large" />}

      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Results for {result.name}:</Text>
          <Text style={styles.resultText}>Predicted Age: {result.age || 'Unknown'}</Text>
          <Text style={styles.resultText}>Predicted Gender: {result.gender || 'Unknown'}</Text>
          <Text style={styles.resultText}>Top Nationality: {result.nationality}</Text>
          
          <View style={styles.buttonContainer}>
            <Button title="Save to Favorites" onPress={saveToFavorites} />
          </View>
        </View>
      )}

      <View style={styles.linkContainer}>
        <Link href="/favorites" style={styles.link}>
          Go to Favorites
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  loader: {
    marginTop: 20,
  },
  resultContainer: {
    marginTop: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    fontSize: 16,
    marginBottom: 5,
  },
  buttonContainer: {
    marginTop: 15,
  },
  linkContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  link: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
