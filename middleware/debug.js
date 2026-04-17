import { UnauthorizedError } from "../errors/index.js";

export const requireDebug = (req, res, next) => {
  const debug = req.query.debug

  if (!debug || debug !== 'true') {
    throw new UnauthorizedError('Debug mode required. Add ?debug=true to access this endpoint')
  }

  req.debugMode = true
  next()
}