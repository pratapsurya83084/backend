import jwt from "jsonwebtoken";

export const AuthMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token; // safe access
    console.log("token is reecieve ? ",token);

    if (!token) {
      return res.status(403).json({
        message: "Unauthorized User",
        success: false,
      });
    }

    const decodedToken = jwt.verify(token, process.env.SECRET_KEY);
console.log("decoded tokn :",decodedToken);
    if (!decodedToken) {
      return res.status(401).json({
        message: "Unauthorized User, Please login",
        success: false,
      });
    }

    req.user = decodedToken; // store user info
    next();

  } catch (error) {
    console.log("error while verifying token:", error);
    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};