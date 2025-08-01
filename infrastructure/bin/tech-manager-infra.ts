#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { AuthStack } from '../lib/auth-stack';
import { StorageStack } from '../lib/storage-stack';
import { ApiStack } from '../lib/api-stack';
import { AiServicesStack } from '../lib/ai-services-stack';
import { FrontendStack } from '../lib/frontend-stack';

const app = new cdk.App();

// Define environment
const env = { 
  account: process.env.CDK_DEFAULT_ACCOUNT, 
  region: process.env.CDK_DEFAULT_REGION || 'us-east-1' 
};

// Create stacks
const storageStack = new StorageStack(app, 'TechManagerStorageStack', { env });
const authStack = new AuthStack(app, 'TechManagerAuthStack', { env });
const apiStack = new ApiStack(app, 'TechManagerApiStack', {
  env,
  userPool: authStack.userPool,
  userPoolClient: authStack.userPoolClient,
  dynamoTables: storageStack.tables,
  bucket: storageStack.documentsBucket
});
const aiServicesStack = new AiServicesStack(app, 'TechManagerAiServicesStack', {
  env,
  userPool: authStack.userPool,
  dynamoTables: storageStack.tables,
  documentsBucket: storageStack.documentsBucket
});
const frontendStack = new FrontendStack(app, 'TechManagerFrontendStack', {
  env,
  userPool: authStack.userPool,
  userPoolClient: authStack.userPoolClient,
  apiEndpoint: apiStack.apiEndpoint
});

// Add tags to all resources
cdk.Tags.of(app).add('Project', 'TechManagerAI');
cdk.Tags.of(app).add('Environment', 'Development');