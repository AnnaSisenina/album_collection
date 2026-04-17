import { StatusCodes } from 'http-status-codes'
import { APIError } from '../errors/index.js'

const errorHandlerMiddleware = (err,_req,res,_next) => {
  console.log(err)

  if(err instanceof APIError) {
    return res.status(err.statusCode).json({ error: err.message })
  }
  
  else if (err.name === 'ValidationError') {
    let errors = {}
    Object.keys(err.errors).forEach((key) => {
      errors[key] = err.errors[key].message
    })
    return res.status(StatusCodes.BAD_REQUEST).send(errors)
  }
  
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'There was an error, please try again' })
}

export default errorHandlerMiddleware

