//                id SERIAL PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 amount DECIMAL(10,2) NOT NULL,
//                 category VARCHAR(100) NOT NULL, // -FOOD , TRANSPORT , HOME,SHOPPING,HEALTH,EDUCATION ,ENTERTAINEMENT,BUISNESS.
//                 expense_date DATE NOT NULL,

import { pool } from "../config/db.js";

export const addExpense = async (req, res) => {
    const { monthlyIncome, amount, category } = req.body;
    const user_id = req.user.id; // from middleware
    console.log(" income received :", monthlyIncome);

    if (!amount || !category) {
        return res.status(400).json({
            message: "All fields are required",
            success: false,
        });
    }

    try {
        const expense_date = new Date(); // date current

        await pool.query(
            `INSERT INTO expenses (user_id, income,amount, category, expense_date)
       VALUES ($1, $2, $3, $4,$5)`,
            [user_id, monthlyIncome, amount, category, expense_date],
        );

        return res.status(201).json({
            message: "Expense added successfully",
            success: true,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

// get Expenses by UserId wise

export const getExpensesByUserId = async (req, res) => {
    const user_id = req.user.id;

    try {
        const expenses = await pool.query(
            `SELECT * FROM expenses WHERE user_id = $1`,
            [user_id],
        );

        return res.status(200).json({
            success: true,
            expenses: expenses.rows,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

export const updateExpense = async (req, res) => {
    const id = req.query.expenseid; // correct name
    const { amount, category } = req.body;
    const user_id = req.user.id;
    const expense_date = new Date();

    if (!id) {
        return res.status(400).json({
            message: "Expense ID required",
            success: false,
        });
    }

    try {
        const result = await pool.query(
            `UPDATE expenses
       SET amount = $1,
           category = $2,
           expense_date = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
            [amount, category, expense_date, id, user_id],
        );

        console.log(result.rows[0]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Expense not found",
                success: false,
            });
        }

        return res.status(200).json({
            message: "Expense updated",
            success: true,
            expense: result.rows[0],
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

export const deleteExpense = async (req, res) => {
    const expenseid = req.query.expenseId;
    const user_id = req.user.id;

    try {
        const result = await pool.query(
            `DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING *`,
            [expenseid, user_id],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Expense not found",
                success: false,
            });
        }

        return res.status(200).json({
            message: "Expense deleted",
            success: true,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};
