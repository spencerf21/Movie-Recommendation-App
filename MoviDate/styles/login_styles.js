import { StyleSheet } from 'react-native';

export const login_styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#ADD8E6',
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 20,
	},
	scrollContent: {
		flexGrow: 1,
	},
	logo: {
		width: 100,
		height: 100,
		marginBottom: 20,
	},
	heading: {
		fontSize: 24,
		fontWeight: 'bold',
		marginBottom: 10,
	},
	subtext: {
		fontSize: 16,
		color: '#000',
		marginBottom: 20,
		textAlign: 'center',
	},
	input: {
		width: '100%',
		height: 50,
		borderWidth: 1,
		borderColor: '#000',
		borderRadius: 5,
		paddingHorizontal: 10,
		marginBottom: 15,
		backgroundColor: '#fff',
	},
	button: {
		backgroundColor: '#333',
		padding: 15,
		borderRadius: 5,
		width: '100%',
		alignItems: 'center',
		marginBottom: 10,
	},
	buttonText: {
		color: '#fff',
		fontSize: 16,
		fontWeight: 'bold',
	},
	linkText: {
		color: '#007bff',
		textDecorationLine: 'underline',
	},

});
