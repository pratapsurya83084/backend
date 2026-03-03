import { pool } from "../config/db.js";
import dotenv from 'dotenv';

export const createExpenseTable = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS expenses (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                income DECIMAL(10,2),
                amount DECIMAL(10,2) NOT NULL,
                category VARCHAR(100) NOT NULL,
                expense_date DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        console.log("✅ Expense table created successfully");
    } catch (error) {
        console.error("❌ Error creating expense table:", error);
    }
};