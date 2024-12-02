import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtMiddleware implements NestMiddleware {
  private publicKey: string;

  constructor(private readonly configService: ConfigService) {
    this.publicKey = configService.get('JWT_PUBLIC_KEY');
  }

  use(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.split(' ')[1];
    // console.log(token);
    jwt.verify(
      token,
      this.publicKey,
      { algorithms: ['RS256'] },
      (err, decoded) => {
        if (err) {
          console.log(err);
          throw new UnauthorizedException(err);
        }
        req['user'] = decoded;
        next();
      },
    );
  }
}
