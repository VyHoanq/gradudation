import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import Error from '../../NotPermission/Error';
import { Alert, Button, Form, Input, Radio, Select } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const AccountsCreate = () => {
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const role = useSelector((state) => state.admin.roles || {});
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const fetchApi = async () => {
        try {
            const res = await fetch('http://localhost:3001/admin/roles/getpermissions');
            const data = await res.json();
            setPermissions(data.dataPermisstions);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching permissions:", err);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const onFinish = async (values) => {
        try {
            const res = await fetch("http://localhost:3001/admin/accounts/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(values),
            });
            const data = await res.json();
            if (data.status === "success") {
                AlertSuccess(data.message);
                form.resetFields();
                setError('');
                navigate('/admin/accounts');
            } else {
                setError(data.message || 'Đã xảy ra lỗi');
            }
        } catch (error) {
            console.error(error);
            setError('Lỗi khi gửi dữ liệu');
        }
    };

    if (!role.permissions.includes("accounts-create")) {
        return <Error />;
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Thêm Tài khoản Mới</h1>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/accounts')}>
                    <span className="hidden sm:inline">Quay lại</span>
                </Button>
            </div>

            {error && (
                <Alert message={error} type="error" showIcon className="mb-4" />
            )}

            <div className="bg-white p-6 rounded-lg shadow-md">
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
                >
                    <Form.Item
                        label="Tên tài khoản"
                        name="fullname"
                        rules={[{ required: true, message: 'Vui lòng nhập tên tài khoản' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[{ required: true, message: 'Vui lòng nhập email' }]}
                    >
                        <Input type="email" />
                    </Form.Item>

                    <Form.Item
                        label="Chọn quyền"
                        name="role_id"
                        rules={[{ required: true, message: 'Vui lòng chọn quyền' }]}
                    >
                        <Select placeholder="Chọn quyền">
                            {permissions.map((item) => (
                                <Select.Option key={item._id} value={item._id}>
                                    {item.title}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item label="Điện thoại" name="phone">
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Mật khẩu"
                        name="password"
                        rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
                    >
                        <Input.Password />
                    </Form.Item>

                    <Form.Item label="Trạng thái" name="status" initialValue="active">
                        <Radio.Group>
                            <Radio value="active">Hoạt động</Radio>
                            <Radio value="inactive">Không hoạt động</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <div className="md:col-span-2 flex justify-end">
                        <Button type="primary" htmlType="submit">
                            Thêm tài khoản
                        </Button>
                    </div>
                </Form>
            </div>
        </div>
    );
};

export default AccountsCreate;
