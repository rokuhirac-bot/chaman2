const mongoose = require('mongoose');
const EnrollmentSchema = new mongoose.Schema({
  userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  courseId:{type:mongoose.Schema.Types.ObjectId,ref:'Course'},
  enrolledAt:{type:Date,default:Date.now}
});
module.exports = mongoose.model('Enrollment',EnrollmentSchema);