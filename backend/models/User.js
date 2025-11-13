const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  name:{type:String,required:true},
  email:{type:String,required:true,unique:true},
  passwordHash:{type:String},
  credits:{type:Number,default:50},
  bio:{type:String,default:''},
  initials:{type:String},
  createdAt:{type:Date,default:Date.now}
});
module.exports = mongoose.model('User',UserSchema);