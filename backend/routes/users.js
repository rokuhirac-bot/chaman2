const express=require('express');const router=express.Router();const auth=require('../middleware/auth');
router.get('/me',auth,(req,res)=>{const u=req.user.toObject();delete u.passwordHash;res.json(u);});
router.put('/me',auth,async(req,res)=>{const {name,bio}=req.body;req.user.name=name||req.user.name;req.user.bio=bio||req.user.bio;await req.user.save();res.json(req.user);});
module.exports=router;