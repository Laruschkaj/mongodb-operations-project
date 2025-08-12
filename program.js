const connect = require("./db");
const { ObjectId } = require('mongodb');

const runDatabaseQueries = async () => {

  const db = await connect();
  const movies = db.collection('movies');
  const users = db.collection('users');
  const comments = db.collection('comments');

  console.log('----------------------------------------------------');
  console.log('MongoDB Operations Project Solutions');
  console.log('----------------------------------------------------');

  // --- Initial Practice Query (Provided in Starter Code) ---
  const topMovies = await movies.find({ "imdb.rating": { $gt: 8.0 } })
    .project({ title: 1, year: 1, "imdb.rating": 1 })
    .sort({ "imdb.rating": -1 })
    .limit(5)
    .toArray();

  console.log('Top 5 Rated Movies:', topMovies);
  console.log('----------------------------------------------------');


  // ---------------------------------------------------------------------------------------------------
  // --- CREATE ---
  // Insert a New Document into the Users Collection: Practice adding a new user document to the users collection.
  // Include fields name and email.
  try {
    const newUser = {
      name: 'Laruschka Joubert',
      email: 'laruschkaj@example.com',
      password: 'my-secure-password'
    };
    const userInsertResult = await users.insertOne(newUser);
    console.log('CREATE: New user inserted:', userInsertResult.insertedId);
  } catch (error) {
    console.error('CREATE Error:', error);
  }
  console.log('----------------------------------------------------');


  // ---------------------------------------------------------------------------------------------------
  // --- READ ---
  // Find all movies directed by Christopher Nolan.
  const nolanMovies = await movies.find({ "directors": "Christopher Nolan" }).toArray();
  console.log('READ: All movies directed by Christopher Nolan:', nolanMovies.length);

  // Find movies that include the genre "Action" and sort (descending) them by year.
  const actionMovies = await movies.find({ genres: "Action" }).sort({ year: -1 }).toArray();
  console.log('READ: Action movies sorted by year (desc):', actionMovies.length);

  // Find movies with an IMDb rating greater than 8 and return only the title and IMDB information.
  const highRatedMovies = await movies.find({ "imdb.rating": { $gt: 8 } }).project({ title: 1, imdb: 1 }).toArray();
  console.log('READ: Movies with IMDb rating > 8:', highRatedMovies.length);

  // Find movies that starred both "Tom Hanks" and "Tim Allen".
  const hanksAllenMovies = await movies.find({ cast: { $all: ["Tom Hanks", "Tim Allen"] } }).toArray();
  console.log('READ: Movies with both Tom Hanks and Tim Allen:', hanksAllenMovies.length);

  // Find movies that starred both and only "Tom Hanks" and "Tim Allen".
  const onlyHanksAllenMovies = await movies.find({ cast: ["Tom Hanks", "Tim Allen"] }).toArray();
  console.log('READ: Movies with only Tom Hanks and Tim Allen:', onlyHanksAllenMovies.length);

  // Find comedy movies that are directed by Steven Spielberg.
  const spielbergComedies = await movies.find({ directors: "Steven Spielberg", genres: "Comedy" }).toArray();
  console.log('READ: Comedy movies by Steven Spielberg:', spielbergComedies.length);
  console.log('----------------------------------------------------');


  // ---------------------------------------------------------------------------------------------------
  // --- UPDATE ---
  // Add a new field "available_on" with the value "Sflix" to "The Matrix".
  try {
    const matrixUpdate1 = await movies.updateOne({ title: "The Matrix" }, { $set: { available_on: "Sflix" } });
    console.log('UPDATE: Added "available_on" field to The Matrix. Matched:', matrixUpdate1.matchedCount, 'Modified:', matrixUpdate1.modifiedCount);
  } catch (error) {
    console.error('UPDATE Error:', error);
  }

  // Increment the metacritic of "The Matrix" by 1.
  try {
    const matrixUpdate2 = await movies.updateOne({ title: "The Matrix" }, { $inc: { metacritic: 1 } });
    console.log('UPDATE: Incremented metacritic for The Matrix. Matched:', matrixUpdate2.matchedCount, 'Modified:', matrixUpdate2.modifiedCount);
  } catch (error) {
    console.error('UPDATE Error:', error);
  }

  // Add a new genre "Gen Z" to all movies released in the year 1997.
  try {
    const yearUpdate = await movies.updateMany({ year: 1997 }, { $push: { genres: "Gen Z" } });
    console.log('UPDATE: Added "Gen Z" genre to 1997 movies. Matched:', yearUpdate.matchedCount, 'Modified:', yearUpdate.modifiedCount);
  } catch (error) {
    console.error('UPDATE Error:', error);
  }

  // Increase IMDb rating by 1 for all movies with a rating less than 5.
  try {
    const lowRatingUpdate = await movies.updateMany({ "imdb.rating": { $lt: 5 } }, { $inc: { "imdb.rating": 1 } });
    console.log('UPDATE: Increased IMDb rating for movies < 5. Matched:', lowRatingUpdate.matchedCount, 'Modified:', lowRatingUpdate.modifiedCount);
  } catch (error) {
    console.error('UPDATE Error:', error);
  }
  console.log('----------------------------------------------------');


  // ---------------------------------------------------------------------------------------------------
  // --- DELETE ---
  // Delete a comment with a specific ID. You'll need to find a comment ID from your database first.
  // Example ID: You can find a comment ID in Compass or by running a find query.
  // For example, get one comment ID:
  // const commentToDelete = await comments.findOne({});
  // console.log("Comment to delete ID:", commentToDelete._id);
  const commentIdToDelete = new ObjectId("647a505b0d091e77f0d06114"); // Replace with a valid ID from your database
  try {
    const deleteResult1 = await comments.deleteOne({ _id: commentIdToDelete });
    console.log('DELETE: Comment deleted. Deleted count:', deleteResult1.deletedCount);
  } catch (error) {
    console.error('DELETE Error:', error);
  }

  // Delete all comments made for "The Matrix".
  try {
    const matrixCommentDelete = await comments.deleteMany({ movie_title: "The Matrix" });
    console.log('DELETE: All comments for The Matrix deleted. Deleted count:', matrixCommentDelete.deletedCount);
  } catch (error) {
    console.error('DELETE Error:', error);
  }

  // Delete all movies that do not have any genres.
  try {
    const noGenreMovies = await movies.deleteMany({ genres: { $size: 0 } });
    console.log('DELETE: All movies with no genres deleted. Deleted count:', noGenreMovies.deletedCount);
  } catch (error) {
    console.error('DELETE Error:', error);
  }
  console.log('----------------------------------------------------');


  // ---------------------------------------------------------------------------------------------------
  // --- AGGREGATE ---
  // Aggregate movies to count how many were released each year and display from the earliest year to the latest.
  const moviesPerYear = await movies.aggregate([
    { $group: { _id: "$year", count: { $count: {} } } },
    { $sort: { _id: 1 } }
  ]).toArray();
  console.log('AGGREGATE: Movies released per year:', moviesPerYear.length);

  // Calculate the average IMDb rating for movies grouped by director and display from highest to lowest.
  const averageRatingByDirector = await movies.aggregate([
    { $unwind: "$directors" },
    { $group: { _id: "$directors", average_rating: { $avg: "$imdb.rating" } } },
    { $sort: { average_rating: -1 } }
  ]).toArray();
  console.log('AGGREGATE: Average IMDb rating by director:', averageRatingByDirector.length);
  console.log('----------------------------------------------------');


  process.exit(0);
};

runDatabaseQueries();

