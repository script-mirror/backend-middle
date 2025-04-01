import { Injectable, Logger } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service {
  private s3: S3;
  private readonly logger = new Logger(S3Service.name);

  constructor(private configService: ConfigService) {
    this.s3 = new S3({
      region: this.configService.get('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      },
    });
    this.logger.log('S3 Service initialized');
  }

  async uploadJson(id: string, data: any): Promise<void> {
    this.logger.debug(`Uploading JSON for ID: ${id}`);
    const params = {
      Bucket: this.configService.get('AWS_BUCKET_NAME'),
      Key: `${id}.json`,
      Body: JSON.stringify(data),
      ContentType: 'application/json',
    };

    try {
      await this.s3.putObject(params).promise();
      this.logger.log(`Successfully uploaded JSON for ID: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to upload JSON for ID: ${id}`, error.stack);
      throw error;
    }
  }

  async downloadJson(id: string): Promise<any> {
    this.logger.debug(`Downloading JSON for ID: ${id}`);
    const params = {
      Bucket: this.configService.get('AWS_BUCKET_NAME'),
      Key: `${id}.json`,
    };

    try {
      const data = await this.s3.getObject(params).promise();
      this.logger.log(`Successfully downloaded JSON for ID: ${id}`);
      return JSON.parse(data.Body.toString());
    } catch (error) {
      this.logger.error(`Failed to download JSON for ID: ${id}`, error.stack);
      throw error;
    }
  }

  async deleteObject(id: string): Promise<void> {
    this.logger.debug(`Deleting object for ID: ${id}`);
    const params = {
      Bucket: this.configService.get('AWS_BUCKET_NAME'),
      Key: `${id}.json`,
    };

    try {
      await this.s3.deleteObject(params).promise();
      this.logger.log(`Successfully deleted object for ID: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete object for ID: ${id}`, error.stack);
      throw error;
    }
  }
}
