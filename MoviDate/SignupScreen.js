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
import axios from "axios";

import { login_styles } from "./styles/login_styles";

//

// Flask App Base URL
const API_BASE_URL = "http://10.73.16.148:5000";

// Signup scren function
const SignupScreen = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignup = async () => {
    // Console logs for signup button clicked
    console.log("Register button clicked!");

    // Check if username and password are provided
    if (!username || !password || !confirmPassword) {
      // Console logs for missing fields
      console.log("Missing fields!");
      // Alert pop-up for missing fields
      Alert.alert("Error", "Please fill in all fields!");
      return;
    }

    // Check if password and confirm password match
    if (password !== confirmPassword) {
      // Console logs for password mismatch
      console.log("Passwords do not match!");
      // Alert pop-up for password mismatch
      Alert.alert("Error", "Passwords do not match!");
      return;
    }

    // Console logs for / and authorizing login creation
    try {
      // Sending request
      console.log(`Sending request to: ${API_BASE_URL}/auth/signup`);
      // Request information
      console.log(`Payload:`, { username, password });
      // Sending POST request to Flask App
      const response = await axios.post(`${API_BASE_URL}/auth/signup`, {
        username,
        password,
      });

      // Log response response
      console.log("Response:", response.data);

      // Alert pop-up for successful registration
      Alert.alert("Success", "Account created successfully!");

      // Nabigation to Login screen
      navigation.navigate("Login");
    } catch (error) {
      // Get error message from response
      const errorMsg = error.response.data.error;

      // Log error response
      console.log("Login error:", errorMsg);

      // Alert pop-up for error
      Alert.alert("Error", errorMsg);
    }
  };

  // Render the signup screen
  return (
    // Prevent keyboard from covering input fields
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={login_styles.container}
    >
      {/* Allow scrolling when keyboard is open */}
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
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

          <TextInput
            style={login_styles.input}
            placeholder="Confirm Password..."
            placeholderTextColor="gray"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <TouchableOpacity style={login_styles.button} onPress={handleSignup}>
            <Text style={login_styles.buttonText}>Register</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={login_styles.linkText}>
              Already have an account? Log in
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignupScreen;
