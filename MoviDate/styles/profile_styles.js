import { StyleSheet } from 'react-native';

export const profile_styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ADD8E6',
    paddingTop: 10,
  },
  app_header_text: {
    color: "black",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
    position: "absolute",
    left: 0,
    right: 0,
    paddingTop: 10,
    paddingBottom: 10,
  },
  profile_header_text: {
    color: "black",
    fontWeight: "bold",
    fontSize: 30,
    textAlign: "center",
    paddingTop: 70, 
  },
  genre_text: {
    fontSize: 18,
    color: "black",
    textAlign: "center",
    marginTop: 10,
    top: 0,
    marginBottom: 10,
  },
  movie_grid: {
    color: "black",
    marginTop: 5,
    top: 10,
    justifyContent: 'center',  
    alignItems: 'center',  
    paddingBottom: 20,
    flex: 1,
  },
  image: {
    width: 170,
    height: 170,
    resizeMode: "contain",
    marginBottom: 15,
    marginHorizontal: -20, 
  },

  searchInput: {
    height: 40,
    borderColor: 'black',
    borderWidth: 1,
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 20,
    paddingHorizontal: 10,
    backgroundColor: '#f0f0f0',
    color: 'black',
  },
});