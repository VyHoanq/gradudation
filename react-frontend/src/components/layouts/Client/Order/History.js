import React, { useEffect, useState } from 'react';
import { Flex, Table, Tag, Spin, Empty, Button } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, FileSearchOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import formatCurrencyVND from '../../../../helper/format-money';

// Định nghĩa statusMap ngoài component để tối ưu hóa
const statusMap = {
    'pending': { icon: <ClockCircleOutlined />, color: 'default', text: 'Đang chờ' },
    'paid': { icon: <CheckCircleOutlined />, color: 'success', text: 'Đã thanh toán' },
    'success': { icon: <CheckCircleOutlined />, color: 'success', text: 'Đã duyệt' },
    'failed': { icon: <CloseCircleOutlined />, color: 'error', text: 'Thất bại' },
    'false': { icon: <CloseCircleOutlined />, color: 'error', text: 'Đã hủy' },
    'cancelled': { icon: <CloseCircleOutlined />, color: 'error', text: 'Đã hủy' },
};

// Hàm helper để tính tổng tiền, tránh lặp lại code
const calculateOrderTotal = (products) => {
    return products?.reduce((total, product) => {
        return total + (product.totalPrice || 0);
    }, 0) || 0;
};

const getUserEmail = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.email || null;
};
const History = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterByMethod, setFilterByMethod] = useState(null); // 'cod' | 'stripe' | null
    const userEmail = getUserEmail();
    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/checkout/order/history`, {
                credentials: "include",
                method: "GET",
            });
            const data = await response.json();

            if (data.dataOrders && Array.isArray(data.dataOrders)) {
                const mapped = data.dataOrders.map(order => ({
                    ...order,
                    key: order._id,
                    calculatedTotal: calculateOrderTotal(order.products),
                }));

                // 👉 Lọc theo userEmail
                const filtered = userEmail
                    ? mapped.filter(order => order.userInfo?.email === userEmail)
                    : mapped;

                setOrders(filtered);
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

    const filteredOrders = orders.filter(order => {
        if (filterByMethod === null) return true;
        return order.paymentMethod?.toLowerCase() === filterByMethod;
    });


    const columns = [
        // Table.EXPAND_COLUMN,
        {
            title: 'Tên khách hàng / Mã đơn hàng',
            dataIndex: ['userInfo', 'fullName'],
            key: 'fullName',
            render: (fullName, record) => {
                // Kiểm tra nếu thanh toán là Stripe
                if (record.paymentMethod?.toLowerCase() === 'stripe') {
                    return <Tag color="blue">{record._id}</Tag>; // Trả về mã đơn hàng
                }
                // Nếu không phải Stripe, trả về tên khách hàng hoặc N/A
                return fullName || 'N/A';
            },
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            filters: [
                { text: 'Đang chờ', value: 'pending' },
                { text: 'Đã thanh toán', value: 'paid' },
                { text: 'Đã duyệt', value: 'success' },
                { text: 'Đã hủy', value: 'false' },
            ],
            onFilter: (value, record) => record.status === value,
            render: (_, record) => {
                const currentStatus = statusMap[record.status] || statusMap['pending'];
                return <Tag icon={currentStatus.icon} color={currentStatus.color}>{currentStatus.text}</Tag>;
            }
        },
        {
            title: 'Phương thức',
            dataIndex: 'paymentMethod',
            key: 'paymentMethod',
            render: (method) => (
                <Tag color={method?.toLowerCase() === 'cod' ? 'blue' : 'purple'}>
                    {method?.toLowerCase() === 'cod' ? 'COD' : 'Stripe'}
                </Tag>
            ),
        },
        {
            title: 'Tổng giá',
            key: 'calculatedTotal',
            dataIndex: 'calculatedTotal',
            render: (total) => (
                <h1 style={{ color: '#de1c32' }}>{formatCurrencyVND(total)}</h1>
            ),
            sorter: (a, b) => a.calculatedTotal - b.calculatedTotal,
        },
        {
            title: 'Ngày mua',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 150,
            render: (date) => dayjs(date).format('HH:mm DD-MM-YYYY'),
        },
        {
            title: 'Chi tiết',
            key: 'detail',
            render: (_, record) => (
                <Flex justify={'center'} align={'center'}>
                    <Link to={`/cart/order/success/${record._id}`}>
                        <FileSearchOutlined style={{ fontSize: 17 }} />
                    </Link>
                </Flex>
            ),
        },
    ];

    return (
        <div className="main-order-history">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12 col-sm-12 col-md-12 col-lg-8 col-xl-9 colright">
                        <div className="right-main tab-content-container">
                            <div className="customers-list customers-orders-history current" id="list-order">
                                <div className="box-heading">
                                    <h1>Lịch sử đặt hàng</h1>
                                </div>
                                <div className="box-info-detail">
                                    {/* Bộ lọc */}
                                    <Flex className="mb-4" gap="small" wrap>
                                        <Button
                                            type={filterByMethod === null ? 'primary' : 'default'}
                                            onClick={() => setFilterByMethod(null)}
                                        >
                                            Tất cả đơn hàng
                                        </Button>
                                        <Button
                                            type={filterByMethod === 'cod' ? 'primary' : 'default'}
                                            onClick={() => setFilterByMethod('cod')}
                                        >
                                            Đơn hàng COD
                                        </Button>
                                        <Button
                                            type={filterByMethod === 'stripe' ? 'primary' : 'default'}
                                            onClick={() => setFilterByMethod('stripe')}
                                        >
                                            Đơn hàng Stripe
                                        </Button>
                                    </Flex>

                                    {loading ? (
                                        <Flex justify="center" align="center" className="min-h-96">
                                            <Spin size="large" />
                                        </Flex>
                                    ) : (
                                        <Table
                                            columns={columns}
                                            dataSource={filteredOrders}
                                            pagination={{
                                                pageSize: 10,
                                                showSizeChanger: true,
                                                pageSizeOptions: ['10', '20', '50', '100'],
                                                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                                            }}
                                            scroll={{ x: "max-content" }}
                                            rowKey="_id"
                                            locale={{ emptyText: <Empty description="Không có đơn hàng nào." /> }}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default History;