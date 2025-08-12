const { MongoClient } = require('mongodb');
require('dotenv').config();

const client = new MongoClient(process.env.MONGO_URI);

async function connect() {
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    return client.db("sample_mflix"); //the exact name of db
  } catch (err) {
    console.error('Connection failed:', err);
  }
}

module.exports = connect;