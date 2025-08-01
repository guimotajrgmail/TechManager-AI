import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as lex from 'aws-cdk-lib/aws-lex';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';
import * as tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as path from 'path';

interface AiServicesStackProps extends cdk.StackProps {
  userPool: cognito.UserPool;
  dynamoTables: {
    serviceRequests: dynamodb.Table;
    technicians: dynamodb.Table;
    schedules: dynamodb.Table;
    [key: string]: dynamodb.Table;
  };
  documentsBucket: s3.Bucket;
}

export class AiServicesStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: AiServicesStackProps) {
    super(scope, id, props);

    // Create Lambda execution role with AI service permissions
    const aiLambdaRole = new iam.Role(this, 'AiLambdaExecutionRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Add permissions for AI services
    aiLambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'bedrock:InvokeModel',
          'rekognition:DetectLabels',
          'rekognition:DetectText',
          'rekognition:DetectAnomalies',
          'textract:AnalyzeDocument',
          'textract:DetectDocumentText',
          'comprehend:DetectEntities',
          'comprehend:DetectSentiment',
          'forecast:CreateForecast',
          'forecast:QueryForecast',
        ],
        resources: ['*'],
      })
    );

    // Grant access to DynamoDB tables
    Object.values(props.dynamoTables).forEach(table => {
      table.grantReadWriteData(aiLambdaRole);
    });

    // Grant access to S3 bucket
    props.documentsBucket.grantReadWrite(aiLambdaRole);

    // Create Lambda functions for AI services
    const documentProcessingFunction = new lambda.Function(this, 'DocumentProcessingFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/ai-assistant/dist/document-processing')),
      environment: {
        DOCUMENTS_TABLE: props.dynamoTables.documents.tableName,
        DOCUMENTS_BUCKET: props.documentsBucket.bucketName,
      },
      role: aiLambdaRole,
      timeout: cdk.Duration.seconds(60),
      memorySize: 512,
    });

    const imageAnalysisFunction = new lambda.Function(this, 'ImageAnalysisFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/ai-assistant/dist/image-analysis')),
      environment: {
        EQUIPMENTS_TABLE: props.dynamoTables.equipments.tableName,
        DOCUMENTS_BUCKET: props.documentsBucket.bucketName,
      },
      role: aiLambdaRole,
      timeout: cdk.Duration.seconds(60),
      memorySize: 512,
    });

    const routeOptimizationFunction = new lambda.Function(this, 'RouteOptimizationFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/ai-assistant/dist/route-optimization')),
      environment: {
        SERVICE_REQUESTS_TABLE: props.dynamoTables.serviceRequests.tableName,
        TECHNICIANS_TABLE: props.dynamoTables.technicians.tableName,
        SCHEDULES_TABLE: props.dynamoTables.schedules.tableName,
      },
      role: aiLambdaRole,
      timeout: cdk.Duration.seconds(300), // 5 minutes for complex optimization
      memorySize: 1024,
    });

    const predictiveMaintenanceFunction = new lambda.Function(this, 'PredictiveMaintenanceFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/ai-assistant/dist/predictive-maintenance')),
      environment: {
        EQUIPMENTS_TABLE: props.dynamoTables.equipments.tableName,
        SERVICE_REQUESTS_TABLE: props.dynamoTables.serviceRequests.tableName,
      },
      role: aiLambdaRole,
      timeout: cdk.Duration.seconds(60),
      memorySize: 512,
    });

    const lexFulfillmentFunction = new lambda.Function(this, 'LexFulfillmentFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../packages/ai-assistant/dist/lex-fulfillment')),
      environment: {
        SERVICE_REQUESTS_TABLE: props.dynamoTables.serviceRequests.tableName,
        CUSTOMERS_TABLE: props.dynamoTables.customers.tableName,
        SCHEDULES_TABLE: props.dynamoTables.schedules.tableName,
      },
      role: aiLambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    // Create Step Function for scheduling workflow
    const getAvailableTechnicians = new tasks.LambdaInvoke(this, 'GetAvailableTechnicians', {
      lambdaFunction: routeOptimizationFunction,
      payload: stepfunctions.TaskInput.fromObject({
        action: 'getAvailableTechnicians',
        serviceRequestId: stepfunctions.JsonPath.stringAt('$.serviceRequestId'),
        date: stepfunctions.JsonPath.stringAt('$.date'),
      }),
      resultPath: '$.availableTechnicians',
    });

    const optimizeRoutes = new tasks.LambdaInvoke(this, 'OptimizeRoutes', {
      lambdaFunction: routeOptimizationFunction,
      payload: stepfunctions.TaskInput.fromObject({
        action: 'optimizeRoutes',
        technicians: stepfunctions.JsonPath.stringAt('$.availableTechnicians.Payload.technicians'),
        serviceRequests: stepfunctions.JsonPath.stringAt('$.serviceRequests'),
      }),
      resultPath: '$.optimizedRoutes',
    });

    const scheduleAppointments = new tasks.LambdaInvoke(this, 'ScheduleAppointments', {
      lambdaFunction: routeOptimizationFunction,
      payload: stepfunctions.TaskInput.fromObject({
        action: 'scheduleAppointments',
        optimizedRoutes: stepfunctions.JsonPath.stringAt('$.optimizedRoutes.Payload.routes'),
      }),
      resultPath: '$.schedulingResult',
    });

    const notifyTechnicians = new stepfunctions.Pass(this, 'NotifyTechnicians', {
      parameters: {
        message: 'Technicians would be notified here',
      },
      resultPath: '$.notificationResult',
    });

    const schedulingWorkflow = new stepfunctions.StateMachine(this, 'SchedulingWorkflow', {
      definition: getAvailableTechnicians
        .next(optimizeRoutes)
        .next(scheduleAppointments)
        .next(notifyTechnicians),
      timeout: cdk.Duration.minutes(5),
    });

    // Create Lex Bot
    const cfnBot = new lex.CfnBot(this, 'TechManagerBot', {
      dataPrivacy: {
        ChildDirected: false,
      },
      idleSessionTtlInSeconds: 300,
      name: 'TechManagerBot',
      roleArn: aiLambdaRole.roleArn,
      autoBuildBotLocales: true,
      botLocales: [
        {
          localeId: 'pt_BR',
          nluConfidenceThreshold: 0.4,
          voiceSettings: {
            voiceId: 'Camila',
          },
          intents: [
            {
              name: 'ScheduleServiceIntent',
              description: 'Intent to schedule a service request',
              sampleUtterances: [
                {
                  utterance: 'Quero agendar um serviço',
                },
                {
                  utterance: 'Preciso de um técnico',
                },
                {
                  utterance: 'Meu equipamento está com problema',
                },
                {
                  utterance: 'Agendar visita técnica',
                },
              ],
              intentClosingSetting: {
                closingResponse: {
                  messageGroups: [
                    {
                      message: {
                        plainTextMessage: {
                          value: 'Seu agendamento foi realizado com sucesso!',
                        },
                      },
                    },
                  ],
                },
              },
              fulfillmentCodeHook: {
                enabled: true,
              },
              slots: [
                {
                  name: 'EquipmentType',
                  description: 'The type of equipment that needs service',
                  slotTypeName: 'AMAZON.AlphaNumeric',
                  valueElicitationSetting: {
                    slotConstraint: 'Required',
                    promptSpecification: {
                      messageGroups: [
                        {
                          message: {
                            plainTextMessage: {
                              value: 'Qual é o tipo do equipamento?',
                            },
                          },
                        },
                      ],
                      maxRetries: 3,
                    },
                  },
                },
                {
                  name: 'ServiceDate',
                  description: 'The date for the service',
                  slotTypeName: 'AMAZON.Date',
                  valueElicitationSetting: {
                    slotConstraint: 'Required',
                    promptSpecification: {
                      messageGroups: [
                        {
                          message: {
                            plainTextMessage: {
                              value: 'Para qual data você gostaria de agendar o serviço?',
                            },
                          },
                        },
                      ],
                      maxRetries: 3,
                    },
                  },
                },
                {
                  name: 'ServiceTime',
                  description: 'The time for the service',
                  slotTypeName: 'AMAZON.Time',
                  valueElicitationSetting: {
                    slotConstraint: 'Required',
                    promptSpecification: {
                      messageGroups: [
                        {
                          message: {
                            plainTextMessage: {
                              value: 'Qual horário você prefere?',
                            },
                          },
                        },
                      ],
                      maxRetries: 3,
                    },
                  },
                },
                {
                  name: 'ProblemDescription',
                  description: 'Description of the problem',
                  slotTypeName: 'AMAZON.AlphaNumeric',
                  valueElicitationSetting: {
                    slotConstraint: 'Required',
                    promptSpecification: {
                      messageGroups: [
                        {
                          message: {
                            plainTextMessage: {
                              value: 'Pode descrever o problema que está tendo?',
                            },
                          },
                        },
                      ],
                      maxRetries: 2,
                    },
                  },
                },
              ],
            },
            {
              name: 'CheckServiceStatusIntent',
              description: 'Intent to check the status of a service request',
              sampleUtterances: [
                {
                  utterance: 'Qual o status do meu chamado',
                },
                {
                  utterance: 'Onde está meu técnico',
                },
                {
                  utterance: 'Verificar agendamento',
                },
              ],
              intentClosingSetting: {
                closingResponse: {
                  messageGroups: [
                    {
                      message: {
                        plainTextMessage: {
                          value: 'Obrigado por verificar o status do seu chamado.',
                        },
                      },
                    },
                  ],
                },
              },
              fulfillmentCodeHook: {
                enabled: true,
              },
              slots: [
                {
                  name: 'ServiceRequestId',
                  description: 'The ID of the service request',
                  slotTypeName: 'AMAZON.AlphaNumeric',
                  valueElicitationSetting: {
                    slotConstraint: 'Required',
                    promptSpecification: {
                      messageGroups: [
                        {
                          message: {
                            plainTextMessage: {
                              value: 'Qual é o número do seu chamado?',
                            },
                          },
                        },
                      ],
                      maxRetries: 3,
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    });

    // Grant Lex permission to invoke the fulfillment Lambda
    lexFulfillmentFunction.addPermission('LexInvocationPermission', {
      principal: new iam.ServicePrincipal('lexv2.amazonaws.com'),
      action: 'lambda:InvokeFunction',
      sourceArn: `arn:aws:lexv2:${this.region}:${this.account}:bot/${cfnBot.attrId}`,
    });

    // Outputs
    new cdk.CfnOutput(this, 'DocumentProcessingFunctionArn', {
      value: documentProcessingFunction.functionArn,
    });
    new cdk.CfnOutput(this, 'ImageAnalysisFunctionArn', {
      value: imageAnalysisFunction.functionArn,
    });
    new cdk.CfnOutput(this, 'RouteOptimizationFunctionArn', {
      value: routeOptimizationFunction.functionArn,
    });
    new cdk.CfnOutput(this, 'SchedulingWorkflowArn', {
      value: schedulingWorkflow.stateMachineArn,
    });
    new cdk.CfnOutput(this, 'LexBotId', {
      value: cfnBot.attrId,
    });
  }
}