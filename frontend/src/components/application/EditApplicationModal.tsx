import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, InputNumber, DatePicker, Rate, message } from 'antd';
import dayjs from 'dayjs';
import { applicationApi } from '../../services/api';
import type { JobApplication, WorkMode, JobType } from '../../types';

interface EditApplicationModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: (updated: JobApplication) => void;
  application: JobApplication;
}

const workModeOptions: { label: string; value: WorkMode }[] = [
  { label: 'Remote', value: 'REMOTE' },
  { label: 'Hybrid', value: 'HYBRID' },
  { label: 'Onsite', value: 'ONSITE' },
];

const jobTypeOptions: { label: string; value: JobType }[] = [
  { label: 'Full Time', value: 'FULL_TIME' },
  { label: 'Part Time', value: 'PART_TIME' },
  { label: 'Contract', value: 'CONTRACT' },
  { label: 'Internship', value: 'INTERNSHIP' },
];

const EditApplicationModal: React.FC<EditApplicationModalProps> = ({
  open,
  onCancel,
  onSuccess,
  application,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    if (open && application) {
      form.setFieldsValue({
        companyName: application.companyName,
        jobTitle: application.jobTitle,
        jobUrl: application.jobUrl,
        jobDescription: application.jobDescription,
        location: application.location,
        workMode: application.workMode,
        jobType: application.jobType,
        source: application.source,
        salaryMin: application.salaryMin,
        salaryMax: application.salaryMax,
        salaryCurrency: application.salaryCurrency,
        excitementRating: application.excitementRating,
        dateApplied: application.dateApplied ? dayjs(application.dateApplied) : null,
        applicationDeadline: application.applicationDeadline ? dayjs(application.applicationDeadline) : null,
        nextFollowUpDate: application.nextFollowUpDate ? dayjs(application.nextFollowUpDate) : null,
      });
    }
  }, [open, application, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload = {
        ...values,
        dateApplied: values.dateApplied ? values.dateApplied.format('YYYY-MM-DD') : undefined,
        applicationDeadline: values.applicationDeadline ? values.applicationDeadline.format('YYYY-MM-DD') : undefined,
        nextFollowUpDate: values.nextFollowUpDate ? values.nextFollowUpDate.format('YYYY-MM-DD') : undefined,
      };
      const updated = await applicationApi.update(application.id, payload);
      message.success('Application updated successfully');
      onSuccess(updated);
    } catch (err: any) {
      if (err?.errorFields) return; // validation error
      message.error('Failed to update application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Edit Application"
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      width={700}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="companyName"
          label="Company Name"
          rules={[{ required: true, message: 'Company name is required' }]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          name="jobTitle"
          label="Job Title"
          rules={[{ required: true, message: 'Job title is required' }]}
        >
          <Input />
        </Form.Item>

        <Form.Item name="jobUrl" label="Job URL">
          <Input />
        </Form.Item>

        <Form.Item name="location" label="Location">
          <Input />
        </Form.Item>

        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item name="workMode" label="Work Mode" style={{ flex: 1 }}>
            <Select allowClear options={workModeOptions} placeholder="Select work mode" />
          </Form.Item>
          <Form.Item name="jobType" label="Job Type" style={{ flex: 1 }}>
            <Select allowClear options={jobTypeOptions} placeholder="Select job type" />
          </Form.Item>
        </div>

        <Form.Item name="source" label="Source">
          <Input placeholder="e.g. LinkedIn, Referral" />
        </Form.Item>

        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item name="salaryMin" label="Salary Min" style={{ flex: 1 }}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="salaryMax" label="Salary Max" style={{ flex: 1 }}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="salaryCurrency" label="Currency" style={{ flex: 1 }}>
            <Input placeholder="e.g. USD" />
          </Form.Item>
        </div>

        <Form.Item name="excitementRating" label="Excitement Rating">
          <Rate />
        </Form.Item>

        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item name="dateApplied" label="Date Applied" style={{ flex: 1 }}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="applicationDeadline" label="Application Deadline" style={{ flex: 1 }}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="nextFollowUpDate" label="Next Follow-up" style={{ flex: 1 }}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </div>

        <Form.Item name="jobDescription" label="Job Description">
          <Input.TextArea rows={4} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditApplicationModal;
