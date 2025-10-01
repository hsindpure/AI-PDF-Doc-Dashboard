// frontend/src/components/FileUpload.js
import React, { useState } from 'react';
import { 
  Upload, 
  Button, 
  Typography, 
  Progress, 
  Card, 
  Space, 
  Alert,
  Row,
  Col,
  Switch,
  Spin,
  Descriptions,
  Steps
} from 'antd';
import { 
  InboxOutlined, 
  ArrowLeftOutlined, 
  FileTextOutlined,
  CheckCircleOutlined,
  SunOutlined,
  MoonOutlined,
  BarChartOutlined,
  RocketOutlined,
  LoadingOutlined,
  CloudUploadOutlined,
  SafetyOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import { apiService } from '../services/api';

const { Title, Paragraph, Text } = Typography;
const { Dragger } = Upload;
const { Step } = Steps;

const FileUpload = ({ onFileUploaded, onBack, onToggleTheme, isDarkMode }) => {
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStage, setProcessingStage] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleUpload = async (file) => {
    try {
      setUploading(true);
      setProcessing(false);
      setError(null);
      setUploadProgress(0);
      setSuccess(false);
      setUploadResult(null);
      setProcessingStage('');
      setCurrentStep(0);

      console.log('Starting file upload:', file.name);

      const result = await apiService.uploadFile(file, (progress) => {
        setUploadProgress(progress);
        if (progress === 100) {
          setUploading(false);
          setProcessing(true);
          setCurrentStep(1);
          setProcessingStage('Extracting text from document...');
        }
      });

      const stages = [
        'Extracting text from document...',
        'Analyzing content with AI...',
        'Checking for numerical data...',
        'Generating dashboard structure...',
        'Finalizing results...'
      ];

      for (let i = 0; i < stages.length; i++) {
        setProcessingStage(stages[i]);
        setCurrentStep(2 + (i * 0.2));
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      setProcessing(false);
      setSuccess(true);
      setCurrentStep(3);
      setUploadResult(result);

      console.log('Upload completed:', result);

      setTimeout(() => {
        onFileUploaded(result);
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.message || 'Upload failed. Please try again.');
      setUploading(false);
      setProcessing(false);
      setUploadProgress(0);
      setCurrentStep(0);
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    accept: '.pdf,.png,.jpg,.jpeg',
    showUploadList: false,
    beforeUpload: (file) => {
      const isValidType = file.type === 'application/pdf' || 
                         file.type === 'image/png' ||
                         file.type === 'image/jpeg' ||
                         file.type === 'image/jpg' ||
                         file.name.toLowerCase().endsWith('.pdf') ||
                         file.name.toLowerCase().endsWith('.png') ||
                         file.name.toLowerCase().endsWith('.jpg') ||
                         file.name.toLowerCase().endsWith('.jpeg');

      if (!isValidType) {
        setError('Please upload only PDF or image files (PNG, JPG, JPEG)');
        return false;
      }

      const maxSize = file.type === 'application/pdf' ? 50 * 1024 * 1024 : 20 * 1024 * 1024;
      if (file.size > maxSize) {
        const limit = file.type === 'application/pdf' ? '50MB' : '20MB';
        setError(`File size must be less than ${limit}`);
        return false;
      }

      handleUpload(file);
      return false;
    }
  };

  const processSteps = [
    { title: 'Upload', icon: <CloudUploadOutlined /> },
    { title: 'Extract', icon: <FileTextOutlined /> },
    { title: 'Analyze', icon: <ThunderboltOutlined /> },
    { title: 'Complete', icon: <CheckCircleOutlined /> }
  ];

  return (
    <div style={{ minHeight: '100vh', background: isDarkMode ? '#141414' : '#f0f2f5' }}>
      {/* Header */}
      <div style={{ 
        padding: '20px 48px', 
        background: isDarkMode ? '#001529' : '#fff',
        borderBottom: `1px solid ${isDarkMode ? '#434343' : '#e8e8e8'}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={onBack}
            style={{ color: isDarkMode ? '#fff' : '#000' }}
            size="large"
          >
            Back
          </Button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <BarChartOutlined style={{ fontSize: '24px', color: '#fff' }} />
            </div>
            <div>
              <Title level={4} style={{ margin: 0, color: isDarkMode ? '#fff' : '#000' }}>
                Upload Your Document
              </Title>
              <Text style={{ fontSize: '12px', color: isDarkMode ? '#a0a0a0' : '#666' }}>
                Step 1 of 3 - File Upload
              </Text>
            </div>
          </div>
        </div>
        {/* <Space size="large">
          <Space>
            <SunOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
            <Switch checked={isDarkMode} onChange={onToggleTheme} />
            <MoonOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
          </Space>
        </Space> */}
      </div>

      {/* Main Content */}
      <div style={{ padding: '30px 24px', maxWidth: '1000px', margin: '0 auto' }}>
        {/* Progress Steps */}
        <Card style={{
          background: isDarkMode ? '#1f1f1f' : '#fff',
          borderColor: isDarkMode ? '#434343' : '#f0f0f0',
          borderRadius: '16px',
          marginBottom: '32px',
          border: 'none',
          boxShadow: isDarkMode 
            ? '0 4px 12px rgba(0,0,0,0.3)'
            : '0 4px 12px rgba(0,0,0,0.08)'
        }}>
          <Steps current={currentStep} style={{ padding: '0px 0' }}>
            {processSteps.map((step, index) => (
              <Step 
                key={index} 
                title={step.title} 
                icon={step.icon}
              />
            ))}
          </Steps>
        </Card>

        {/* Upload Section */}
        <Card 
          style={{ 
            background: isDarkMode ? '#1f1f1f' : '#fff',
            borderColor: isDarkMode ? '#434343' : '#f0f0f0',
            borderRadius: '16px',
            border: 'none',
            boxShadow: isDarkMode 
              ? '0 4px 12px rgba(0,0,0,0.3)'
              : '0 4px 12px rgba(0,0,0,0.08)'
          }}
        >
          {!uploading && !processing && !success && (
            <>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                <Title level={2} style={{ color: isDarkMode ? '#fff' : '#000', marginBottom: '16px' }}>
                  Upload Your Document
                </Title>
                <Paragraph style={{ fontSize: '18px', color: isDarkMode ? '#a0a0a0' : '#666', marginBottom: '0' }}>
                  Drag and drop your file or click to browse
                </Paragraph>
              </div>

              <Dragger 
                {...uploadProps}
                style={{ 
                  backgroundColor: isDarkMode ? '#2a2a2a' : '#fafafa',
                  borderColor: isDarkMode ? '#434343' : '#d9d9d9',
                  borderWidth: '2px',
                  borderStyle: 'dashed',
                  borderRadius: '12px',
                  padding: '30px 20px'
                }}
              >
                <p style={{ marginBottom: '24px' }}>
                  <InboxOutlined style={{ fontSize: '72px', color: '#1890ff' }} />
                </p>
                <Title level={3} style={{ color: isDarkMode ? '#fff' : '#000', marginBottom: '16px' }}>
                  Drop your file here
                </Title>
                <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666', fontSize: '16px', marginBottom: '24px' }}>
                  Support for PDF documents and images (PNG, JPG, JPEG)
                  <br />
                  Maximum file size: 50MB for PDF, 20MB for images
                </Paragraph>
                
                <Button type="primary" size="large" style={{ marginTop: '16px', borderRadius: '8px', height: '48px', padding: '0 32px' }}>
                  Browse Files
                </Button>
              </Dragger>

              {/* Feature Badges */}
              <Row gutter={16} style={{ marginTop: '32px' }}>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '16px' }}>
                    <SafetyOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '8px' }} />
                    <Text style={{ display: 'block', color: isDarkMode ? '#a0a0a0' : '#666', fontSize: '12px' }}>
                      Secure Processing
                    </Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '16px' }}>
                    <ThunderboltOutlined style={{ fontSize: '32px', color: '#fa8c16', marginBottom: '8px' }} />
                    <Text style={{ display: 'block', color: isDarkMode ? '#a0a0a0' : '#666', fontSize: '12px' }}>
                      Fast Analysis
                    </Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '16px' }}>
                    <CheckCircleOutlined style={{ fontSize: '32px', color: '#1890ff', marginBottom: '8px' }} />
                    <Text style={{ display: 'block', color: isDarkMode ? '#a0a0a0' : '#666', fontSize: '12px' }}>
                      Quality Verified
                    </Text>
                  </div>
                </Col>
              </Row>
            </>
          )}

          {uploading && (
            <div style={{ textAlign: 'center', padding: '60px 40px' }}>
              <Spin size="large" indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1890ff' }} />} />
              <Title level={3} style={{ marginTop: '32px', marginBottom: '24px', color: isDarkMode ? '#fff' : '#000' }}>
                Uploading your document...
              </Title>
              <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                <Progress 
                  percent={uploadProgress} 
                  status="active"
                  strokeColor={{
                    '0%': '#667eea',
                    '100%': '#764ba2',
                  }}
                  strokeWidth={10}
                  style={{ marginBottom: '16px' }}
                />
                <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>
                  Please wait while we securely upload your file
                </Paragraph>
              </div>
            </div>
          )}

          {processing && (
            <div style={{ textAlign: 'center', padding: '60px 40px' }}>
              <div style={{
                width: '120px',
                height: '120px',
                margin: '0 auto 32px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'pulse 2s ease-in-out infinite'
              }}>
                <LoadingOutlined style={{ fontSize: 48, color: '#fff' }} />
              </div>
              <Title level={3} style={{ marginTop: '24px', marginBottom: '16px', color: isDarkMode ? '#fff' : '#000' }}>
                AI is analyzing your document
              </Title>
              <Paragraph style={{ 
                color: '#1890ff',
                fontSize: '18px',
                fontWeight: 'bold',
                marginBottom: '24px',
                minHeight: '28px'
              }}>
                {processingStage}
              </Paragraph>
              <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666', maxWidth: '500px', margin: '0 auto' }}>
                Our AI is extracting text, identifying patterns, and structuring your data. This may take a few moments for large documents.
              </Paragraph>
            </div>
          )}

          {success && uploadResult && (
            <div style={{ textAlign: 'center', padding: '60px 40px' }}>
              <div style={{
                width: '120px',
                height: '120px',
                margin: '0 auto 32px',
                background: '#52c41a',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CheckCircleOutlined style={{ fontSize: 64, color: '#fff' }} />
              </div>
              
              <Title level={3} style={{ color: isDarkMode ? '#fff' : '#000', marginBottom: '24px' }}>
                Document Processed Successfully!
              </Title>
              
              <Card 
                size="small" 
                style={{ 
                  marginBottom: '32px',
                  background: isDarkMode ? '#2a2a2a' : '#f9f9f9',
                  borderColor: isDarkMode ? '#434343' : '#f0f0f0',
                  maxWidth: '500px',
                  margin: '0 auto 32px',
                  borderRadius: '12px'
                }}
              >
                <Descriptions 
                  title={
                    <span style={{ color: isDarkMode ? '#fff' : '#000', fontSize: '16px' }}>
                      Analysis Results
                    </span>
                  }
                  column={1}
                  size="small"
                  labelStyle={{ fontWeight: 'bold', color: isDarkMode ? '#a0a0a0' : '#666' }}
                  contentStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                >
                  <Descriptions.Item label="File Name">
                    {uploadResult.preview?.fileName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Text style={{ color: uploadResult.hasData ? '#52c41a' : '#fa8c16', fontWeight: 'bold' }}>
                      {uploadResult.hasData ? '✓ Dashboard data found' : '⚠ No dashboard data found'}
                    </Text>
                  </Descriptions.Item>
                  {uploadResult.hasData && uploadResult.preview && (
                    <>
                      <Descriptions.Item label="Data Records">
                        <Text strong style={{ color: '#1890ff' }}>
                          {uploadResult.preview.dataRecords}
                        </Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Confidence Score">
                        <Progress 
                          percent={uploadResult.preview.confidence} 
                          size="small"
                          strokeColor="#52c41a"
                        />
                      </Descriptions.Item>
                    </>
                  )}
                </Descriptions>
              </Card>

              <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666', marginBottom: '24px', fontSize: '15px' }}>
                {uploadResult.hasData ? 
                  '🎉 Great! Your document contains analyzable data. Redirecting to dashboard...' : 
                  'Document processed but no suitable data found for dashboard creation'
                }
              </Paragraph>

              {uploadResult.hasData && (
                <Button
                  type="primary"
                  size="large"
                  icon={<RocketOutlined />}
                  onClick={() => onFileUploaded(uploadResult)}
                  style={{ 
                    fontSize: '18px', 
                    padding: '0 48px',
                    height: '56px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none'
                  }}
                >
                  View Measures & Dimesions
                </Button>
              )}
            </div>
          )}

          {error && (
            <Alert
              message="Processing Error"
              description={error}
              type="error"
              showIcon
              style={{ marginTop: '24px', borderRadius: '8px' }}
              action={
                <Button size="small" onClick={() => setError(null)} type="primary">
                  Try Again
                </Button>
              }
            />
          )}
        </Card>

      
      </div>

      {/* Add animation keyframes */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
              box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.7);
            }
            50% {
              transform: scale(1.05);
              box-shadow: 0 0 0 20px rgba(102, 126, 234, 0);
            }
          }
        `}
      </style>
    </div>
  );
};

export default FileUpload;