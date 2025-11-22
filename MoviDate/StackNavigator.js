 // Imports
import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

import HomeTabs from './HomeTabs';
import LoginScreen from './LoginScreen';
import SignupScreen from './SignupScreen';

//

// Render a stack navigator (flow for the app screens)
const Stack = createStackNavigator();

export default function StackNavigator() {

	return (
		<NavigationContainer>
			
			{/* Create logic from login / sign-up to main app features */}
			<Stack.Navigator initialRouteName="Login" screenOptions={{ 
				
				// Set annimation style
				cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid, 
				transitionSpec: {
					open: {
						animation: 'timing',
						config: { duration: 500 },
					},
					close: {
						animation: 'timing',
						config: { duration: 500 },
					},
				},

				// Hide the header for login and sign-up screens
				headerShown: false }}>
				
				{/* Screens in the stack: login, sign-up, and nav bar set-up */}
				<Stack.Screen name="Login" component={LoginScreen} />
				<Stack.Screen name="Signup" component={SignupScreen} />
				<Stack.Screen name="HomeTabs" component={HomeTabs} />

			</Stack.Navigator>

		</NavigationContainer>
	);
}
