import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  let token

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any
    ;(req as any).user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorized' })
  }
}
