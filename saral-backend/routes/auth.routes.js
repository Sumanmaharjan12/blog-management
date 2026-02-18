// auth routes

const express =require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware')
const authController = require('../controllers/auth.controller');

// routes
router.post('/signup',authController.signup);
router.post('/login',authController.login);
router.get('/count',authenticate,authController.getUserCount);
router.get('/search',authController.searchUsers)

module.exports=router;