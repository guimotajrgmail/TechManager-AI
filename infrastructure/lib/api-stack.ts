import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as path from 'path';

interface ApiStackProps extends cdk.StackProps {
  userPool: cognito.UserPool;
  userPoolClient: cognito.UserPoolClient;
  dynamoTables: {
    serviceRequests: dynamodb.Table;
    technicians: dynamodb.Table;
    customers: dynamodb.Table;
    equipments: dynamodb.Table;
    schedules: dynamodb.Table;
    documents: dynamodb.Table;
  };
  bucket: s3.Bucket;
}

export class ApiStack extends cdk.Stack {
  public readonly apiEndpoint: string;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    // Create Lambda execution role
    const lambdaExecutionRole = new iam.Role(this, 'LambdaExecutionRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Add permissions to access DynamoDB tables
    Object.values(props.dynamoTables).forEach(table => {
      table.grantReadWriteData(lambdaExecutionRole);
    });

    // Add permissions to access S3 bucket
    props.bucket.grantReadWrite(lambdaExecutionRole);

    // Create Lambda functions for API endpoints
    const serviceRequestsFunction = new lambda.Function(this, 'ServiceRequestsFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/backend/dist/service-requests')),
      environment: {
        SERVICE_REQUESTS_TABLE: props.dynamoTables.serviceRequests.tableName,
        TECHNICIANS_TABLE: props.dynamoTables.technicians.tableName,
        CUSTOMERS_TABLE: props.dynamoTables.customers.tableName,
        SCHEDULES_TABLE: props.dynamoTables.schedules.tableName,
      },
      role: lambdaExecutionRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    const techniciansFunction = new lambda.Function(this, 'TechniciansFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/backend/dist/technicians')),
      environment: {
        TECHNICIANS_TABLE: props.dynamoTables.technicians.tableName,
        SCHEDULES_TABLE: props.dynamoTables.schedules.tableName,
        DOCUMENTS_TABLE: props.dynamoTables.documents.tableName,
      },
      role: lambdaExecutionRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    const customersFunction = new lambda.Function(this, 'CustomersFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/backend/dist/customers')),
      environment: {
        CUSTOMERS_TABLE: props.dynamoTables.customers.tableName,
        EQUIPMENTS_TABLE: props.dynamoTables.equipments.tableName,
        SERVICE_REQUESTS_TABLE: props.dynamoTables.serviceRequests.tableName,
      },
      role: lambdaExecutionRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    const equipmentsFunction = new lambda.Function(this, 'EquipmentsFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/backend/dist/equipments')),
      environment: {
        EQUIPMENTS_TABLE: props.dynamoTables.equipments.tableName,
        CUSTOMERS_TABLE: props.dynamoTables.customers.tableName,
      },
      role: lambdaExecutionRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    const documentsFunction = new lambda.Function(this, 'DocumentsFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/backend/dist/documents')),
      environment: {
        DOCUMENTS_TABLE: props.dynamoTables.documents.tableName,
        DOCUMENTS_BUCKET: props.bucket.bucketName,
      },
      role: lambdaExecutionRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    // Create API Gateway
    const api = new apigateway.RestApi(this, 'TechManagerApi', {
      restApiName: 'Tech Manager API',
      description: 'API for Tech Manager AI',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: apigateway.Cors.DEFAULT_HEADERS,
        maxAge: cdk.Duration.days(1),
      },
    });

    // Create Cognito Authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'TechManagerAuthorizer', {
      cognitoUserPools: [props.userPool],
    });

    const authorizerProps = {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    };

    // Create API resources
    const serviceRequestsResource = api.root.addResource('service-requests');
    const techniciansResource = api.root.addResource('technicians');
    const customersResource = api.root.addResource('customers');
    const equipmentsResource = api.root.addResource('equipments');
    const documentsResource = api.root.addResource('documents');

    // Add methods to resources
    // Service Requests
    serviceRequestsResource.addMethod('GET', new apigateway.LambdaIntegration(serviceRequestsFunction), authorizerProps);
    serviceRequestsResource.addMethod('POST', new apigateway.LambdaIntegration(serviceRequestsFunction), authorizerProps);
    
    const serviceRequestIdResource = serviceRequestsResource.addResource('{id}');
    serviceRequestIdResource.addMethod('GET', new apigateway.LambdaIntegration(serviceRequestsFunction), authorizerProps);
    serviceRequestIdResource.addMethod('PUT', new apigateway.LambdaIntegration(serviceRequestsFunction), authorizerProps);
    serviceRequestIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(serviceRequestsFunction), authorizerProps);

    // Technicians
    techniciansResource.addMethod('GET', new apigateway.LambdaIntegration(techniciansFunction), authorizerProps);
    techniciansResource.addMethod('POST', new apigateway.LambdaIntegration(techniciansFunction), authorizerProps);
    
    const technicianIdResource = techniciansResource.addResource('{id}');
    technicianIdResource.addMethod('GET', new apigateway.LambdaIntegration(techniciansFunction), authorizerProps);
    technicianIdResource.addMethod('PUT', new apigateway.LambdaIntegration(techniciansFunction), authorizerProps);
    technicianIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(techniciansFunction), authorizerProps);

    // Customers
    customersResource.addMethod('GET', new apigateway.LambdaIntegration(customersFunction), authorizerProps);
    customersResource.addMethod('POST', new apigateway.LambdaIntegration(customersFunction), authorizerProps);
    
    const customerIdResource = customersResource.addResource('{id}');
    customerIdResource.addMethod('GET', new apigateway.LambdaIntegration(customersFunction), authorizerProps);
    customerIdResource.addMethod('PUT', new apigateway.LambdaIntegration(customersFunction), authorizerProps);
    customerIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(customersFunction), authorizerProps);

    // Equipments
    equipmentsResource.addMethod('GET', new apigateway.LambdaIntegration(equipmentsFunction), authorizerProps);
    equipmentsResource.addMethod('POST', new apigateway.LambdaIntegration(equipmentsFunction), authorizerProps);
    
    const equipmentIdResource = equipmentsResource.addResource('{id}');
    equipmentIdResource.addMethod('GET', new apigateway.LambdaIntegration(equipmentsFunction), authorizerProps);
    equipmentIdResource.addMethod('PUT', new apigateway.LambdaIntegration(equipmentsFunction), authorizerProps);
    equipmentIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(equipmentsFunction), authorizerProps);

    // Documents
    documentsResource.addMethod('GET', new apigateway.LambdaIntegration(documentsFunction), authorizerProps);
    documentsResource.addMethod('POST', new apigateway.LambdaIntegration(documentsFunction), authorizerProps);
    
    const documentIdResource = documentsResource.addResource('{id}');
    documentIdResource.addMethod('GET', new apigateway.LambdaIntegration(documentsFunction), authorizerProps);
    documentIdResource.addMethod('PUT', new apigateway.LambdaIntegration(documentsFunction), authorizerProps);
    documentIdResource.addMethod('DELETE', new apigateway.LambdaIntegration(documentsFunction), authorizerProps);

    // Store API endpoint
    this.apiEndpoint = api.url;

    // Outputs
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: api.url,
    });
  }
}