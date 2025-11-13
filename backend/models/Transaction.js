const mongoose = require('mongoose');
const TransactionSchema = new mongoose.Schema({
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},type:String,amount:Number,description:String,timestamp:{type:Date,default:Date.now}
});
module.exports = mongoose.model('Transaction',TransactionSchema);