import React, { useEffect, useState } from 'react';
import { Button, Flex, Popconfirm, Space, Table, Tag } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';

const Accounts = () => {
    const [dataAccounts, setDataAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const role = useSelector((state) => state.admin.roles || {});

    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/accounts`);
            const data = await response.json();
            setDataAccounts(data.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const handleDelete = async (record) => {
        try {
            const response = await fetch(
                `http://localhost:3001/admin/accounts/delete/${record._id}`,
                {
                    method: 'PATCH',
                }
            );
            const result = await response.json();
            if (result.status === 'success') {
                setDataAccounts((prev) => prev.filter((item) => item._id !== record._id));
                AlertSuccess(result.message);
            } else {
                AlertError("Không thể xóa tài khoản này");
            }
        } catch (error) {
            AlertError("Lỗi khi xóa tài khoản. Vui lòng load lại trang.");
        }
    };

    const columns = [
        Table.EXPAND_COLUMN,
        {
            title: 'Tên tài khoản',
            dataIndex: 'fullname',
            key: 'fullname',
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Điện thoại',
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (_, record) => (
                <Popconfirm title="Xác nhận đổi trạng thái?" disabled>
                    {record.status === 'inactive' ? (
                        <Tag color="volcano">Không hoạt động</Tag>
                    ) : (
                        <Tag color="green">Hoạt động</Tag>
                    )}
                </Popconfirm>
            ),
        },
        {
            title: 'Quyền',
            dataIndex: 'role',
            key: 'role',
            width: 200,
            render: (_, record) => (
                <Tag
                    color={record.role.title === 'Quản trị viên' ? 'volcano' : 'geekblue'}
                    key={record.role._id}
                >
                    {record.role.title}
                </Tag>
            ),
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 150,
            render: (date) => dayjs(date).format('HH:mm DD-MM-YYYY'),
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <>
                    {!role.permissions.includes('accounts-edit') ? (
                        <Tag color="red">Không có quyền</Tag>
                    ) : (
                        <Space size="small">
                            <Link to={`/admin/accounts/edit/${record._id}`}>
                                <Button
                                    type="primary"
                                    ghost
                                    size="small"
                                    icon={<EditOutlined />}
                                />
                            </Link>
                            <Popconfirm
                                title="Bạn muốn xóa tài khoản này?"
                                onConfirm={() => handleDelete(record)}
                            >
                                <Button danger size="small" icon={<DeleteOutlined />} />
                            </Popconfirm>
                        </Space>
                    )}
                </>
            ),
        },
    ];

    return (
        <div className="p-4 md:p-6 space-y-4">
            {/* Title & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Danh sách tài khoản Admin</h1>
                <Link to="/admin/accounts/create">
                    <Button type="primary" ghost icon={<PlusOutlined />}>
                        <span className="hidden sm:inline ml-1">Tạo tài khoản mới</span>
                    </Button>
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white p-4 rounded-lg shadow">
                <Table
                    columns={columns}
                    dataSource={dataAccounts}
                    loading={loading}
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    rowKey="_id"
                />
            </div>
        </div>
    );
};

export default Accounts;
