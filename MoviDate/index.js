// Imports
import { registerRootComponent } from 'expo';
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import StackNavigator from "./StackNavigator";

//

// Main component to run the frontend
function App() {
	return (
    	<GestureHandlerRootView style={{ flex: 1 }}>
      		{/* Run the Stack Navigator */}
      		<StackNavigator />
    	</GestureHandlerRootView>
  	);
}

registerRootComponent(App);