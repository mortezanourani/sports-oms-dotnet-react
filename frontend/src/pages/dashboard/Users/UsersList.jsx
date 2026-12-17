import { useEffect, useState } from 'react';
import { Tabs, Select, Typography, Button, Space, Upload, Modal, List, message, Input } from 'antd';
import { DownloadOutlined, UploadOutlined, SearchOutlined } from '@ant-design/icons';
import { downloadUsersImportTemplate } from '../../../api/users';
import { useImportUsers } from '../../../hooks/useUsers';
import { useAuth } from '../../../hooks/useAuth';
import { useGeoSections } from '../../../hooks/useGeoSections';
import UsersTable from './UsersTable';
import JobPostsPanel from './JobPostsPanel';

const { Title } = Typography;

export default function UsersList() {
  const geo = useGeoSections();
  const { role: myRole } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const canManage = ['SuperAdministrator', 'Admin', 'Manager', 'HumanResourceManager', 'HumanResourceOfficer'].includes(myRole);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const importMutation = useImportUsers();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const renderSearchInput = () => (
    <Input
      allowClear
      prefix={<SearchOutlined />}
      placeholder="جستجو بر اساس نام یا نام کاربری"
      value={searchInput}
      onChange={(event) => {
        setSearchInput(event.target.value);
        setPage(1);
      }}
      style={{ width: '100%', maxWidth: 420 }}
    />
  );

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadUsersImportTemplate();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'users-import-template.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      message.error(error.response?.data?.detail || 'دانلود فایل نمونه با خطا مواجه شد');
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    try {
      const result = await importMutation.mutateAsync(selectedFile);
      setImportModalOpen(false);
      setFileList([]);
      setSelectedFile(null);
      setImportResult(result);
    } catch (error) {
      message.error(error.response?.data?.detail || 'وارد کردن کاربران با خطا مواجه شد');
    }
  };

  const items = [
    geo.showMastery && {
      key: 'mastery', label: 'سراسری',
      children: (
        <>
          <div style={{ marginBottom: 16 }}>{renderSearchInput()}</div>
          <UsersTable
            filters={{ scopeLevel: 'Mastery', search }}
            page={page}
            onPageChange={setPage}
          />
        </>
      ),
    },
    geo.showProvinceSection && {
      key: 'province', label: 'اداره کل',
      children: (
        <>
          <Space wrap style={{ width: '100%', marginBottom: 16 }}>
            {/* Hidden entirely (not just disabled) for a Province-scoped
              viewer, matching the City tab's existing pattern — they
              already know which province they're looking at. */}
            {!geo.provinceLocked && (
              <Select
                placeholder="انتخاب استان"
                style={{ width: 220 }}
                value={geo.selectedProvinceId}
                onChange={geo.setSelectedProvinceId}
                options={geo.provinceOptions?.map((p) => ({ value: p.id, label: p.name }))}
              />
            )}
            {renderSearchInput()}
          </Space>
          <UsersTable
            filters={{
              scopeLevel: 'Province',
              provinceId: geo.selectedProvinceId,
              search,
            }}
            page={page}
            onPageChange={setPage}
          />
        </>
      ),
    },
    {
      key: 'city', label: 'شهرستان',
      children: (
        <>
          <Space wrap style={{ width: '100%', marginBottom: 16 }}>
            {!geo.cityLocked && (
              <Select
                placeholder="ابتدا استان را در بخش «استان» انتخاب کنید"
                style={{ width: 220 }}
                disabled={!geo.selectedProvinceId}
                value={geo.selectedCityId}
                onChange={geo.setSelectedCityId}
                options={geo.cityOptions?.map((c) => ({ value: c.id, label: c.name }))}
              />
            )}
            {renderSearchInput()}
          </Space>
          <UsersTable
            filters={{
              scopeLevel: 'City',
              cityId: geo.cityLocked ? geo.auth.scopeCityId : geo.selectedCityId,
              search,
            }}
            page={page}
            onPageChange={setPage}
          />
        </>
      ),
    },
  ].filter(Boolean);

  return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ marginTop: 0, color: '#00498d' }}>کاربران</Title>
          {canManage && (
            <Button
              icon={<UploadOutlined />}
              onClick={() => setImportModalOpen(true)}
            >
              وارد کردن کاربران
            </Button>
          )}
        </div>
        <Tabs items={[
          { key: 'users', label: 'کاربران', children: <Tabs items={items} /> },
          { key: 'job-post-assignments', label: 'تخصیص پست‌های سازمانی', children: <JobPostsPanel variant="assignments" /> },
        ]} />
        <Modal
          title="وارد کردن کاربران"
          open={importModalOpen}
          onCancel={() => {
            if (importMutation.isPending) return;
            setImportModalOpen(false);
            setFileList([]);
            setSelectedFile(null);
          }}
          onOk={handleImport}
          okText="بارگذاری"
          cancelText="انصراف"
          okButtonProps={{ disabled: !selectedFile }}
          confirmLoading={importMutation.isPending}
          closable={!importMutation.isPending}
          maskClosable={!importMutation.isPending}
        >
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Button icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
              دانلود فایل قالب
            </Button>
            <Upload
              accept=".xlsx"
              fileList={fileList}
              maxCount={1}
              disabled={importMutation.isPending}
              beforeUpload={() => false}
              onChange={({ fileList: nextFileList }) => {
                const next = nextFileList.slice(-1);
                setFileList(next);
                setSelectedFile(next[0]?.originFileObj || null);
              }}
              onRemove={() => {
                setSelectedFile(null);
                setFileList([]);
              }}
            >
              <Button icon={<UploadOutlined />} disabled={importMutation.isPending}>
                انتخاب فایل Excel
              </Button>
            </Upload>
          </Space>
        </Modal>
        <Modal
          title="نتیجه وارد کردن کاربران"
          open={Boolean(importResult)}
          onCancel={() => setImportResult(null)}
          footer={null}
        >
          {importResult && (
            <>
              <p>ایجادشده: {importResult.created}</p>
              <p>نام کاربری تکراری و ردشده: {importResult.skippedExisting}</p>
              <p>ردشده به دلیل فیلدهای الزامی خالی: {importResult.skippedRequired}</p>
              <p>ناموفق: {importResult.failed}</p>
              {importResult.errors.length > 0 && (
                <List
                  size="small"
                  bordered
                  dataSource={importResult.errors}
                  renderItem={(error) => (
                    <List.Item>ردیف {error.rowNumber}: {error.reason}</List.Item>
                  )}
                  style={{ maxHeight: 280, overflowY: 'auto' }}
                />
              )}
            </>
          )}
        </Modal>
      </div>
  );
}
