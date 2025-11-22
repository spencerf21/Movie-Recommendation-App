import { StyleSheet } from 'react-native';

export const swipe_styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        paddingTop: 10,
    },
    app_header_text: {
        color: "black",
        fontSize: 40,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 0,
    },
    movieInfoContainer: {
        alignItems: "center",
        paddingHorizontal: 20,
        marginTop: 10,
    },
    movie_title_text: {
        color: "black",
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 0,
    },
    genre_text: {
        color: "black",
        fontSize: 18,
        textAlign: "center",
        marginTop: 5,
    },
    percent_text: {
        color: "black",
        fontWeight: "bold",
        fontSize: 18,
        textAlign: "center",
        marginTop: 5,
        textbold: true,
    },
    image: {
        width: 300,
        height: 450,
        borderRadius: 10,
        marginVertical: 10,
    },
    iconContainer: {
        flexDirection: "row",
        justifyContent: "space-evenly",
        width: "80%",
        position: "absolute",
        bottom: 30,
    },
    descriptionBox: {
        justifyContent: "center",
        alignItems: "center",
        padding: 10,
        backgroundColor: "rgba(0,0,0,0.7)",
    },
    description_text: {
        color: "white",
        fontSize: 16,
        textAlign: "center",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: '#ADD8E6',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 18,
        color: "black",
    },
    noMoreSwipesContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    noMoreSwipesText: {
        fontSize: 24,
        fontWeight: "bold",
        color: "red",
    },
    });