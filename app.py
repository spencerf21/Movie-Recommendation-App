# Imports
import os
import requests
import json
import random  
import pandas as pd
import datetime
from category_encoders import TargetEncoder
import joblib
from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from pymongo import MongoClient
import certifi
from urllib.parse import quote_plus

###########################################################################################################################

# API Key 

API_KEY = ("#######")

# MongoDB setup

# Encode CosmosDB credentials
username = quote_plus("movidate-db")
password = quote_plus("#######")

# CosmosDB connection string
COSMOS_CONNECTION_STRING = (
    f"mongodb://{username}:{password}"
    "#######"
    "#######"
    "#######"
)

# Connect to MongoDB
client = MongoClient(COSMOS_CONNECTION_STRING, tlsCAFile=certifi.where())

# Database name
db = client["movidate_login"] # too late to change name :(

# Collections
movie_collection = db["movies"]
user_collection = db["users"]

#############################################################################################################################

# Flask setup

app = Flask(__name__)
CORS(app)

#############################################################################################################################

# Movie Discovery Functions

# The Movie DB API: https://developer.themoviedb.org/docs/getting-started

# get random movie ids from the API
def get_random_movie_ids():

    # Use the discover endpoint!
    url = "https://api.themoviedb.org/3/discover/movie"
    headers = {
        "accept": "application/json",
        "Authorization": API_KEY
    }

    # Set empty list for filtered movies to be returned
    filtered_movie_ids = []

    # Get movie ids already in the CosmosDB database
    cosmos_movie_ids = []

    for movie in movie_collection.find():
        cosmos_movie_ids.append(movie["movie_id"])

    # Banned words
    banned_words = ["porn", "pornographic", "erotic", "sex", "sexual", "nude", "nudity"]
    
    # Set a variable to get 25 random discover pages
    # 12 pages of 20 movies each = 240 movies 
    random_pages = random.sample(range(1, 501), 12)

    # Loop through the pages and get the movie ids
    for page in random_pages:
        
        params = {
            "language": "en-US", # English
            "page": page, # Current page
            "include_adult": "false", # Don't include adult content
            "include_video": "false", # Don't include videos
            "vote_average.gte": 5 # Minimum rating so no bad movies are given
        }

        # Make the request to the API
        response = requests.get(url, params=params, headers=headers)

        # Check if the request was successful
        if response.status_code == 200:

            # Get the movies from the response, or return an empty list if not found
            movies = response.json().get("results", [])

            # Get movies with a title, genre, release date, and overview and no explicit content
            for movie in movies:
                if movie.get("id") and movie.get("title") and movie.get("genre_ids") and movie.get("release_date") and movie.get("overview") and check_explicit_content(movie, banned_words) and movie.get("id") not in cosmos_movie_ids:
                    
                    # Append to the filtered movie ids list
                    filtered_movie_ids.append(movie.get("id"))
           
                    # If the length of the filtered movie ids list is greater than 200, break the loop
                    if len(filtered_movie_ids) >= 200:
                        break

    # return the list of movie ids            
    return filtered_movie_ids

# get movie details from each movie id
def get_movie_details(movie_id):
    
    # Go to the URL of the specific movie
    url = f"https://api.themoviedb.org/3/movie/{movie_id}"

    headers = {
        "accept": "application/json",
        "Authorization": API_KEY
    }

    # Make the request to the API
    response = requests.get(url, headers=headers)

    # Check if the request was successful
    if response.status_code == 200:

        # Get the movie details from the response
        movie = response.json()
        
        # Return the movie details in a dictionary
        return {
            "movie_id": int(movie["id"]),
            "title": movie["title"],
            "overview": movie["overview"],
            "poster_image": f"https://image.tmdb.org/t/p/w500{movie['poster_path']}" if movie["poster_path"] else None,
            "release_date": movie["release_date"],
            "runtime": movie.get("runtime", "Unknown"),
            "primary_genre": movie["genres"][0]["name"] if movie["genres"] else "Unknown",
            "rating": movie["vote_average"],
            "popularity": movie["popularity"]
        }
    
    # If the request was not successful, return None
    return None

# get the random movies
def get_random_movies():

    # Results list
    results = []
    
    # Get random movie ids
    movie_ids = get_random_movie_ids()

    # Loop through the movie ids and get the movie details
    for movie_id in movie_ids:

        # Make sure the movie id is not None
        if movie_id:

            # Append to the results list
            results.append(get_movie_details(movie_id))

    return results

