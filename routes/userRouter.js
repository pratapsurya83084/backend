import express from 'express';
import { craeteUser, DeleteUserById, getAllUser, getUserProfile, LoginUser, logout, updateUser } from '../controllers/UserController.js';
import { AuthMiddleware } from '../middleware/AuthMiddleware.js';

const router = express.Router();


router.post("/user/create",craeteUser);
router.post("/user/login",LoginUser);
router.get("/user/getUserAll",getAllUser);
router.delete("/user/deleteByid",DeleteUserById);
router.post("/user/logout",logout);
router.get("/user/getUserProfile",AuthMiddleware,getUserProfile);
router.post("/user/update-profile",AuthMiddleware,updateUser);


export default  router;