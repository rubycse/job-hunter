import React, { useState } from 'react';
import { Card, Button, Tag, Modal, Form, Input, Select, Empty, Popconfirm, Space, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { noteApi } from '../../services/api';
import type { Note, NoteType, CreateNoteRequest } from '../../types';

interface NotesSectionProps {
  applicationId: string;
  notes: Note[];
  onNotesChange: () => void;
}

const noteTypeOptions: { label: string; value: NoteType }[] = [
  { label: 'General', value: 'GENERAL' },
  { label: 'Research', value: 'RESEARCH' },
  { label: 'Email', value: 'EMAIL' },
  { label: 'Interview Prep', value: 'INTERVIEW_PREP' },
  { label: 'Interview Feedback', value: 'INTERVIEW_FEEDBACK' },
  { label: 'Follow Up', value: 'FOLLOW_UP' },
];

const noteTypeColors: Record<NoteType, string> = {
  GENERAL: 'default',
  RESEARCH: 'blue',
  EMAIL: 'purple',
  INTERVIEW_PREP: 'orange',
  INTERVIEW_FEEDBACK: 'green',
  FOLLOW_UP: 'cyan',
};

const NotesSection: React.FC<NotesSectionProps> = ({ applicationId, notes, onNotesChange }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const openAddModal = () => {
    setEditingNote(null);
    form.resetFields();
    form.setFieldsValue({ type: 'GENERAL' });
    setModalOpen(true);
  };

  const openEditModal = (note: Note) => {
    setEditingNote(note);
    form.setFieldsValue({
      type: note.type,
      title: note.title,
      content: note.content,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload: CreateNoteRequest = {
        type: values.type,
        title: values.title,
        content: values.content,
      };
      if (editingNote) {
        await noteApi.update(editingNote.id, payload);
        message.success('Note updated successfully');
      } else {
        await noteApi.create(applicationId, payload);
        message.success('Note added successfully');
      }
      setModalOpen(false);
      onNotesChange();
    } catch (err: any) {
      if (err?.errorFields) return;
      message.error('Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    try {
      await noteApi.delete(noteId);
      message.success('Note deleted successfully');
      onNotesChange();
    } catch {
      message.error('Failed to delete note');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
          Add Note
        </Button>
      </div>

      {notes.length === 0 ? (
        <Empty description="No notes yet" />
      ) : (
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          {notes.map((note) => (
            <Card
              key={note.id}
              size="small"
              title={
                <Space>
                  {note.title || 'Untitled'}
                  <Tag color={noteTypeColors[note.type]}>
                    {noteTypeOptions.find((o) => o.value === note.type)?.label || note.type}
                  </Tag>
                </Space>
              }
              extra={
                <Space>
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => openEditModal(note)}
                  />
                  <Popconfirm
                    title="Delete this note?"
                    onConfirm={() => handleDelete(note.id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              }
            >
              <div style={{ whiteSpace: 'pre-wrap' }}>{note.content}</div>
              <div style={{ marginTop: 8, fontSize: 12, color: '#8c8c8c' }}>
                Created: {new Date(note.createdAt).toLocaleDateString()}
                {note.updatedAt !== note.createdAt && (
                  <> | Updated: {new Date(note.updatedAt).toLocaleDateString()}</>
                )}
              </div>
            </Card>
          ))}
        </Space>
      )}

      <Modal
        title={editingNote ? 'Edit Note' : 'Add Note'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="type" label="Type" initialValue="GENERAL">
            <Select options={noteTypeOptions} />
          </Form.Item>
          <Form.Item name="title" label="Title">
            <Input />
          </Form.Item>
          <Form.Item
            name="content"
            label="Content"
            rules={[{ required: true, message: 'Content is required' }]}
          >
            <Input.TextArea rows={5} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default NotesSection;
