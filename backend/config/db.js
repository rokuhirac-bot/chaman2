const mongoose = require('mongoose');
module.exports = async function connectDB(uri){
  if(!uri) throw new Error('Provide MONGO_URI');
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('MongoDB connected');
}