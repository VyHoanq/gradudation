import React, { useEffect, useState } from 'react'
import { Button, Flex, Table, Tag, Popconfirm, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, SyncOutlined, DeleteOutlined } from '@ant-design/icons'
import { Link, useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import formatCurrencyVND from '../../../../../helper/format-money';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';


const OrderDetail = () => {
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const role = useSelector((state) => state.admin.roles || {});
    const idOrder = useParams();
    const navigate = useNavigate();

    const fetchApi = async () => {
        try {
            const res = await fetch(`http://localhost:3001/admin/orders/detail/${idOrder.id}`);
            const data = await res.json();
            setOrders([data.dataOrder]);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching:", err);
        }
    };

    const deleteOrder = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/orders/delete/${idOrder.id}`, {
                method: 'DELETE',
            });
            const result = await response.json();
            if (result.status === 'success') {
                AlertSuccess('Xóa đơn hàng thành công!');
                return true;
            } else {
                AlertError(result.message || 'Có lỗi xảy ra!');
            }
        } catch (error) {
            console.error('Delete error:', error);
            AlertError('Xóa đơn hàng thất bại!');
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const columns = [
        {
            title: 'Tên khách hàng',
            dataIndex: 'fullName',
            key: 'fullName',
            render: (_, record) => <h1>{record.userInfo?.fullName || "Không có"}</h1>,
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address',
            key: 'address',
            render: (_, record) => <h1>{record.userInfo?.address || "—"}</h1>,
        },
        {
            title: 'Điện thoại',
            dataIndex: 'phone',
            key: 'phone',
            render: (_, record) => <h1>{record.userInfo?.phone || "—"}</h1>,
        },
        {
            title: 'Sản phẩm đã mua',
            dataIndex: 'products',
            key: 'products',
            render: (_, record) => (
                <>
                    {record.products.map((product) => (
                        <h1 key={product._id}>{product.title}</h1>
                    ))}
                </>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (_, record) => {
                if (record.status === 'pending') {
                    return <Tag color='processing' icon={<SyncOutlined spin />}>Đang chờ</Tag>
                } else if (record.status === 'success') {
                    return <Tag icon={<CheckCircleOutlined />} color="success">Đã duyệt</Tag>
                } else {
                    return <Tag icon={<CloseCircleOutlined />} color="error">Đã hủy</Tag>
                }
            }
        },
        {
            title: 'Tổng giá',
            dataIndex: 'price',
            key: 'price',
            render: (_, record) => {
                const finalTotal = record.products.reduce((total, product) => {
                    const discountedPrice = product.price - (product.price * (product.discountPercentage / 100));
                    return total + (discountedPrice * product.quantity);
                }, 0);
                return <h1 className="text-red-600">{formatCurrencyVND(finalTotal)}</h1>
            }
        },
        {
            title: 'Ngày mua',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 150,
            render: (date) => dayjs(date).format('HH:mm DD-MM-YYYY'),
        },
    ];

    return (
        <div className="p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold text-gray-800">Chi tiết đơn hàng</h1>
                <div className="flex gap-2">
                    <Link to='/admin/orders'>
                        <Button type="primary" ghost>Quay lại</Button>
                    </Link>
                    <Popconfirm
                        title="Xác nhận xóa đơn hàng này?"
                        onConfirm={deleteOrder}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Button type="primary" danger icon={<DeleteOutlined />}>Xóa đơn</Button>
                    </Popconfirm>
                </div>
            </div>
            <div className="bg-white p-4 rounded shadow">
                <Table
                    columns={columns}
                    dataSource={orders}
                    pagination={false}
                    scroll={{ x: "max-content" }}
                    rowKey="_id"
                    loading={loading}
                />
            </div>
        </div>
    )
}

export default OrderDetail;
