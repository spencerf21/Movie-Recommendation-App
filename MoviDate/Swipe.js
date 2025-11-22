// Imports
import { View, Text, Image, ActivityIndicator } from "react-native";
import React, { useState, useEffect } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { interpolateColor } from "react-native-reanimated";
import axios from "axios";

import { swipe_styles } from "./styles/swipe_styles";

//

// Flask App Base URL
const API_BASE_URL = "http://10.73.16.148:5000";

// Swipe screen functions
const SwipeScreen = () => {
  const [isLoading, setIsLoading] = useState(true);

  const [movies, setMovies] = useState([]);
  const [movie, setMovie] = useState(null);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [noMoreMovies, setNoMoreMovies] = useState(false);
  const [showDescription, setShowDescription] = useState(false);

  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);

  // Fetch movies (hook)
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        // First request triggers saving random movies to JSON file
        await axios.get(`${API_BASE_URL}/movies`);

        // Second request fetches predictions on those movies
        const response = await axios.get(`${API_BASE_URL}/predict`);

        // Check if the response is valid and contains data, then update movie states
        if (response.data && response.data.length > 0) {
          setMovies(response.data);
          setMovie(response.data[0]);
        } else {
          // If no movies are found, set noMoreMovies to true
          setNoMoreMovies(true);
        }
      } catch (error) {
        // Catch error if something happens during the fetch and move to no more swipes screen
        console.error("Error fetching movies:", error);
        setNoMoreMovies(true);
      } finally {
        // Set loading state to false after fetching movies
        setIsLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Function to handle going to the next movie (involves sending data to the server, training the model, and updating the swiping UI)
  const goToNextMovie = async (liked) => {
    // Retrain the model if needed
    await axios.post(`${API_BASE_URL}/train`);

    // Check if there are more movies to swipe
    if (currentMovieIndex + 1 < movies.length) {
      // Update the current movie index
      const nextIndex = currentMovieIndex + 1;

      // Update the movie data based on if it was liked or not
      const updatedMovie = {
        movie_id: movie.movie_id,
        title: movie.title,
        poster_image: movie.poster_image,
        is_movie_liked: liked ? 1 : 0,
      };

      // Send the updated movie data to the server
      await axios.post(`${API_BASE_URL}/upload_movie`, updatedMovie, {
        headers: { "Content-Type": "application/json" },
      });

      // Update variable states
      setCurrentMovieIndex(nextIndex);
      setMovie(movies[nextIndex]);

      // Reset the animated values for the next movie
      translateX.value = 0;
      rotate.value = 0;
    }

    // If no more movies are available, update state to bring up the no more swipes screen
    else {
      setNoMoreMovies(true);
    }
  };

  // Gesture handling for swiping left or right
  const panGesture = Gesture.Pan()

    // When the gesture is being recognized, set the translation values
    .onUpdate((event) => {
      // If no more movies are available, do not allow swiping
      if (noMoreMovies) return;

      // Update the animated values based on the swipe gesture
      translateX.value = event.translationX;
      rotate.value = event.translationX / 20;
    })

    // When the gesture ends, check the translation values to determine if the movie was liked or disliked
    .onEnd((event) => {
      // If no more movies are available, do not allow swiping
      if (noMoreMovies) return;

      // If the user has swiped far enough to the right or left, trigger the next movie function (where the movie is liked or disliked)
      if (event.translationX > 150) {
        translateX.value = withTiming(500, {}, () =>
          runOnJS(goToNextMovie)(true)
        );
      } else if (event.translationX < -150) {
        translateX.value = withTiming(-500, {}, () =>
          runOnJS(goToNextMovie)(false)
        );
      }

      // If the swipe is not far enough, reset the animated values (the movie remains on the screen)
      else {
        translateX.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  // Gesture handling for long press to show movie description
  const longPressGesture = Gesture.LongPress()
    // When the long press gesture is recognized, trigger the show description state
    .onStart(() => runOnJS(setShowDescription)(true))
    // When the long press gesture ends, return to the default screen state
    .onEnd(() => runOnJS(setShowDescription)(false));

  // Combine the swipe and long press gestures
  const combinedGesture = Gesture.Race(longPressGesture, panGesture);

  // Smooth animated styling for the movie image swipe
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  // Smooth animated styling for the background color change
  const backgroundStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      translateX.value,
      [-300, 0, 300],
      ["red", "white", "green"]
    ),
  }));

  // Render the loading screen if the movies are still being fetched
  if (isLoading) {
    return (
      <View style={swipe_styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={swipe_styles.loadingText}>Curating movies...</Text>
      </View>
    );
  }

  // Render the no more swipes screen if there are no more movies available
  if (noMoreMovies || !movie) {
    return (
      <View style={swipe_styles.noMoreSwipesContainer}>
        <Text style={swipe_styles.noMoreSwipesText}>No more swipes!</Text>
      </View>
    );
  }

  // Render the main swipe screen
  return (
    <Animated.View style={[swipe_styles.container, backgroundStyle]}>
      <Text style={swipe_styles.app_header_text}>MoviDate</Text>

      <GestureDetector gesture={combinedGesture}>
        <Animated.View style={[swipe_styles.imageContainer, animatedStyle]}>
          {/* Show the movie poster image when the long press gesture is not recognized */}
          {!showDescription && (
            <Image
              source={{
                uri:
                  movie?.poster_image ||
                  "https://via.placeholder.com/300x450?text=No+Image",
              }}
              style={swipe_styles.image}
            />
          )}

          {/* Show the movie description when the long press gesture is recognized */}
          {showDescription && (
            <View style={[swipe_styles.image, swipe_styles.descriptionBox]}>
              <Text style={swipe_styles.description_text}>
                {movie.overview}{" "}
              </Text>
            </View>
          )}
        </Animated.View>
      </GestureDetector>

      <View style={swipe_styles.movieInfoContainer}>
        <Text style={swipe_styles.movie_title_text}>{movie.title}</Text>
        <Text style={swipe_styles.genre_text}>
          {" "}
          {movie.primary_genre} | {new Date(movie.release_date).getFullYear()}{" "}
        </Text>
        <Text style={swipe_styles.percent_text}>
          {(movie.like_probability * 100).toFixed(0)}% Match
        </Text>
      </View>
    </Animated.View>
  );
};

export default SwipeScreen;
