import User from "../models/user.js";
import APIError from "../errors/apierror.js";
import { StatusCodes } from "http-status-codes";

export async function createUser(req, res) {
  const { name, email, password, passwordConfirm } = req.body;

  if (!name || !email || !password || !passwordConfirm) {
    throw new APIError("All fields are required", StatusCodes.BAD_REQUEST);
  }

  if (password !== passwordConfirm) {
    throw new APIError("Passwords don't match", StatusCodes.BAD_REQUEST);
  }

  try {
    const user = await User.create({ name, email, password });
    res.status(StatusCodes.CREATED).json({ user: { id: user._id } });
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new APIError(error.message, StatusCodes.BAD_REQUEST);
    }
    throw new APIError(error.message, StatusCodes.INTERNAL_SERVER_ERROR);
  }
}

export async function getAllUsers(req, res) {
  const users = await User.find();
  res.json(users);
};

export async function deleteUser(req, res) {
  await User.findByIdAndDelete(req.params.id);
  res.status(204).end();
};