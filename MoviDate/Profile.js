// Imports
import React, { useState, useEffect } from "react";
import { View, Text, FlatList, Image } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TextInput } from "react-native";
import axios from "axios";

import { profile_styles } from "./styles/profile_styles";

//

const API_BASE_URL = "http://10.73.16.148:5000";

// Profile screen functions
const Profile = () => {
  const isFocused = useIsFocused();
  const [movies, setMovies] = useState([]);
  const [likedCount, setLikedCount] = useState(0);
  const [username, setUsername] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // get username from local storage (hook)
  useEffect(() => {
    const loadUsername = async () => {
      const storedUsername = await AsyncStorage.getItem("username");
      setUsername(storedUsername);
    };

    // Fetch liked movies from the Flask App
    const fetchLikedMovies = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/get_liked_movies`);
        setMovies(response.data.liked_movies);
        setLikedCount(response.data.liked_count);
      } catch (error) {
        // Handle error if it occurs
        console.error("Error fetching liked movies:", error);
      }
    };

    // Load username and liked movies when the screen is focused onto Profile
    if (isFocused) {
      loadUsername();
      fetchLikedMovies();
    }
  }, [isFocused]);

  // Filter movies based on the search term
  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Render the Profile screen
  return (
    <View style={profile_styles.container}>
      <Text style={profile_styles.app_header_text}>MoviDate</Text>

      <Text style={profile_styles.profile_header_text}>Hello, {username}!</Text>
      <Text style={profile_styles.genre_text}>{likedCount} Liked Movies</Text>

      <TextInput
        style={profile_styles.searchInput}
        placeholder="Search liked movies..."
        placeholderTextColor="gray"
        value={searchTerm}
        onChangeText={setSearchTerm}
      />

      <View style={profile_styles.movie_grid}>
        <FlatList
          data={filteredMovies}
          numColumns={3}
          keyExtractor={(item) => item.movie_id.toString()}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item.poster_image }}
              style={profile_styles.image}
            />
          )}
          showsVerticalScrollIndicator={true}
          indicatorStyle="black"
        />
      </View>
    </View>
  );
};

export default Profile;
