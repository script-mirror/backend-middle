import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

@Injectable()
export class PluviaAuthService {
    private authToken: string | null = null;
    private tokenExpiration: Date | null = null;

    constructor(private readonly httpService: HttpService, private readonly configService: ConfigService) {}

    async authenticate(username: string, password: string): Promise<string> {
        try {
            const url = 'https://api.pluvia.app/oauth';
            const response = await firstValueFrom(
                this.httpService.post<AuthTokenResponse>(
                    url,
                    `grant_type=password&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
                    {
                        headers: {
                            'accept': 'application/json, text/plain, */*',
                            'content-type': 'application/x-www-form-urlencoded',
                            'authorization': 'Basic Og==',
                            'cache-control': 'no-cache'
                        }
                    }
                )
            );

            this.authToken = response.data.access_token;
            // Set token expiration time (convert seconds to milliseconds)
            this.tokenExpiration = new Date(Date.now() + (response.data.expires_in * 1000));
            
            return this.authToken;
        } catch (error) {
            throw new Error(`Erro na autenticação com a API da Pluvia: ${error.message}`);
        }
    }

    async getToken(): Promise<string> {
        // Check if token exists and is still valid (with 5 min buffer)
        const username = this.configService.get('PLUVIA_USERNAME');
        const password = this.configService.get('PLUVIA_PASSWORD');
        
        const now = new Date();
        const isTokenValid = this.authToken && 
            this.tokenExpiration && 
            (this.tokenExpiration.getTime() - now.getTime() > 5 * 60 * 1000);
        
        if (!isTokenValid) {
            return this.authenticate(username, password);
        }
        
        return this.authToken;
    }
}