# Check if the movie contains explicit content
def check_explicit_content(movie, banned_words):

    # Check if the movie title or overview contains any banned words
    for word in banned_words:
        if word in movie.get("title").lower() or word in movie.get("overview").lower():
            return False
    return True

#########################################################################################################################

# Randon Forest Model Functions

# Clean the data and prepare it for the model
def data_cleaning():
    
    # Get the movies from the CosmosDB database
    df = pd.DataFrame(list(movie_collection.find()))
    # Group rating in low, medium, high for the random forest model
    df["rating_grouped"] = pd.cut(df["rating"], bins=[4.999, 6.499, 7.999, 10], labels=["Low", "Medium", "High"])
    # Create dummy variables for the rating groups
    df = df.join(pd.get_dummies(df["rating_grouped"], prefix="rating"))
    # Create a new column called movie age to be able to interpret the release date better
    df["movie_age"] = datetime.datetime.now().year - pd.to_datetime(df["release_date"]).dt.year
    # Change the primary genre to a category type
    df['primary_genre'] = df['primary_genre'].astype('category')
    # Create a mapping for genre for increased interpretability in the model
    genre_mapping = df.groupby("primary_genre")["is_movie_liked"].mean()
    # Encode the primary genre using target encoding so it can be put in the model
    encoder = TargetEncoder()
    # Create a column for the encoded primary genre
    df["primary_genre_encoded"] = encoder.fit_transform(df["primary_genre"], df["is_movie_liked"])

    # return the df and the genre mapping
    return df, genre_mapping

# Create the random forest model
# Things I wish I had more time for: TL/DR on overview and title, tuning
def rf_model(df):

    # Set the target variable and the predictors
    target = "is_movie_liked"
    predictors = df.drop(columns=["_id", "movie_id", "like_probability", "poster_image", "title", "overview", "is_movie_liked", "rating", "rating_grouped", "release_date", "primary_genre"]).columns
    
    # Split the data into training and testing sets
    train_data, test_data, train_sln, test_sln = train_test_split(df[predictors], df[target], test_size=0.1, random_state=0)
    
    # Create the random forest model and fit
    forest = RandomForestClassifier(random_state=0, n_estimators=250)
    forest.fit(train_data, train_sln)

    # Get the accuracy of the model
    accuracy = forest.score(test_data, test_sln)
    print(f"Model accuracy: {accuracy:.2f}")

    # return the model
    return forest

# Get probability scores for new movies using the random forest model
def get_movies_and_scores(forest, genre_mapping):
    
    # Get the movies from the temporary movie file
    with open('movies.json', 'r') as file:
        movies_from_file = json.load(file)
    
    movies = pd.DataFrame(movies_from_file)

    # Group rating in low, medium, high
    movies["rating_grouped"] = pd.cut(movies["rating"], bins=[4.999, 6.499, 7.999, 10], labels=["Low", "Medium", "High"])
    # Create dummy variables for the rating groups
    movies = movies.join(pd.get_dummies(movies["rating_grouped"], prefix="rating"))
    # Create movie age column
    movies["movie_age"] = datetime.datetime.now().year - pd.to_datetime(movies["release_date"]).dt.year
    # Change the primary genre to a category type
    movies['primary_genre'] = movies['primary_genre'].astype('category')
    # Encode the primary genre using target encoding and the genre mapping
    movies["primary_genre_encoded"] = movies["primary_genre"].map(genre_mapping)
    # Fill NA values with the mean of the column, since some genres might not be in the training data
    movies["primary_genre_encoded"].fillna(movies["primary_genre_encoded"].mean(), inplace=True)
    # Set the predictors 
    predictors = ["popularity", "runtime", "rating_Low", "rating_Medium", "rating_High", "movie_age", "primary_genre_encoded"]
    # Calculate the movie like probability score 
    movies["like_probability"] = forest.predict_proba(movies[predictors])[:, 1]
    # Sort the movies by the like probability scores 
    sorted_movies = movies.sort_values(by="like_probability", ascending=False)

    # Return the top 20 movies based on the like probability scores
    return sorted_movies.head(20)[["movie_id", "title", "overview", "poster_image", "release_date", "runtime", "primary_genre", "rating", "popularity", "like_probability"]].to_dict(orient="records")

