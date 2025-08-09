import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Result, Button, Spin, Descriptions, Card, Typography, Space, notification, Table, Tag } from 'antd';
import { LoadingOutlined, HomeOutlined, ShoppingOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import formatCurrencyVND from '../../../../helper/format-money';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const OrderSuccess = () => {
    // Lấy orderId từ query parameter trong URL
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('orderId');
    const sessionIdFromQuery = searchParams.get('session_id');

    const [orderDetails, setOrderDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Hàm để xóa giỏ hàng
    const handleClearCart = () => {
        localStorage.removeItem('cartItems');
        console.log('Giỏ hàng đã được xóa!');
    };

    useEffect(() => {
        const fetchOrderDetails = async (id) => {
            if (!id) {
                setError(true);
                setLoading(false);
                notification.error({
                    message: "Lỗi",
                    description: "Không có mã đơn hàng để hiển thị."
                });
                return;
            }

            try {
                const res = await fetch(`http://localhost:3001/checkout/order/${id}`, {
                    method: "GET",
                    credentials: "include",
                });
                const data = await res.json();

                if (res.ok && data.status === "success" && data.dataOrder) {
                    setOrderDetails(data.dataOrder);
                    setError(false);
                    handleClearCart();
                } else {
                    setError(true);
                    notification.error({
                        message: "Lỗi",
                        description: data.message || "Không thể tìm thấy thông tin đơn hàng."
                    });
                }
            } catch (err) {
                setError(true);
                notification.error({
                    message: "Lỗi",
                    description: "Không thể kết nối đến máy chủ để lấy thông tin đơn hàng."
                });
            } finally {
                setLoading(false);
            }
        };

        const handleStripeSuccess = async (sessionId) => {
            try {
                // Gọi endpoint mới để xác minh Stripe và lấy orderId
                const res = await fetch(`http://localhost:3001/checkout/verify-stripe-payment?sessionId=${sessionId}`);
                const data = await res.json();

                if (res.ok && data.status === 'success' && data.orderId) {
                    notification.success({
                        message: "Thanh toán thành công!",
                        description: "Đang tải thông tin đơn hàng của bạn."
                    });
                    fetchOrderDetails(data.orderId);
                } else {
                    setError(true);
                    setLoading(false);
                    notification.error({
                        message: "Lỗi",
                        description: data.message || "Xác minh thanh toán Stripe thất bại."
                    });
                }
            } catch (err) {
                setError(true);
                setLoading(false);
                notification.error({
                    message: "Lỗi",
                    description: "Không thể xác minh thanh toán từ Stripe."
                });
            }
        };

        // Ưu tiên xử lý Stripe nếu có sessionId, sau đó mới đến orderId
        if (sessionIdFromQuery) {
            setLoading(true);
            handleStripeSuccess(sessionIdFromQuery);
        } else if (orderId) {
            fetchOrderDetails(orderId);
        } else {
            // Không có thông tin gì để xử lý
            setLoading(false);
            setError(true);
            notification.error({
                message: "Lỗi",
                description: "Không có thông tin đơn hàng để hiển thị."
            });
        }
    }, [orderId, sessionIdFromQuery]); // Đã thay đổi dependencies

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-100">
                <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} tip="Đang tải thông tin đơn hàng..." />
            </div>
        );
    }

    if (error || !orderDetails) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-100">
                <Result
                    status="error"
                    title="Có lỗi xảy ra"
                    subTitle="Không thể tìm thấy thông tin đơn hàng của bạn. Vui lòng thử lại hoặc liên hệ hỗ trợ."
                    extra={[
                        <Button type="primary" key="home" icon={<HomeOutlined />}>
                            <Link to="/">Quay về trang chủ</Link>
                        </Button>,
                        <Button key="buy" icon={<ShoppingOutlined />}>
                            <Link to="/products">Tiếp tục mua sắm</Link>
                        </Button>,
                    ]}
                />
            </div>
        );
    }

    const totalAmount = orderDetails.products?.reduce((total, item) => total + (item.totalPrice || 0), 0) || orderDetails.amount || 0;
    const productsColumns = [
        {
            title: 'Sản phẩm',
            dataIndex: ['productInfo', 'title'],
            key: 'title',
            render: (text, record) => (
                <Space>
                    <img src={record.productInfo?.thumbnail} alt={text} style={{ width: 64, height: 64, objectFit: 'cover' }} />
                    <div>
                        <Text strong>{text}</Text><br />
                        <Text type="secondary">Số lượng: {record.quantity}</Text>
                    </div>
                </Space>
            )
        },
        {
            title: 'Đơn giá',
            dataIndex: 'priceNew',
            key: 'priceNew',
            render: (price) => formatCurrencyVND(price || 0),
        },
        {
            title: 'Tổng',
            dataIndex: 'totalPrice',
            key: 'totalPrice',
            render: (total, record) => {
                const finalPrice = total || (record.priceNew * record.quantity);
                return <Text strong className="text-red-600">{formatCurrencyVND(finalPrice || 0)}</Text>;
            },
        },
    ];

    const statusMap = {
        'pending': { icon: <ClockCircleOutlined />, color: 'default', text: 'Đang chờ' },
        'success': { icon: <CheckCircleOutlined />, color: 'success', text: 'Đã duyệt' },
        'approved': { icon: <CheckCircleOutlined />, color: 'success', text: 'Đã duyệt' },
        'false': { icon: <CloseCircleOutlined />, color: 'error', text: 'Đã hủy' },
        'cancelled': { icon: <CloseCircleOutlined />, color: 'error', text: 'Đã hủy' },
        'paid': { icon: <CheckCircleOutlined />, color: 'success', text: 'Đã thanh toán' },
    };
    const currentStatus = statusMap[orderDetails.status] || statusMap['pending'];
    const isCodPayment = orderDetails.paymentMethod?.toLowerCase() === 'cod';

    return (
        <div className="py-12 bg-gray-100 min-h-screen flex justify-center">
            <Card className="w-full max-w-5xl shadow-lg rounded-lg p-6">
                <Result
                    status="success"
                    title="Đặt hàng thành công!"
                    subTitle={`Cảm ơn bạn đã tin tưởng và mua sắm tại cửa hàng của chúng tôi. Mã đơn hàng của bạn là: ${orderDetails._id}`}
                    extra={[
                        <Button type="primary" key="home" icon={<HomeOutlined />}>
                            <Link to="/">Về trang chủ</Link>
                        </Button>,
                        <Button key="buy" icon={<ShoppingOutlined />}>
                            <Link to="/products">Tiếp tục mua sắm</Link>
                        </Button>,
                        <Link to="/order/history" key="history">
                            <Button icon={<ClockCircleOutlined />}>Lịch sử đơn hàng</Button>
                        </Link>
                    ]}
                />

                <div className="mt-8">
                    <Title level={4}>Thông tin đơn hàng</Title>
                    <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
                        <Descriptions.Item label="Mã đơn hàng">{orderDetails._id}</Descriptions.Item>
                        <Descriptions.Item label="Ngày đặt">
                            {dayjs(orderDetails.createdAt).format('HH:mm DD-MM-YYYY')}
                        </Descriptions.Item>
                        <Descriptions.Item label="Trạng thái">
                            <Tag icon={currentStatus.icon} color={currentStatus.color}>{currentStatus.text}</Tag>
                        </Descriptions.Item>

                        {isCodPayment && (
                            <>
                                <Descriptions.Item label="Tên khách hàng">{orderDetails.userInfo?.fullName || 'N/A'}</Descriptions.Item>
                                <Descriptions.Item label="Số điện thoại">{orderDetails.userInfo?.phone || 'N/A'}</Descriptions.Item>
                                <Descriptions.Item label="Địa chỉ" span={2}>
                                    {orderDetails.userInfo?.address || 'N/A'}
                                </Descriptions.Item>
                            </>
                        )}

                        <Descriptions.Item label="Tổng tiền" span={2}>
                            <Text strong className="text-red-600 text-lg">{formatCurrencyVND(totalAmount)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Phương thức thanh toán">
                            <Tag icon={<FileTextOutlined />} color="processing">
                                {isCodPayment ? 'Thanh toán khi nhận hàng (COD)' : 'Stripe (Thẻ tín dụng)'}
                            </Tag>
                        </Descriptions.Item>
                    </Descriptions>

                    <Title level={4} className="mt-6">Chi tiết sản phẩm</Title>
                    <Table
                        columns={productsColumns}
                        dataSource={orderDetails.products}
                        pagination={false}
                        rowKey="productId"
                    />
                </div>
            </Card>
        </div>
    );
};

export default OrderSuccess;