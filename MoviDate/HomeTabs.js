// Imports 
import React from "react";
import { StatusBar, TouchableOpacity, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome } from "@expo/vector-icons";

import SwipeScreen from "./Swipe";
import Profile from "./Profile";
import { nav_styles } from "./styles/nav_styles";

//

// Rendering the Bottom Navigator
const Tab = createBottomTabNavigator();

export default function HomeTabs() {
	return (
    	<>
			{/* Nav Bar */}
			<StatusBar barStyle="light-content" />
			<Tab.Navigator
				screenOptions={({ route, navigation }) => ({
					tabBarIcon: ({ color, size }) => {
						let iconName;
						if (route.name === "Swipe") {
							iconName = "film";
						} 
						else if (route.name === "Profile") {
						iconName = "user";
						}
						return <FontAwesome name={iconName} size={size} color={color} />;
					},
			
					// Header and Nav Bar Styling
					headerTintColor: "white",
					headerStyle: nav_styles.headerStyle,
					tabBarStyle: nav_styles.tabBarStyle,
					tabBarLabelStyle: nav_styles.tabBarLabelStyle,
					tabBarActiveTintColor: "white",
					tabBarInactiveTintColor: "gray",

					// Logout Button in the Header
					headerRight: () => (
						<TouchableOpacity
							onPress={() => navigation.replace("Login")}
							style={{ marginRight: 15 }}
						>
						<Text style={nav_styles.tabText}>Logout</Text>
						</TouchableOpacity>
					),
				})}
			>

				{/* Screens that are switched to */}
				<Tab.Screen name="Swipe" component={SwipeScreen} />
				<Tab.Screen name="Profile" component={Profile} />
				
			</Tab.Navigator>
		</>
	);
}
