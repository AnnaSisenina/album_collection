import { UnauthenticatedError, APIError } from "../errors/index.js";
import { StatusCodes } from "http-status-codes";

const authUser = async (req, _res, next) => {
  if (req.isAuthenticated()) {
    return next()
  }
  throw new UnauthenticatedError("Please log in to continue");
};


const authPerms = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      console.log(req.user);
      throw new APIError('Unauthorized to access this route', StatusCodes.FORBIDDEN)
    }
    next()
  }
}

export { authUser, authPerms }

