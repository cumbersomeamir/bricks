import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';
import { logger } from '../utils/logger';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isVerified: boolean;
  };
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Access token required',
        message: 'Please provide a valid Bearer token'
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!process.env.JWT_SECRET) {
      logger.error('JWT_SECRET not configured');
      res.status(500).json({
        error: 'Server configuration error',
        message: 'Authentication service unavailable'
      });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
    
    // Check if session exists and is valid
    const session = await prisma.session.findFirst({
      where: {
        token: token,
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isVerified: true,
            isActive: true
          }
        }
      }
    });

    if (!session || !session.user) {
      res.status(401).json({
        error: 'Invalid or expired session',
        message: 'Please login again'
      });
      return;
    }

    if (!session.user.isActive) {
      res.status(403).json({
        error: 'Account deactivated',
        message: 'Your account has been deactivated. Please contact support.'
      });
      return;
    }

    // Update last used timestamp
    await prisma.session.update({
      where: { id: session.id },
      data: { lastUsedAt: new Date() }
    });

    // Attach user to request
    req.user = session.user;
    
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        error: 'Invalid token',
        message: 'Please provide a valid authentication token'
      });
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        error: 'Token expired',
        message: 'Your session has expired. Please login again.'
      });
      return;
    }

    res.status(500).json({
      error: 'Authentication error',
      message: 'An error occurred during authentication'
    });
  }
};

export const requireVerifiedUser = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user?.isVerified) {
    res.status(403).json({
      error: 'Email verification required',
      message: 'Please verify your email address before proceeding'
    });
    return;
  }
  next();
};

export const requireKYCApproved = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
      return;
    }

    const kycProfile = await prisma.kYCProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!kycProfile || kycProfile.status !== 'APPROVED') {
      res.status(403).json({
        error: 'KYC verification required',
        message: 'Please complete KYC verification before proceeding'
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('KYC verification check error:', error);
    res.status(500).json({
      error: 'Verification error',
      message: 'An error occurred while checking verification status'
    });
  }
};
