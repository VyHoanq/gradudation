import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import Error from '../../NotPermission/Error';
import { Alert, Button, Form, Input, Radio, Select } from 'antd';
import { useParams } from 'react-router';

const AccountsEdit = () => {
    const idAccount = useParams();
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const role = useSelector((state) => state.admin.roles || {});
    const [form] = Form.useForm();

    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/accounts/edit/${idAccount.id}`);
            const data = await response.json();
            if (data.status === 'success') {
                setPermissions(data.roles);
                setLoading(false);
                form.setFieldsValue({
                    fullname: data.data.fullname,
                    email: data.data.email,
                    role_id: data.data.role_id,
                    phone: data.data.phone,
                    status: data.data.status,
                });
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const onFinish = async (values) => {
        try {
            const res = await fetch(`http://localhost:3001/admin/accounts/edit/${idAccount.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(values),
            });
            const data = await res.json();
            if (data.status === "success") {
                AlertSuccess(data.message);
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.log(error);
        }
    };

    if (role.permissions.includes("accounts-create") === false) {
        return <Error />;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Sửa Tài khoản</h1>

            <div className="max-w-3xl mx-auto bg-white shadow rounded-lg p-6">
                {error && (
                    <Alert message={error} type="error" showIcon className="mb-4" />
                )}

                <Form
                    layout="vertical"
                    onFinish={onFinish}
                    form={form}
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
                            {permissions?.map((item) => (
                                <Select.Option key={item._id} value={item._id}>
                                    {item.title}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item label="Điện thoại" name="phone">
                        <Input />
                    </Form.Item>

                    <Form.Item label="Mật khẩu" name="password">
                        <Input.Password />
                    </Form.Item>

                    <Form.Item label="Trạng thái" name="status" initialValue="active">
                        <Radio.Group>
                            <Radio value="active">Hoạt động</Radio>
                            <Radio value="inactive">Không hoạt động</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <div className="flex justify-end mt-4">
                        <Button type="primary" htmlType="submit">
                            Sửa tài khoản
                        </Button>
                    </div>
                </Form>
            </div>
        </div>
    );
};

export default AccountsEdit;
