import express from "express";
import * as userController from "../controllers/users.js";
import passport from "passport";
import { UnauthenticatedError } from "../errors/index.js";

const router = express.Router();

router.post("/register", userController.createUser);

router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return next(
        new UnauthenticatedError(
          info?.message || "Invalid username or password",
        ),
      );
    }

    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.json({
        success: true,
        user: { id: user.id, email: user.email },
      });
    });
  })(req, res, next);
});

router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("session_id");
      res.redirect("/");
    });
  });
});

export default router;
