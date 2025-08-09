import React, { useEffect, useState } from 'react';
import { Table, Tag, Popconfirm, Button, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import qs from 'qs';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import { useSelector } from 'react-redux';
import { createStyles } from 'antd-style';
import formatCurrencyVND from '../../../../../helper/format-money';

const Products = () => {
    const role = useSelector((state) => state.admin.roles || {});

    const useStyle = createStyles(({ css, token }) => {
        const { antCls } = token;
        return {
            customTable: css`
                ${antCls}-table {
                    ${antCls}-table-container {
                        ${antCls}-table-body,
                        ${antCls}-table-content {
                            scrollbar-width: thin;
                            scrollbar-color: #eaeaea transparent;
                            scrollbar-gutter: stable;
                        }
                    }
                }
            `,
        };
    });

    const columns = [
        {
            title: 'Sản phẩm',
            dataIndex: 'title',
            key: 'title',
            width: 150,
            render: (text) => (
                <p className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">
                    {text}
                </p>
            ),
        },
        {
            title: 'Hình ảnh',
            dataIndex: 'thumbnail',
            key: 'thumbnail',
            width: 100,
            render: (text) => (
                <img src={text} alt="Thumbnail" className="w-12 h-12 object-cover rounded" />
            ),
        },
        {
            title: 'Mô tả',
            dataIndex: 'description',
            key: 'description',
            width: 150,
            render: (text) => (
                <div
                    className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[170px]"
                    dangerouslySetInnerHTML={{ __html: text }}
                />
            ),
        },
        {
            title: 'Giá',
            dataIndex: 'price',
            key: 'price',
            width: 100,
            render: (text) => <p>{formatCurrencyVND(text)}</p>,
            sorter: (a, b) => a.price - b.price,
        },
        {
            title: 'Giảm giá %',
            dataIndex: 'discountPercentage',
            key: 'discountPercentage',
            width: 100,
        },
        {
            title: 'Vị trí',
            dataIndex: 'position',
            key: 'position',
            width: 80,
            sorter: (a, b) => a.position - b.position,
        },
        {
            title: 'Số lượng',
            dataIndex: 'stock',
            key: 'stock',
            width: 70,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            filters: [
                { text: 'Hoạt động', value: 'active' },
                { text: 'Không hoạt động', value: 'inactive' },
            ],
            render: (_, record) => {
                const tag = record.status === 'inactive'
                    ? <Tag color="volcano">Không hoạt động</Tag>
                    : <Tag color="green">Hoạt động</Tag>;

                return role.permissions.includes("products-edit") ? (
                    <Popconfirm title="Bạn xác nhận đổi trạng thái?" onConfirm={() => handleUpdate(record)}>
                        {tag}
                    </Popconfirm>
                ) : tag;
            },
        },
        {
            title: 'Action',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Space size="small">
                    {role.permissions.includes("products-edit") ? (
                        <>
                            <Link to={`/admin/products/edit/${record._id}`}>
                                <Button type="primary" ghost size="small" icon={<EditOutlined />} />
                            </Link>
                            <Popconfirm
                                title="Bạn muốn xóa sản phẩm này?"
                                onConfirm={() => handleDelete(record)}
                            >
                                <Button danger size="small" icon={<DeleteOutlined />} />
                            </Popconfirm>
                        </>
                    ) : (
                        <Tag color="red">Không có quyền</Tag>
                    )}
                </Space>
            ),
        },
    ];

    const { styles } = useStyle();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tableParams, setTableParams] = useState({
        pagination: {
            current: 1,
            pageSize: 5,
        },
    });

    const getParams = (params) => ({
        results: params.pagination?.pageSize,
        page: params.pagination?.current,
        ...params,
    });

    const fetchApi = async () => {
        try {
            const res = await fetch(`http://localhost:3001/admin/list-product?${qs.stringify(getParams(tableParams))}`);
            const result = await res.json();
            setData(result.products);
            setLoading(false);
            setTableParams((prev) => ({
                ...prev,
                pagination: {
                    ...prev.pagination,
                    total: result.total,
                },
            }));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchApi();
    }, [
        tableParams.pagination?.current,
        tableParams.pagination?.pageSize,
        tableParams.sortOrder,
        tableParams.sortField,
        JSON.stringify(tableParams.filters),
    ]);

    const handleTableChange = (pagination, filters, sorter) => {
        setTableParams({
            pagination,
            filters,
            sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
            sortField: Array.isArray(sorter) ? undefined : sorter.field,
        });

        if (pagination.pageSize !== tableParams.pagination?.pageSize) {
            setData([]);
        }
    };

    const handleDelete = async (record) => {
        try {
            const res = await fetch(`http://localhost:3001/admin/list-product/delete-product/${record._id}`, {
                method: 'DELETE',
            });
            const result = await res.json();
            if (result.status === 'success') {
                setData((prev) => prev.filter((item) => item._id !== record._id));
                AlertSuccess(result.message);
            } else {
                AlertError("Không thể xóa sản phẩm");
            }
        } catch (err) {
            AlertError("Lỗi khi xóa sản phẩm");
        }
    };

    const handleUpdate = async (record) => {
        const newStatus = record.status === 'inactive' ? 'active' : 'inactive';
        try {
            const res = await fetch(
                `http://localhost:3001/admin/list-product/change-status/${newStatus}/${record._id}`,
                { method: 'PATCH' }
            );
            const result = await res.json();
            if (result.status === 'success') {
                setData((prev) =>
                    prev.map((item) =>
                        item._id === record._id ? { ...item, status: newStatus } : item
                    )
                );
                AlertSuccess(result.message);
            } else {
                AlertError("Không thể cập nhật trạng thái sản phẩm");
            }
        } catch (err) {
            AlertError("Lỗi khi cập nhật trạng thái");
        }
    };

    return (
        <div className="p-4">
            <div className="flex flex-wrap justify-between items-center mb-4">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Quản lý sản phẩm</h1>
                <Link to="/admin/products/create">
                    <Button
                        type="primary"
                        ghost
                        className="flex items-center gap-1 md:px-4 px-2 py-1"
                    >
                        <span className="hidden md:inline">Thêm sản phẩm mới</span>
                        <span className="md:hidden text-lg">+</span>
                    </Button>
                </Link>
            </div>
            <div className="bg-white shadow rounded-md p-2 overflow-x-auto">
                <Table
                    columns={columns}
                    dataSource={data}
                    className={styles.customTable}
                    scroll={{ x: 'max-content' }}
                    loading={loading}
                    onChange={handleTableChange}
                    pagination={tableParams.pagination}
                    rowKey="_id"
                />
            </div>
        </div>
    );
};

export default Products;
