import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadFavorites();
    }
  }, [isFocused]);

  const loadFavorites = async () => {
    try {
      const savedFavorites = await AsyncStorage.getItem('favorites');
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load favorites.');
    }
  };

  const removeFavorite = async (nameToRemove: string) => {
    try {
      const updatedFavorites = favorites.filter((fav) => fav.name !== nameToRemove);
      setFavorites(updatedFavorites);
      await AsyncStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to remove from favorites.');
    }
  };

  const clearFavorites = async () => {
    try {
      setFavorites([]);
      await AsyncStorage.removeItem('favorites');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to clear favorites.');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.favoriteItem}>
      <View style={styles.favoriteInfo}>
        <Text style={styles.favoriteName}>{item.name}</Text>
        <Text>Age: {item.age || 'Unknown'}</Text>
        <Text>Gender: {item.gender || 'Unknown'}</Text>
        <Text>Nationality: {item.nationality}</Text>
      </View>
      <View style={styles.removeButton}>
        <Button title="Remove" color="red" onPress={() => removeFavorite(item.name)} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <Text style={styles.emptyText}>No favorites saved yet.</Text>
      ) : (
        <>
          <FlatList
            data={favorites}
            keyExtractor={(item, index) => `${item.name}-${index}`}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
          />
          <View style={styles.clearButtonContainer}>
             <Button title="Clear All Favorites" color="red" onPress={clearFavorites} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContainer: {
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  favoriteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  favoriteInfo: {
    flex: 1,
  },
  favoriteName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  removeButton: {
    marginLeft: 10,
  },
  clearButtonContainer: {
    padding: 20,
    paddingTop: 0,
  }
});
