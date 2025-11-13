const mongoose = require('mongoose');
const CourseSchema = new mongoose.Schema({
  title:String,description:String,category:String,price:{type:Number,default:0},
  instructorId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},instructorName:String,
  videoIds:[{type:mongoose.Schema.Types.ObjectId,ref:'Video'}],createdAt:{type:Date,default:Date.now}
});
module.exports = mongoose.model('Course',CourseSchema);