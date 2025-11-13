const mongoose = require('mongoose');
const VideoSchema = new mongoose.Schema({
  title:{type:String,required:true},
  description:String,
  filePath:String,
  fileName:String,
  uploadedAt:{type:Date,default:Date.now},
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'}
});
module.exports = mongoose.model('Video',VideoSchema);