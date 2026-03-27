import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Rate,
  DatePicker,
  InputNumber,
  message,
  Row,
  Col,
} from 'antd';
import type { Stage, CreateJobApplicationRequest } from '../../types';
import { applicationApi } from '../../services/api';

interface CreateApplicationModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  stages: Stage[];
}

const CreateApplicationModal: React.FC<CreateApplicationModalProps> = ({
  open,
  onCancel,
  onSuccess,
  stages,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const payload: CreateJobApplicationRequest = {
        companyName: values.companyName,
        jobTitle: values.jobTitle,
        jobUrl: values.jobUrl || undefined,
        location: values.location || undefined,
        workMode: values.workMode || undefined,
        jobType: values.jobType || undefined,
        source: values.source || undefined,
        salaryMin: values.salaryMin ?? undefined,
        salaryMax: values.salaryMax ?? undefined,
        salaryCurrency: values.salaryCurrency || undefined,
        stageId: values.stageId || undefined,
        excitementRating: values.excitementRating ?? undefined,
        applicationDeadline: values.applicationDeadline
          ? values.applicationDeadline.format('YYYY-MM-DD')
          : undefined,
      };

      await applicationApi.create(payload);
      message.success('Application created successfully');
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error?.errorFields) {
        // Validation error, antd already shows messages
        return;
      }
      message.error('Failed to create application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title="New Application"
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={submitting}
      okText="Create"
      width={640}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="companyName"
              label="Company Name"
              rules={[{ required: true, message: 'Company name is required' }]}
            >
              <Input placeholder="e.g. Acme Corp" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="jobTitle"
              label="Job Title"
              rules={[{ required: true, message: 'Job title is required' }]}
            >
              <Input placeholder="e.g. Software Engineer" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="jobUrl" label="Job URL">
          <Input placeholder="https://..." />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="location" label="Location">
              <Input placeholder="e.g. San Francisco, CA" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="stageId" label="Stage">
              <Select placeholder="Select stage" allowClear>
                {stages.map((stage) => (
                  <Select.Option key={stage.id} value={stage.id}>
                    {stage.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="workMode" label="Work Mode">
              <Select placeholder="Select work mode" allowClear>
                <Select.Option value="REMOTE">Remote</Select.Option>
                <Select.Option value="HYBRID">Hybrid</Select.Option>
                <Select.Option value="ONSITE">Onsite</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="jobType" label="Job Type">
              <Select placeholder="Select job type" allowClear>
                <Select.Option value="FULL_TIME">Full Time</Select.Option>
                <Select.Option value="PART_TIME">Part Time</Select.Option>
                <Select.Option value="CONTRACT">Contract</Select.Option>
                <Select.Option value="INTERNSHIP">Internship</Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="source" label="Source">
          <Input placeholder="e.g. LinkedIn, Referral, Company Website" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="salaryMin" label="Salary Min">
              <InputNumber
                style={{ width: '100%' }}
                placeholder="50000"
                min={0}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="salaryMax" label="Salary Max">
              <InputNumber
                style={{ width: '100%' }}
                placeholder="80000"
                min={0}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="salaryCurrency" label="Currency">
              <Input placeholder="USD" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="excitementRating" label="Excitement">
              <Rate />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="applicationDeadline" label="Application Deadline">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default CreateApplicationModal;
