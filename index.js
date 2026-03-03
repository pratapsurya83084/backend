import { Pool } from "pg";
import express from "express";
import dotenv from "dotenv";
import { createUserTable } from "./models/User.js";
import { createExpenseTable } from "./models/Expense.js";
import userRouter from './routes/userRouter.js'
import ExpenseRouter from './routes/ExpenseRouter.js';
import cors from 'cors';
import cookieParser from "cookie-parser";



dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin:"https://trackexpense.netlify.app/",    //"http://localhost:5173",
    credentials:true

}))


export const initModels = async () => {
    try {
        //here just model name then automatically create all tables

        await createUserTable();
        await createExpenseTable();
        // console.log("🔥 All tables initialized");

    } catch (error) {
        console.error("❌ Error initializing tables:", error.message);
    }

    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
};


app.use("/api",userRouter);
app.use("/api/expense",ExpenseRouter);

initModels();
