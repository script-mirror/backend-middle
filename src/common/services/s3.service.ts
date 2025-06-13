import { Injectable, Logger } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service {
  private s3: S3;
  private readonly logger = new Logger(S3Service.name);
  bucketName: string;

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

  setBucketName(bucketName: string): void {
    this.bucketName = bucketName;
    this.logger.log(`Bucket name set to: ${bucketName}`);
  }

  async uploadJson(id: string, data: any): Promise<void> {
    this.logger.debug(`Uploading JSON for ID: ${id}`);
    const params = {
      Bucket: this.bucketName,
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
      Bucket: this.bucketName,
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

  /**
   * Upload a file to S3 with custom key and content type
   * @param key S3 object key
   * @param body File content as Buffer
   * @param contentType Content type (default: application/octet-stream)
   * @returns Promise<void>
   */
  async uploadFile(key: string, body: Buffer, contentType: string = 'application/octet-stream'): Promise<void> {
    this.logger.debug(`Uploading file for key: ${key}`);
    const params = {
      Bucket: this.bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    };

    try {
      await this.s3.putObject(params).promise();
      this.logger.log(`Successfully uploaded file for key: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to upload file for key: ${key}`, error.stack);
      throw error;
    }
  }

  /**
   * Download a file from S3 and return as Buffer
   * @param s3Key S3 object key
   * @returns Promise<Buffer>
   */
  async downloadFileAsBuffer(s3Key: string): Promise<Buffer> {
    this.logger.debug(`Downloading file as buffer for key: ${s3Key}`);
    const params = {
      Bucket: this.bucketName,
      Key: s3Key,
    };

    try {
      const data = await this.s3.getObject(params).promise();
      this.logger.log(`Successfully downloaded file as buffer for key: ${s3Key}`);
      return data.Body as Buffer;
    } catch (error) {
      this.logger.error(`Failed to download file as buffer for key: ${s3Key}`, error.stack);
      throw error;
    }
  }

  async deleteObject(id: string): Promise<void> {
    this.logger.debug(`Deleting object for ID: ${id}`);
    const params = {
      Bucket: this.bucketName,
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
