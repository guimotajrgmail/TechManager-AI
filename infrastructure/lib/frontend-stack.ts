import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as path from 'path';

interface FrontendStackProps extends cdk.StackProps {
  userPool: cognito.UserPool;
  userPoolClient: cognito.UserPoolClient;
  apiEndpoint: string;
}

export class FrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FrontendStackProps) {
    super(scope, id, props);

    // Create S3 buckets for web applications
    const adminPortalBucket = new s3.Bucket(this, 'AdminPortalBucket', {
      websiteIndexDocument: 'index.html',
      websiteErrorDocument: 'index.html',
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only
      autoDeleteObjects: true, // For development only
    });

    const clientPortalBucket = new s3.Bucket(this, 'ClientPortalBucket', {
      websiteIndexDocument: 'index.html',
      websiteErrorDocument: 'index.html',
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only
      autoDeleteObjects: true, // For development only
    });

    // Create CloudFront Origin Access Identity
    const originAccessIdentity = new cloudfront.OriginAccessIdentity(this, 'OriginAccessIdentity');
    adminPortalBucket.grantRead(originAccessIdentity);
    clientPortalBucket.grantRead(originAccessIdentity);

    // Create CloudFront distributions
    const adminPortalDistribution = new cloudfront.Distribution(this, 'AdminPortalDistribution', {
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: new origins.S3Origin(adminPortalBucket, {
          originAccessIdentity,
        }),
        compress: true,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
        },
      ],
    });

    const clientPortalDistribution = new cloudfront.Distribution(this, 'ClientPortalDistribution', {
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: new origins.S3Origin(clientPortalBucket, {
          originAccessIdentity,
        }),
        compress: true,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
        },
      ],
    });

    // Create config files for frontend applications
    const adminConfigContent = JSON.stringify({
      region: this.region,
      userPoolId: props.userPool.userPoolId,
      userPoolWebClientId: props.userPoolClient.userPoolClientId,
      apiEndpoint: props.apiEndpoint,
    });

    const clientConfigContent = JSON.stringify({
      region: this.region,
      userPoolId: props.userPool.userPoolId,
      userPoolWebClientId: props.userPoolClient.userPoolClientId,
      apiEndpoint: props.apiEndpoint,
    });

    // Create temporary config files
    const adminConfigPath = path.join(__dirname, 'admin-config.json');
    const clientConfigPath = path.join(__dirname, 'client-config.json');

    // Deploy frontend applications (commented out for now as the build artifacts don't exist yet)
    /*
    new s3deploy.BucketDeployment(this, 'DeployAdminPortal', {
      sources: [
        s3deploy.Source.asset(path.join(__dirname, '../../packages/web/build')),
        s3deploy.Source.jsonData('config.json', JSON.parse(adminConfigContent)),
      ],
      destinationBucket: adminPortalBucket,
      distribution: adminPortalDistribution,
      distributionPaths: ['/*'],
    });

    new s3deploy.BucketDeployment(this, 'DeployClientPortal', {
      sources: [
        s3deploy.Source.asset(path.join(__dirname, '../../packages/client-portal/build')),
        s3deploy.Source.jsonData('config.json', JSON.parse(clientConfigContent)),
      ],
      destinationBucket: clientPortalBucket,
      distribution: clientPortalDistribution,
      distributionPaths: ['/*'],
    });
    */

    // Outputs
    new cdk.CfnOutput(this, 'AdminPortalUrl', {
      value: `https://${adminPortalDistribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, 'ClientPortalUrl', {
      value: `https://${clientPortalDistribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, 'AdminPortalBucketName', {
      value: adminPortalBucket.bucketName,
    });
    new cdk.CfnOutput(this, 'ClientPortalBucketName', {
      value: clientPortalBucket.bucketName,
    });
  }
}