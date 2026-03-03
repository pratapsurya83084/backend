import express from 'express';
import { addExpense, deleteExpense, getExpensesByUserId, updateExpense } from '../controllers/ExpenseController.js';
import { AuthMiddleware } from '../middleware/AuthMiddleware.js';



const router = express.Router();


router.post("/add-expense",AuthMiddleware,addExpense);
router.get("/getall-expense",AuthMiddleware,getExpensesByUserId);
router.patch("/update-expense",AuthMiddleware,updateExpense);
router.delete("/delete-expense",AuthMiddleware,deleteExpense);


export default router;



// addExpense