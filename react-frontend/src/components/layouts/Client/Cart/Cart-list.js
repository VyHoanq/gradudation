import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCartItem, removeCart, updateCart } from '../../../../actions/cart';
import { AlertError, AlertSuccess } from '../Alert.js/Alert-top-right';
import { FaRegTrashAlt } from 'react-icons/fa';
import { Button, Divider, Tooltip, Empty } from 'antd';
import formatCurrencyVND from '../../../../helper/format-money';

const CartList = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const cartItem = useSelector((state) => state.cart.cartItems || []);

    useEffect(() => {
        dispatch(getCartItem());
    }, []);

    const handlePlus = (id) => {
        const item = cartItem.find((i) => i.product_id === id);
        if (item) {
            const data = {
                productId: item.product_id,
                quantity: item.quantity + 1
            };
            dispatch(updateCart(data)).then(res => {
                res.status === 'success' ? AlertSuccess(res.message) : AlertError("Cập nhật thất bại");
            });
        }
    };

    const handleMinus = (id) => {
        const item = cartItem.find((i) => i.product_id === id);
        if (item && item.quantity > 1) {
            const data = {
                productId: item.product_id,
                quantity: item.quantity - 1
            };
            dispatch(updateCart(data)).then(res => {
                res.status === 'success' ? AlertSuccess(res.message) : AlertError("Cập nhật thất bại");
            });
        }
    };

    const handleRemove = (id) => {
        const item = cartItem.find((i) => i.product_id === id);
        if (item) dispatch(removeCart(item.product_id));
    };

    const handleBuy = () => navigate('/cart/order');

    const totalPrice = cartItem.reduce((sum, item) => sum + item.productInfo?.priceNew * item.quantity, 0);

    return (
        <div className="py-6 min-h-[500px] bg-gray-100">
            <div className="container mx-auto max-w-4xl px-4 py-6 bg-white rounded-2xl shadow">
                <h2 className="text-2xl font-bold mb-6 text-center uppercase">Giỏ hàng của bạn</h2>

                {cartItem.length === 0 ? (
                    <div className="text-center py-12">
                        <Empty description="Chưa có sản phẩm nào" />
                        <Link to='/' className="mt-4 inline-block bg-black text-white px-4 py-2 rounded hover:bg-gray-600 transition">
                            Tiếp tục mua hàng
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                            {cartItem.map(item => (
                                <div key={item._id} className="flex items-start gap-4 border rounded-xl p-4 hover:shadow-md transition">
                                    <img src={item.productInfo?.thumbnail} alt={item.productInfo?.title} className="w-20 h-20 object-cover rounded-lg" />
                                    <div className="flex-1">
                                        <Link to={`/products/detail/${item.productInfo?.slug}`} className="text-lg font-semibold hover:text-blue-500">
                                            {item.productInfo?.title}
                                        </Link>
                                        <div className="text-red-500 font-bold mt-1 text-base">
                                            {formatCurrencyVND(item.productInfo?.priceNew * item.quantity)}
                                        </div>
                                        <div className="text-gray-400 line-through text-sm">
                                            {formatCurrencyVND(item.productInfo?.priceNew)}
                                        </div>

                                        <div className="flex items-center gap-2 mt-3">
                                            <Button shape="circle" size="small" onClick={() => handleMinus(item.product_id)} disabled={item.quantity <= 1}>
                                                -
                                            </Button>
                                            <input readOnly value={item.quantity} className="w-10 text-center border rounded-md h-8" />
                                            <Button shape="circle" size="small" onClick={() => handlePlus(item.product_id)} disabled={item.quantity >= item.productInfo?.stock}>
                                                +
                                            </Button>
                                        </div>
                                    </div>
                                    <Tooltip title="Xóa khỏi giỏ hàng">
                                        <Button danger type="text" icon={<FaRegTrashAlt />} onClick={() => handleRemove(item.product_id)} />
                                    </Tooltip>
                                </div>
                            ))}
                        </div>

                        <Divider />

                        <div className="flex justify-between items-center text-lg font-medium">
                            <span>Tổng tiền:</span>
                            <span className="text-xl font-bold text-red-500">{formatCurrencyVND(totalPrice)}</span>
                        </div>

                        <div className="mt-6 text-right">
                            <Button type="primary" size="large" className="bg-red-500 hover:bg-red-400" onClick={handleBuy}>
                                ĐẶT HÀNG NGAY
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default CartList;
