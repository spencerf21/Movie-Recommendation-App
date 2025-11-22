// Imports
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

import { login_styles } from "./styles/login_styles";

//

// Flask App Base URL
const API_BASE_URL = "http://10.73.16.148:5000";

// Login function
const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    // Console logs for login button clicked
    console.log("Login button clicked");

    // Check if username and password are provided
    if (!username || !password) {
      // Console logs for missing username or password
      console.log("Missing username or password");
      // Alert pop-up for missing username or password
      Alert.alert("Error", "Please enter both username and password!");
      return;
    }

    // Console logs for / and authorizing login credentials
    try {
      // Sending request
      console.log(`Sending request to: ${API_BASE_URL}/auth/login`);
      // Request information
      console.log(`Payload:`, { username, password });
      // Sending POST request to Flask App
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username,
        password,
      });

      // Move to catch block if error is thrown

      // Log response message
      console.log("Response:", response.data);

      // Save username to local storage
      await AsyncStorage.setItem("username", username);

      // Alert pop-up for successful login
      Alert.alert("Welcome", "Login successful!");

      // Nabigation to HomeTabs screen
      navigation.navigate("HomeTabs");
    } catch (error) {
      // Get error message from response
      const errorMsg = error.response.data.error;

      // Log error response
      console.log("Login error:", errorMsg);

      // Alert pop-up for error
      Alert.alert("Error", errorMsg);
    }
  };

  // Render the login screen
  return (
    // Prevent keyboard from covering input fields
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={login_styles.container}
    >
      {/* Allow scrolling when keyboard is open */}
      <ScrollView
        contentContainerStyle={login_styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={login_styles.container}>
          <Image
            source={require("./assets/App_logo.png")}
            style={login_styles.logo}
          />
          <Text style={login_styles.heading}>Welcome to MoviDate!</Text>
          <Text style={login_styles.subtext}>
            An app that won't make you think about what movie you're watching
            ever again.
          </Text>

          <TextInput
            style={login_styles.input}
            placeholder="Enter Username..."
            placeholderTextColor="gray"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <TextInput
            style={login_styles.input}
            placeholder="Enter Password..."
            placeholderTextColor="gray"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={login_styles.button} onPress={handleLogin}>
            <Text style={login_styles.buttonText}>Log In</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text style={login_styles.linkText}>
              Don't have an account? Sign up
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
