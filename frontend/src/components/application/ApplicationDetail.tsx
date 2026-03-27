import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Descriptions,
  Tag,
  Rate,
  Tabs,
  Button,
  Popconfirm,
  Spin,
  Breadcrumb,
  Space,
  Typography,
  message,
} from 'antd';
import { EditOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { applicationApi, noteApi, documentApi } from '../../services/api';
import type { JobApplication, Note, DocumentInfo } from '../../types';
import EditApplicationModal from './EditApplicationModal';
import NotesSection from './NotesSection';
import DocumentsSection from './DocumentsSection';

const workModeLabels: Record<string, string> = {
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
  ONSITE: 'Onsite',
};

const jobTypeLabels: Record<string, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

const ApplicationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<JobApplication | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const fetchApplication = useCallback(async () => {
    if (!id) return;
    try {
      const data = await applicationApi.get(id);
      setApplication(data);
    } catch {
      message.error('Failed to load application');
      navigate('/');
    }
  }, [id, navigate]);

  const fetchNotes = useCallback(async () => {
    if (!id) return;
    try {
      const data = await noteApi.getForApplication(id);
      setNotes(data);
    } catch {
      message.error('Failed to load notes');
    }
  }, [id]);

  const fetchDocuments = useCallback(async () => {
    if (!id) return;
    try {
      const data = await documentApi.getForApplication(id);
      setDocuments(data);
    } catch {
      message.error('Failed to load documents');
    }
  }, [id]);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchApplication(), fetchNotes(), fetchDocuments()]);
      setLoading(false);
    };
    loadAll();
  }, [fetchApplication, fetchNotes, fetchDocuments]);

  const handleDelete = async () => {
    if (!id) return;
    try {
      await applicationApi.delete(id);
      message.success('Application deleted');
      navigate('/');
    } catch {
      message.error('Failed to delete application');
    }
  };

  const handleEditSuccess = (updated: JobApplication) => {
    setApplication(updated);
    setEditModalOpen(false);
  };

  const formatSalary = () => {
    if (!application) return '-';
    const { salaryMin, salaryMax, salaryCurrency } = application;
    if (!salaryMin && !salaryMax) return '-';
    const currency = salaryCurrency || '';
    if (salaryMin && salaryMax) return `${currency} ${salaryMin.toLocaleString()} - ${salaryMax.toLocaleString()}`;
    if (salaryMin) return `${currency} ${salaryMin.toLocaleString()}+`;
    return `Up to ${currency} ${salaryMax!.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!application) return null;

  const descriptionItems = [
    {
      key: 'company',
      label: 'Company',
      children: application.companyName,
    },
    {
      key: 'jobTitle',
      label: 'Job Title',
      children: application.jobTitle,
    },
    {
      key: 'location',
      label: 'Location',
      children: application.location || '-',
    },
    {
      key: 'workMode',
      label: 'Work Mode',
      children: application.workMode ? workModeLabels[application.workMode] : '-',
    },
    {
      key: 'jobType',
      label: 'Job Type',
      children: application.jobType ? jobTypeLabels[application.jobType] : '-',
    },
    {
      key: 'source',
      label: 'Source',
      children: application.source || '-',
    },
    {
      key: 'salary',
      label: 'Salary Range',
      children: formatSalary(),
    },
    {
      key: 'excitement',
      label: 'Excitement',
      children: application.excitementRating ? (
        <Rate disabled value={application.excitementRating} style={{ fontSize: 16 }} />
      ) : (
        '-'
      ),
    },
    {
      key: 'stage',
      label: 'Current Stage',
      children: <Tag color="blue">{application.currentStage.name}</Tag>,
    },
    {
      key: 'dateApplied',
      label: 'Date Applied',
      children: application.dateApplied
        ? new Date(application.dateApplied).toLocaleDateString()
        : '-',
    },
    {
      key: 'deadline',
      label: 'Application Deadline',
      children: application.applicationDeadline
        ? new Date(application.applicationDeadline).toLocaleDateString()
        : '-',
    },
    {
      key: 'followUp',
      label: 'Next Follow-up',
      children: application.nextFollowUpDate
        ? new Date(application.nextFollowUpDate).toLocaleDateString()
        : '-',
    },
    {
      key: 'jobUrl',
      label: 'Job URL',
      children: application.jobUrl ? (
        <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">
          {application.jobUrl}
        </a>
      ) : (
        '-'
      ),
    },
    {
      key: 'jobDescription',
      label: 'Job Description',
      span: 3,
      children: application.jobDescription ? (
        <Typography.Paragraph
          ellipsis={{ rows: 3, expandable: true, symbol: 'Show more' }}
          style={{ marginBottom: 0, whiteSpace: 'pre-wrap' }}
        >
          {application.jobDescription}
        </Typography.Paragraph>
      ) : (
        '-'
      ),
    },
  ];

  const tabItems = [
    {
      key: 'notes',
      label: `Notes (${notes.length})`,
      children: (
        <NotesSection
          applicationId={application.id}
          notes={notes}
          onNotesChange={fetchNotes}
        />
      ),
    },
    {
      key: 'documents',
      label: `Documents (${documents.length})`,
      children: (
        <DocumentsSection
          applicationId={application.id}
          documents={documents}
          onDocumentsChange={fetchDocuments}
        />
      ),
    },
  ];

  return (
    <div>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <a onClick={() => navigate('/')}>Board</a> },
          { title: `${application.companyName} - ${application.jobTitle}` },
        ]}
      />

      <div
        style={{
          background: '#fff',
          padding: 24,
          borderRadius: 8,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
              Back
            </Button>
            <Typography.Title level={4} style={{ margin: 0 }}>
              {application.companyName} - {application.jobTitle}
            </Typography.Title>
          </Space>
          <Space>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setEditModalOpen(true)}
            >
              Edit
            </Button>
            <Popconfirm
              title="Delete this application?"
              description="This action cannot be undone."
              onConfirm={handleDelete}
              okText="Yes, delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <Button danger icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        </div>

        <Descriptions bordered column={3} items={descriptionItems} />
      </div>

      <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
        <Tabs items={tabItems} />
      </div>

      <EditApplicationModal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onSuccess={handleEditSuccess}
        application={application}
      />
    </div>
  );
};

export default ApplicationDetail;
