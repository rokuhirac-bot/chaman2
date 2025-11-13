const express = require('express');const router=express.Router();const jwt=require('jsonwebtoken');const User=require('../models/User');
router.post('/login',async(req,res)=>{const {email,name}=req.body;if(!email) return res.status(400).json({message:'email required'});
let user=await User.findOne({email}); if(!user){user=new User({email,name:name||'User',initials:(name||'U').split(' ').map(s=>s[0]).join('').slice(0,2)}); await user.save();}
const token=jwt.sign({id:user._id},process.env.JWT_SECRET||'devsecret',{expiresIn:'30d'}); res.json({token,user});});
module.exports=router;