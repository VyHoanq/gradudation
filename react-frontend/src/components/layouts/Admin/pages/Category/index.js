import React, { useEffect, useState } from 'react';
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedRowKeys, setExpandedRowKeys] = useState([]);
    const role = useSelector((state) => state.admin.roles || {});

    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/list-category`);
            const data = await response.json();
            setCategories(data.categories);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const onExpand = (expanded, record) => {
        setExpandedRowKeys((prevKeys) =>
            expanded ? [...prevKeys, record._id] : prevKeys.filter((key) => key !== record._id)
        );
    };

    const handleDelete = async (record) => {
        try {
            const response = await fetch(
                `http://localhost:3001/admin/list-category/delete/${record._id}`,
                { method: 'PATCH' }
            );
            const result = await response.json();
            if (result.status === 'success') {
                setCategories((prevData) => prevData.filter((item) => item._id !== record._id));
                AlertSuccess(result.message);
            } else {
                AlertError("Không thể xóa danh mục");
            }
        } catch (error) {
            AlertError("Lỗi khi xóa danh mục");
        }
    };

    const columns = [
        Table.EXPAND_COLUMN,
        {
            title: 'Tên Danh mục',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Mô tả',
            dataIndex: 'description',
            key: 'description',
            width: 200,
            render: (text) => <div dangerouslySetInnerHTML={{ __html: text }} />,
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
                role.permissions.includes("products-category-edit") ? (
                    <Space size="small" wrap>
                        <Link to={`/admin/categories/edit/${record._id}`}>
                            <Button type="primary" ghost size="small" icon={<EditOutlined />} />
                        </Link>
                        <Popconfirm
                            title="Bạn muốn xóa danh mục này?"
                            onConfirm={() => handleDelete(record)}
                        >
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Space>
                ) : (
                    <Tag color="red">Không có quyền</Tag>
                )
            ),
        },
    ];

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Responsive Header + Button */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Danh mục sản phẩm</h1>

                <Tooltip title="Thêm danh mục mới">
                    <Link to="/admin/categories/create">
                        <Button
                            type="primary"
                            ghost
                            icon={<PlusOutlined />}
                            className="flex items-center gap-2"
                        >
                            <span className="hidden md:inline">Thêm danh mục mới</span>
                        </Button>
                    </Link>
                </Tooltip>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow overflow-auto">
                <div className="min-w-[600px]">
                    <Table
                        columns={columns}
                        dataSource={categories}
                        pagination={{ pageSize: 5 }}
                        loading={loading}
                        rowKey="_id"
                        scroll={{ x: true }}
                        expandedRowKeys={expandedRowKeys}
                        onExpand={onExpand}
                    />
                </div>
            </div>
        </div>
    );
};

export default Categories;
