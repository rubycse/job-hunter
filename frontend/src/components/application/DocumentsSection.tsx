import React, { useState } from 'react';
import { Table, Button, Tag, Select, Upload, Popconfirm, Space, message } from 'antd';
import { DownloadOutlined, DeleteOutlined, InboxOutlined } from '@ant-design/icons';
import { documentApi } from '../../services/api';
import type { DocumentInfo, DocumentType } from '../../types';

interface DocumentsSectionProps {
  applicationId: string;
  documents: DocumentInfo[];
  onDocumentsChange: () => void;
}

const documentTypeOptions: { label: string; value: DocumentType }[] = [
  { label: 'CV', value: 'CV' },
  { label: 'Cover Letter', value: 'COVER_LETTER' },
  { label: 'Job Posting', value: 'JOB_POSTING' },
  { label: 'Offer Letter', value: 'OFFER_LETTER' },
  { label: 'Other', value: 'OTHER' },
];

const docTypeColors: Record<DocumentType, string> = {
  CV: 'blue',
  COVER_LETTER: 'green',
  JOB_POSTING: 'orange',
  OFFER_LETTER: 'purple',
  OTHER: 'default',
};

const DocumentsSection: React.FC<DocumentsSectionProps> = ({
  applicationId,
  documents,
  onDocumentsChange,
}) => {
  const [selectedFileType, setSelectedFileType] = useState<DocumentType>('CV');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      await documentApi.upload(applicationId, file, selectedFileType);
      message.success('Document uploaded successfully');
      onDocumentsChange();
    } catch {
      message.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc: DocumentInfo) => {
    try {
      const blob = await documentApi.download(doc.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      message.error('Failed to download document');
    }
  };

  const handleDelete = async (docId: string) => {
    try {
      await documentApi.delete(docId);
      message.success('Document deleted successfully');
      onDocumentsChange();
    } catch {
      message.error('Failed to delete document');
    }
  };

  const columns = [
    {
      title: 'File Name',
      dataIndex: 'fileName',
      key: 'fileName',
    },
    {
      title: 'Type',
      dataIndex: 'fileType',
      key: 'fileType',
      render: (type: DocumentType) => (
        <Tag color={docTypeColors[type]}>
          {documentTypeOptions.find((o) => o.value === type)?.label || type}
        </Tag>
      ),
    },
    {
      title: 'Uploaded',
      dataIndex: 'uploadedAt',
      key: 'uploadedAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: DocumentInfo) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record)}
          >
            Download
          </Button>
          <Popconfirm
            title="Delete this document?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          marginBottom: 24,
          padding: 16,
          border: '1px solid #f0f0f0',
          borderRadius: 8,
          background: '#fafafa',
        }}
      >
        <Space align="start" size={16} style={{ marginBottom: 12 }}>
          <span style={{ lineHeight: '32px' }}>Document type:</span>
          <Select
            value={selectedFileType}
            onChange={setSelectedFileType}
            options={documentTypeOptions}
            style={{ width: 160 }}
          />
        </Space>
        <Upload.Dragger
          beforeUpload={(file) => {
            handleUpload(file);
            return false;
          }}
          showUploadList={false}
          disabled={uploading}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click or drag file to upload</p>
          <p className="ant-upload-hint">
            Upload a document for this application
          </p>
        </Upload.Dragger>
      </div>

      <Table
        dataSource={documents}
        columns={columns}
        rowKey="id"
        pagination={false}
        locale={{ emptyText: 'No documents uploaded' }}
      />
    </div>
  );
};

export default DocumentsSection;
