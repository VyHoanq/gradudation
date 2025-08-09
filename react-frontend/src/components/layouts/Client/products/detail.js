import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { IoGiftOutline } from 'react-icons/io5';
import { FaRegStar } from 'react-icons/fa';
import Cookies from 'js-cookie';
import { useDispatch } from 'react-redux';
import { Navigation, A11y } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { addToCart, getCartItem } from '../../../../actions/cart';
import { AlertError, AlertSuccess } from '../Alert.js/Alert-top-right';
import formatCurrencyVND from '../../../../helper/format-money';

const DetailProduct = () => {
    const { slugProduct } = useParams();
    const dispatch = useDispatch();
    const [product, setProduct] = useState([]);
    const [loading, setLoading] = useState(true);
    const [list, setList] = useState([]);

    useEffect(() => {
        const fetchApi = async () => {
            const res = await fetch(`http://localhost:3001/products/detail/${slugProduct}`);
            const data = await res.json();
            setProduct(data.product);
            setList(data.sameProducts);
            setLoading(false);
        };
        fetchApi();
    }, [slugProduct]);

    const handleSubmit = (id) => {
        const data = {
            productId: id,
            quantity: 1,
            cartId: Cookies.get('cartId'),
        };
        dispatch(addToCart(data)).then((response) => {
            if (response.status === 'success') {
                AlertSuccess(response.message);
            } else {
                dispatch(getCartItem());
                AlertError(response.message || 'Cập nhật giỏ hàng không thành công!');
            }
        });
    };

    return !loading ? (
        <div className="p-4 max-w-screen-xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Image */}
                <div className="lg:w-1/2">
                    <img src={product?.thumbnail} alt={product?.title} className="rounded-lg w-full max-h-[400px] object-contain" />
                </div>

                {/* Info */}
                <div className="lg:w-1/2 space-y-4">
                    <h1 className="text-2xl font-bold text-gray-900">{product?.title}</h1>

                    <div className="flex items-center text-yellow-400">
                        {[...Array(4)].map((_, i) => (
                            <FaRegStar key={i} />
                        ))}
                        <span className="ml-2 text-sm text-gray-500">1 đánh giá</span>
                    </div>

                    <div className="text-sm text-gray-600">Còn lại: {product?.stock} sản phẩm</div>

                    <div className="text-3xl font-bold text-red-600">{formatCurrencyVND(product?.priceNew)}</div>
                    <div className="line-through text-gray-400">{formatCurrencyVND(product?.price)}</div>
                    <div className="text-white bg-red-500 inline-block px-2 py-1 rounded">{product?.discountPercentage}%</div>

                    <div className="bg-red-100 p-4 rounded">
                        <h2 className="text-lg font-semibold text-red-700 mb-2 flex items-center gap-2">
                            <IoGiftOutline className="text-xl" /> Quà khuyến mãi
                        </h2>
                        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                            <li>
                                Tặng ngay 1x Màn hình ASUS TUF GAMING VG27AQL3A-W 27" Fast IPS 2K 180Hz trị giá 7.490.000₫
                            </li>
                            <li>
                                Tặng ngay 1x Ổ Cứng SSD WD Blue SN580 1TB M.2 NVMe PCIe Gen4 trị giá 2.390.000₫
                            </li>
                        </ul>
                    </div>

                    {product?.stock > 0 ? (
                        <button
                            onClick={() => handleSubmit(product?._id)}
                            className="w-full py-3 bg-red-600 text-white font-semibold rounded shadow hover:bg-red-700"
                        >
                            MUA NGAY
                            <div className="text-sm font-normal">Giao tận nơi hoặc nhận tại cửa hàng</div>
                        </button>
                    ) : (
                        <button
                            disabled
                            className="w-full py-3 bg-gray-300 text-white font-semibold rounded"
                        >
                            Hết hàng
                            <div className="text-sm font-normal">Rất tiếc vì sự bất tiện này!</div>
                        </button>
                    )}
                </div>
            </div>

            {/* Mô tả sản phẩm */}
            <div className="mt-10">
                <h2 className="text-xl font-semibold border-b pb-2 mb-4">Cấu hình chi tiết</h2>
                <div dangerouslySetInnerHTML={{ __html: product?.description }} className="text-sm text-gray-700" />
            </div>

            {/* Sản phẩm tương tự */}
            <div className="mt-10">
                <h2 className="text-xl font-semibold border-b pb-2 mb-4">Thông tin sản phẩm tương tự</h2>
                <Swiper
                    modules={[Navigation, A11y]}
                    spaceBetween={20}
                    slidesPerView={4}
                    navigation
                    breakpoints={{
                        1024: { slidesPerView: 4 },
                        768: { slidesPerView: 3 },
                        640: { slidesPerView: 2 },
                        0: { slidesPerView: 1 },
                    }}
                >
                    {list.map((item) => (
                        <SwiperSlide key={item._id}>
                            <div className="border rounded shadow p-2 hover:shadow-lg transition-all">
                                <Link to={`/products/detail/${item.slug}`}>
                                    <img
                                        src={item.thumbnail}
                                        alt={item.title}
                                        className="h-32 w-full object-contain rounded mb-2"
                                    />
                                    <h3 className="font-medium text-gray-900 truncate text-sm">{item.title}</h3>
                                    <div
                                        dangerouslySetInnerHTML={{ __html: item.description }}
                                        className="text-xs text-gray-600 mt-1 h-10 overflow-hidden"
                                    ></div>
                                    <div className="mt-2">
                                        <div className="line-through text-gray-400 text-xs">
                                            {formatCurrencyVND(item.price)}
                                        </div>
                                        <div className="text-red-600 font-semibold text-sm">
                                            {formatCurrencyVND(item.priceNew)}
                                        </div>
                                        <div className="text-xs bg-red-500 text-white px-1 inline-block rounded">
                                            {item.discountPercentage}%
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    ) : (
        <div className="text-center py-20">Đang xử lý...</div>
    );
};

export default DetailProduct;