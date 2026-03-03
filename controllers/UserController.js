//   CREATE TABLE IF NOT EXISTS users (
//     id SERIAL PRIMARY KEY,
//     name VARCHAR(50) NOT NULL,
//     email VARCHAR(100) UNIQUE NOT NULL,
//     password VARCHAR(255) NOT NULL,
//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//   );

import { pool } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const craeteUser = async (req, res) => {
    //    return res.json({
    //     message:"hey iam call here"
    //    })

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "all fields are required",
            success: false,
        });
    }

    try {
        //but before insert user check user is alreay exists or not with that email
        const chekUsrExist = await pool.query(
            `SELECT *FROM users WHERE email=$1`,
            [email],
        );
        if (chekUsrExist.rows.length > 0) {
            return res.json({
                message:
                    "User already exists with that email ,Please Enter Other Email",
                success: false,
                status:400
            });
        }

        ///before store user password hash it
        const HashPassword = await bcrypt.hash(password, 10);
        // console.log("hashed password :", HashPassword);

        const usercreate = await pool.query(
            `INSERT INTO users(name,email,password) VALUES($1,$2,$3) RETURNING *`,
            [name, email, HashPassword],
        );

        if (usercreate.rows.length > 0) {
            return res.status(200).json({
                message: "User Created SuccessFull",
                success: true,
            });
        } else {
            return res.status(400).json({
                message: "failed to cration user ",
                success: false,
            });
        }
    } catch (error) {
        console.log("error while creating user :", error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

//login function

export const LoginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({
            message: "All fields are required",
            success: false,
            status:400
        });
    }

    try {
        // Check user exists
        const chekEmail = await pool.query(
            `SELECT * FROM users WHERE email = $1`,
            [email],
        );

        if (chekEmail.rows.length === 0) {
            return res.json({
                message: "Enter Valid Email",
                success: false,
                status:400
            });
        }

        const user = chekEmail.rows[0];

        // cmpare password with hashed passwordsd
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({
                message: "Enter Valid Password",
                success: false,
                status:400
            });
        }

        // gnenerate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.SECRET_KEY,
            { expiresIn: "1d" },
        );

  res.cookie("token", token, {
  httpOnly: false,
  secure: false, // set true in production (HTTPS)
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000, // 1 day
});
        return res.status(200).json({
            message: "User Logged Successfully",
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.log("error while user login:", error.message);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

//get All User

export const getAllUser = async (req, res) => {
    try {
        const Users = await pool.query(`SELECT * FROM users`);

        if (Users.rows.length > 0) {
            return res.status(200).json({
                message: "Users Retrieved Successfully",
                success: true,
                users: Users.rows,
            });
        }

        return res.status(404).json({
            message: "Users Not Found",
            users: [],
            success: false,
        });
    } catch (error) {
        console.log("error while Retrieving All User:", error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

//delete user by id

export const DeleteUserById = async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({
            message: "ID not found, please provide userId",
            success: false,
        });
    }

    try {
        const User = await pool.query(
            `DELETE FROM users WHERE id = $1 RETURNING *`,
            [userId],
        );

        if (User.rows.length > 0) {
            return res.status(200).json({
                message: "User Deleted Successfully",
                success: true,
                user: User.rows[0],
            });
        }

        return res.status(404).json({
            message: "User Not Found",
            success: false,
        });
    } catch (error) {
        console.log("error while Deleting User:", error);
        return res.status(500).json({
            message: error.message,
            success: false,
        });
    }
};

//update
export const updateUser = async (req, res) => {
//   const { id } = req.query; // user id from URL
const id = req.user.id
  const { name, email, password } = req.body;

  if (!id) {
    return res.status(400).json({
      message: "User id is required",
      success: false,
    });
  }

  try {
    // Check if user exists
    const userExist = await pool.query(
      `SELECT * FROM users WHERE id = $1`,
      [id]
    );

    if (userExist.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // If email is changing → check duplicate email
    if (email) {
      const emailCheck = await pool.query(
        `SELECT * FROM users WHERE email = $1 AND id != $2`,
        [email, id]
      );

      if (emailCheck.rows.length > 0) {
        return res.status(400).json({
          message: "Email already in use by another user",
          success: false,
        });
      }
    }

    // Hash password if provided
    let hashedPassword = userExist.rows[0].password;

    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    //  Update Query
    const updatedUser = await pool.query(
      `UPDATE users 
       SET name = $1, 
           email = $2, 
           password = $3
       WHERE id = $4
       RETURNING *`,
      [
        name || userExist.rows[0].name,
        email || userExist.rows[0].email,
        hashedPassword,
        id
      ]
    );

    return res.status(200).json({
      message: "User updated successfully",
      success: true,
      user: updatedUser.rows[0],
    });

  } catch (error) {
    console.log("Error updating user:", error);

    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};


//logout 
export const logout = (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });

    return res.status(200).json({
      message: "Logout successful",
      success: true,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};

//getProfile
export const getUserProfile = async (req, res) => {
  const userId = req.user.id;
  if (!userId) {
    return res.json({
        message:"user id not receive"
    })
  }

  try {
    const user = await pool.query(
      `SELECT id, name, email, created_at FROM users WHERE id = $1`,
      [userId]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      user: user.rows[0],
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};
