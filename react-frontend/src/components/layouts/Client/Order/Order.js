// Order.js
import React, { useEffect, useState } from 'react';
import formatCurrencyVND from '../../../../helper/format-money';
import { Alert, Button, Flex, Table, Radio, Card, Typography, Space } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Form, Input } from 'antd';
import { AlertError, AlertSuccess } from '../Alert.js/Alert-top-right';
import { emptyCart } from '../../../../actions/cart';
import { DollarCircleOutlined, CreditCardOutlined } from '@ant-design/icons';
import { loadStripe } from '@stripe/stripe-js';
import stripeLogo from '../../../../asset/imgs/payment/logoStripe.png';
import logoPaypal from '../../../../asset/imgs/payment/logoPaypal.png';

const { Title } = Typography;

// 🔧 Cập nhật kiểm tra biến môi trường đúng cách
const STRIPE_PK = process.env.REACT_APP_STRIPE_KEY || process.env.REACT_APP_STRIPE_PUBLIC_KEY;
if (!STRIPE_PK) console.error('⚠️ Thiếu biến môi trường REACT_APP_STRIPE_KEY');
const stripePromise = STRIPE_PK ? loadStripe(STRIPE_PK) : null;

const Order = () => {
    const [dataOrder, setDataOrder] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cod'); // Thêm state để quản lý phương thức thanh toán
    const [form] = Form.useForm();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchApi = async () => {
            const res = await fetch("http://localhost:3001/checkout", {
                    method: "GET",
                    credentials: "include",
                });
                const data = await res.json();
                setDataOrder([data.dataCart]);
                setLoading(false);
        };
        fetchApi();
    }, []);

    const onFinish = async (values) => {
        if (paymentMethod !== 'cod') return; // Chỉ xử lý khi phương thức là COD
        try {
            const res = await fetch("http://localhost:3001/checkout/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(values),
            });

            const data = await res.json();

            if (data.status === "success") {
                dispatch(emptyCart());
                AlertSuccess(data.message);
                const orderId = data.order?._id || data.order?.orderId || '';
                navigate(`/cart/order/success?orderId=${orderId}`);
            } else {
                AlertError(data.message);
            }
        } catch (error) {
            console.error(error);
            AlertError("Đã xảy ra lỗi khi gửi đơn hàng");
        }
    };

    const columns = [
        {
            title: 'Tên sản phẩm',
            dataIndex: 'title',
            key: 'title',
            render: (_, record) => (
                <>{record.products.map((item) => <h1 key={item.productInfo._id}>{item.productInfo.title}</h1>)}</>
            )
        },
        {
            title: 'Hình ảnh',
            dataIndex: 'thumbnail',
            key: 'thumbnail',
            render: (_, record) => (
                <>{record.products.map((item) => (
                    <img
                        key={item.productInfo._id}
                        className="w-8 h-8 object-cover mr-2"
                        src={item.productInfo.thumbnail}
                        alt={item.productInfo.title}
                    />
                ))}</>
            )
        },
        {
            title: 'Đơn giá',
            dataIndex: 'price',
            key: 'price',
            render: (_, record) => (
                <>{record.products.map((item) => <h1 key={item.productInfo._id}>{formatCurrencyVND(parseInt(item.productInfo.priceNew))}</h1>)}</>
            )
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            render: (_, record) => (
                <>{record.products.map((item) => <h1 key={item.productInfo._id}>x{item.quantity}</h1>)}</>
            )
        },
        {
            title: 'Thành tiền',
            dataIndex: 'totalPrice',
            key: 'totalPrice',
            render: (_, record) => (
                <>{record.products.map((item) => <h1 key={item.productInfo._id}>{formatCurrencyVND(item.totalPrice)}</h1>)}</>
            )
        },
        {
            title: 'Tổng đơn',
            dataIndex: 'total',
            key: 'total',
            render: (_, record) => {
                const finalTotal = record.products.reduce((total, product) => total + product.totalPrice, 0);
                return <h1 className="text-red-600 text-xl font-bold">{formatCurrencyVND(finalTotal)}</h1>;
            }
        },
    ];

    const makeStripePayment = async () => {
        try {
            setPaymentLoading(true);

            if (!stripePromise) {
                AlertError("Stripe chưa sẵn sàng. Liên hệ Admin.");
                setPaymentLoading(false);
                return;
            }

            const products = dataOrder[0]?.products;
            if (!products || products.length === 0) {
                AlertError("Giỏ hàng trống. Vui lòng thêm sản phẩm để thanh toán.");
                setPaymentLoading(false);
                return;
            }

            const stripe = await stripePromise;

            // Gửi thông tin sản phẩm để tạo session thanh toán
            const body = {
                products: products,
                currency: 'vnd'
            };

            const response = await fetch(`http://localhost:3001/create-checkout-session`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(body)
            });

            const session = await response.json();

            if (session.error) {
                AlertError(session.error);
                setPaymentLoading(false);
                return;
            }

            const result = await stripe.redirectToCheckout({
                sessionId: session.id
            });

            if (result.error) {
                AlertError(result.error.message);
            }
        } catch (error) {
            console.error('Payment error:', error);
            AlertError('Có lỗi xảy ra khi thanh toán');
        } finally {
            setPaymentLoading(false);
        }
    };

    // Hàm xử lý khi người dùng chọn phương thức thanh toán
    const handlePaymentMethodChange = (e) => {
        setPaymentMethod(e.target.value);
    };

    return (
        <div className="py-8 px-4 bg-gray-100 min-h-screen">
            <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-6 md:p-10">
                <Flex justify="space-between" className="mb-6">
                    <Title level={3} className="!mb-0 uppercase">Xác nhận đơn hàng</Title>
                    <Link to="/cart">
                        <Button type="link" className="text-blue-500 hover:text-blue-600 p-0">← Quay lại giỏ hàng</Button>
                    </Link>
                </Flex>

                {/* Table đơn hàng */}
                <div className="overflow-auto max-h-[400px] mb-8">
                    <Table
                        columns={columns}
                        dataSource={dataOrder}
                        pagination={false}
                        scroll={{ x: "max-content" }}
                        rowKey="_id"
                        bordered
                    />
                </div>

                {/* Thông tin + Thanh toán */}
                {dataOrder[0]?.products?.length > 0 && (
                    <>
                        <Alert message="Vui lòng điền đầy đủ và chính xác thông tin đặt hàng." type="info" showIcon className="mb-6" />

                        <Form
                            form={form}
                            name="orderForm"
                            onFinish={onFinish}
                            autoComplete="off"
                            layout="horizontal"
                            labelCol={{ span: 6 }}
                            wrapperCol={{ span: 18 }}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Thông tin người nhận */}
                                <div className="space-y-4">
                                    <Title level={4}>Thông tin người nhận</Title>

                                    <Form.Item
                                        label="Họ và tên"
                                        name="fullName"
                                        rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
                                    >
                                        <Input size="large" />
                                    </Form.Item>

                                    <Form.Item
                                        label="Địa chỉ"
                                        name="address"
                                        rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                                    >
                                        <Input size="large" />
                                    </Form.Item>

                                    <Form.Item
                                        label="Email"
                                        name="email"
                                        rules={[
                                            { required: true, message: 'Vui lòng nhập Email' },
                                            { type: 'email', message: 'Email không hợp lệ' }
                                        ]}
                                    >
                                        <Input size="large" />
                                    </Form.Item>

                                    <Form.Item
                                        label="Số điện thoại"
                                        name="phone"
                                        rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
                                    >
                                        <Input size="large" />
                                    </Form.Item>
                                </div>

                                {/* Phương thức thanh toán */}
                                <div className="space-y-4">
                                    <Title level={4}>Phương thức thanh toán</Title>

                                    <Radio.Group value={paymentMethod} onChange={handlePaymentMethodChange} className="w-full">
                                        <Space direction="vertical" className="w-full">
                                            <Card
                                                hoverable
                                                className={`cursor-pointer border transition-all ${paymentMethod === 'online' ? 'border-green-500 shadow' : 'border-gray-200'}`}
                                                onClick={() => setPaymentMethod('online')}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="text-base font-medium">Thanh toán trực tuyến</span>
                                                    <div className="flex items-center gap-2">
                                                        <img src={stripeLogo} alt="Stripe" className="h-6" />
                                                        <img src={logoPaypal} alt="Paypal" className="h-6" />
                                                    </div>
                                                </div>
                                            </Card>

                                            <Card
                                                hoverable
                                                className={`cursor-pointer border transition-all ${paymentMethod === 'cod' ? 'border-blue-500 shadow' : 'border-gray-200'}`}
                                                onClick={() => setPaymentMethod('cod')}
                                            >
                                                <div className="flex items-center">
                                                    <DollarCircleOutlined className="text-xl mr-2 text-blue-500" />
                                                    <span className="text-base font-medium">Thanh toán khi nhận hàng (COD)</span>
                                                </div>
                                            </Card>
                                        </Space>
                                    </Radio.Group>
                                </div>
                            </div>

                            {/* Nút đặt hàng */}
                            <div className="mt-10 flex justify-end">
                                {paymentMethod === 'cod' ? (
                                    <Form.Item className="w-full md:w-1/2 mb-0">
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            icon={<DollarCircleOutlined />}
                                            size="large"
                                            className="w-full bg-blue-600 hover:bg-blue-700"
                                        >
                                            Hoàn tất đơn hàng
                                        </Button>
                                    </Form.Item>
                                ) : (
                                    <Form.Item className="w-full md:w-1/2 mb-0">
                                        <Button
                                            type="primary"
                                            onClick={makeStripePayment}
                                            icon={<CreditCardOutlined />}
                                            size="large"
                                            loading={paymentLoading}
                                            className="w-full bg-green-600 hover:bg-green-700"
                                        >
                                            Thanh toán bằng Stripe
                                        </Button>
                                    </Form.Item>
                                )}
                            </div>
                        </Form>
                    </>
                )}
            </div>
        </div>
    );

};

export default Order;