import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, Button, Alert, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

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

  const removeFavorite = async (timestampToRemove: number) => {
    try {
      const updatedFavorites = favorites.filter((fav) => fav.timestamp !== timestampToRemove);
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

  const renderItem = ({ item }: { item: any }) => {
    const displayName = [item.firstName?.name, item.lastName?.name].filter(Boolean).join(' ');

    return (
      <View style={styles.favoriteItem}>
        <View style={styles.favoriteInfo}>
          <View style={styles.row}>
             <Ionicons name="person" size={22} color="#333" style={styles.icon} />
             <Text style={styles.favoriteName}>{displayName}</Text>
          </View>

          {item.firstName && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>First Name: {item.firstName.name}</Text>
              <View style={styles.rowSmall}>
                 <Ionicons name="calendar-outline" size={16} color="#555" style={styles.iconSmall} />
                 <Text style={styles.infoText}>Age: {item.firstName.age || 'Unknown'}</Text>
              </View>
              <View style={styles.rowSmall}>
                 <Ionicons name="male-female-outline" size={16} color="#555" style={styles.iconSmall} />
                 <Text style={styles.infoText}>
                   Gender: {item.firstName.gender || 'Unknown'}
                   {item.firstName.genderProbability && ` (${item.firstName.genderProbability}%)`}
                 </Text>
              </View>
              <View style={styles.rowSmall}>
                 <Ionicons name="globe-outline" size={16} color="#555" style={styles.iconSmall} />
                 <Text style={styles.infoText}>
                   Origin: {item.firstName.nationality || 'Unknown'}
                   {item.firstName.nationalityProbability && ` (${item.firstName.nationalityProbability}%)`}
                 </Text>
              </View>
            </View>
          )}

          {item.lastName && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Last Name: {item.lastName.name}</Text>
              <View style={styles.rowSmall}>
                 <Ionicons name="globe-outline" size={16} color="#555" style={styles.iconSmall} />
                 <Text style={styles.infoText}>
                   Origin: {item.lastName.nationality || 'Unknown'}
                   {item.lastName.nationalityProbability && ` (${item.lastName.nationalityProbability}%)`}
                 </Text>
              </View>
            </View>
          )}
        </View>
        <View style={styles.removeButton}>
          <TouchableOpacity onPress={() => removeFavorite(item.timestamp)} style={styles.iconButtonDanger}>
             <Ionicons name="trash-outline" size={18} color="#fff" style={styles.buttonIcon} />
             <Text style={styles.buttonTextDanger}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <Text style={styles.emptyText}>No favorites saved yet.</Text>
      ) : (
        <>
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.timestamp.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
          />
          <View style={styles.clearButtonContainer}>
             <TouchableOpacity style={styles.iconButtonDangerBlock} onPress={clearFavorites}>
                <Ionicons name="trash-bin-outline" size={20} color="#fff" style={styles.buttonIcon} />
                <Text style={styles.buttonTextDangerBlock}>Clear All Favorites</Text>
             </TouchableOpacity>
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
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  section: {
    marginTop: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
  },
  infoText: {
    fontSize: 14,
    color: '#333',
  },
  removeButton: {
    marginLeft: 10,
  },
  clearButtonContainer: {
    padding: 20,
    paddingTop: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  icon: {
    marginRight: 8,
  },
  rowSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  iconSmall: {
    marginRight: 5,
  },
  iconButtonDanger: {
    flexDirection: 'row',
    backgroundColor: '#ff3b30',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: 5,
  },
  buttonTextDanger: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  iconButtonDangerBlock: {
    flexDirection: 'row',
    backgroundColor: '#ff3b30',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonTextDangerBlock: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
