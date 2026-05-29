import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function IndexScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const fetchNameInfo = async () => {
    if (!firstName.trim() && !lastName.trim()) {
      Alert.alert('Error', 'Please enter at least a first name or a last name.');
      return;
    }
    
    setLoading(true);
    setResult(null);
    try {
      let firstData: any = null;
      let lastData: any = null;

      if (firstName.trim()) {
        const [agifyRes, genderizeRes, nationalizeRes] = await Promise.all([
          fetch(`https://api.agify.io/?name=${firstName}`),
          fetch(`https://api.genderize.io/?name=${firstName}`),
          fetch(`https://api.nationalize.io/?name=${firstName}`),
        ]);

        const agify = await agifyRes.json();
        const genderize = await genderizeRes.json();
        const nationalize = await nationalizeRes.json();

        firstData = {
          name: firstName.trim(),
          age: agify.age,
          gender: genderize.gender,
          genderProbability: genderize.probability ? (genderize.probability * 100).toFixed(1) : null,
          nationality: nationalize.country?.[0]?.country_id,
          nationalityProbability: nationalize.country?.[0]?.probability ? (nationalize.country[0].probability * 100).toFixed(1) : null,
        };
      }

      if (lastName.trim()) {
        const nationalizeRes = await fetch(`https://api.nationalize.io/?name=${lastName}`);
        const nationalize = await nationalizeRes.json();
        
        lastData = {
          name: lastName.trim(),
          nationality: nationalize.country?.[0]?.country_id,
          nationalityProbability: nationalize.country?.[0]?.probability ? (nationalize.country[0].probability * 100).toFixed(1) : null,
        };
      }

      setResult({
        firstName: firstData,
        lastName: lastData,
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
      
      const isDuplicate = favorites.some((fav: any) => {
        const matchFirst = fav.firstName?.name?.toLowerCase() === result.firstName?.name?.toLowerCase();
        const matchLast = fav.lastName?.name?.toLowerCase() === result.lastName?.name?.toLowerCase();
        return matchFirst && matchLast;
      });

      if (!isDuplicate) {
        favorites.push(result);
        await AsyncStorage.setItem('favorites', JSON.stringify(favorites));
        Alert.alert('Success', 'Saved to favorites!');
      } else {
        Alert.alert('Info', 'This combination is already in favorites.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save to favorites.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Search Name Origins</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Enter First Name"
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder="Enter Last Name"
        value={lastName}
        onChangeText={setLastName}
      />
      <Button title="Search" onPress={fetchNameInfo} disabled={loading || (!firstName.trim() && !lastName.trim())} />

      {loading && <ActivityIndicator style={styles.loader} size="large" />}

      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Results:</Text>
          
          {result.firstName && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>First Name: {result.firstName.name}</Text>
              <Text style={styles.resultText}>Predicted Age: {result.firstName.age || 'Unknown'}</Text>
              <Text style={styles.resultText}>
                Predicted Gender: {result.firstName.gender || 'Unknown'} 
                {result.firstName.genderProbability && ` (${result.firstName.genderProbability}%)`}
              </Text>
              <Text style={styles.resultText}>
                Top Origin/Nationality: {result.firstName.nationality || 'Unknown'}
                {result.firstName.nationalityProbability && ` (${result.firstName.nationalityProbability}%)`}
              </Text>
            </View>
          )}

          {result.lastName && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Last Name: {result.lastName.name}</Text>
              <Text style={styles.resultText}>
                Top Origin/Nationality: {result.lastName.nationality || 'Unknown'}
                {result.lastName.nationalityProbability && ` (${result.lastName.nationalityProbability}%)`}
              </Text>
            </View>
          )}
          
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
    </ScrollView>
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
  section: {
    marginTop: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  resultText: {
    fontSize: 15,
    marginBottom: 5,
  },
  buttonContainer: {
    marginTop: 20,
  },
  linkContainer: {
    marginTop: 30,
    marginBottom: 50,
    alignItems: 'center',
  },
  link: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
