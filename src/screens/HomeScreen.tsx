import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { usePostStore } from '../store/postStore';
import { useAuthStore } from '../store/authStore';
import MealItem from '../components/PostItem';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { posts, loading, fetchPosts } = usePostStore();
  const email = useAuthStore(state => state.email);
  const logout = useAuthStore(state => state.logout);
  const isExpired = useAuthStore(s => s.isExpired);

  useEffect(() => {
    if (isExpired()) {
      Alert.alert("Session Expired", "Please login again");
      logout();
    }
  }, []);


  useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = useCallback(() => {
    fetchPosts();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 20, fontWeight: '600' }}>Hello, {email}</Text>

        <TouchableOpacity onPress={logout}>
          <Text style={{ color: 'red' }}>Logout</Text>
        </TouchableOpacity>
      </View>
    
      <FlatList
        data={posts}
        keyExtractor={item => String(item.idMeal)}
        renderItem={({ item }) => (
          <MealItem
            item={item}
            onPress={() => navigation.navigate("Detail", { id: item.idMeal })}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}