#########################################################################################################################

# API Routes

# Signup 
@app.route('/auth/signup', methods=['POST'])
def signup():

    # get credetials from request
    data = request.json
    username = data.get('username')
    password = data.get('password')

    # check if username and password are provided
    if not username or not password:
        return jsonify({"error": "Username and password are required!"}), 400

    # check if username already exists
    existing_user = user_collection.find_one({"username": username})

    # if username already exists, return error for bad input
    if existing_user:
        return jsonify({"error": "Username already exists!"}), 400

    # username is new, insert it into the database
    user_collection.insert_one({"username": username, "password": password})

    # return success message for successful registration
    return jsonify({"message": "User registered successfully!"}), 201

# Login
@app.route('/auth/login', methods=['POST'])
def login():

    # get credetials from request
    data = request.json
    username = data.get('username')
    password = data.get('password')

    # find user in the database, None otherwise
    user = user_collection.find_one({"username": username})

    # if username or password are invalid, return invalid credentials error
    if not user or user["password"] != password:
        return jsonify({"error": "Invalid credentials!"}), 401

    # if credentials are valid, return message for successful login
    return jsonify({"message": "Login successful", "username": username}), 200

# Get random movies
@app.route('/movies', methods=['GET'])
def get_movies():
    
    movies = get_random_movies()

    # Save the new movies to the temporary file
    try:
        with open("movies.json", "w", encoding="utf-8") as f:
            json.dump(movies, f)
        return jsonify(movies)
    
    # If there is an error writing the movies, return an error
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Train the random forest model
@app.route('/train', methods=['POST'])
def train():

    # Get the length of the movies in the database
    db_movies = len(list(movie_collection.find()))
    
    # If the number of movies is as multiple of 20, retrain the model
    if db_movies % 20 == 0:
        
        # Clean the CosmosDB movies
        df, genre_mapping = data_cleaning()
        # Train the random forest model
        model = rf_model(df)
        # Save the model and genre mapping to a .pkl file
        joblib.dump((model, genre_mapping), "model.pkl")

        # Return a success message
        return jsonify({"message": "New model trained and saved."})
    else:

        # Do not retrain the model
        return jsonify({"message": "Old model being used."})

# Predict probability scores for new movies
@app.route('/predict', methods=['GET'])
def predict():

    # Load the model and genre mapping from the .pkl file
    model, genre_mapping = joblib.load("model.pkl")
    # Get the recommendations (top 20 movies by like probability) using the model
    recommendations = get_movies_and_scores(model, genre_mapping)
    
    # Return the recommendations
    return jsonify(recommendations)

# Upload movie to the database
@app.route("/upload_movie", methods=["POST"])
def save_movie():
    
    # Save the movie to the CosmosDB database
    try:
        
        # Get the movie from the request
        movie = request.get_json() 
        # Insert the movie into the CosmosDB database
        result = movie_collection.insert_one(movie)

        # Check if the movie was inserted successfully
        if result.acknowledged:
            return jsonify({"message": "Movie saved successfully!"}), 200
        
        # If the movie was not inserted successfully, return an error
        else:
            return jsonify({"message": "Failed to save movie"}), 500
        
    # If the movie data could not be found, return an error
    except Exception as e:

        return jsonify({"message": f"Error finding movie: {str(e)}"}), 500
    
# Get liked movies (for profile page)
@app.route("/get_liked_movies", methods=["GET"])
def get_liked_movies():

    # Get the liked movies from the CosmosDB database
    try:

        # Query to find movies where 'is_movie_liked' is 1
        liked_movies = list(movie_collection.find({"is_movie_liked": 1}, {"_id": 0}))

        # Get the count of liked movies as well
        liked_count = len(liked_movies)

        # Return the liked movies and count
        return jsonify({
            "liked_movies": liked_movies,
            "liked_count": liked_count
        })
    
    # If there is an error retrieving the liked movies, return an error
    except Exception as e:
        
        return jsonify({"message": f"Error retrieving liked movies: {str(e)}"}), 500

#########################################################################################################################

# Run App

if __name__ == '__main__':
    # Get port on wi-fi, if not, use 5000
    port = int(os.environ.get('PORT', 5000)) 
    app.run(debug=True, host='0.0.0.0', port=port)