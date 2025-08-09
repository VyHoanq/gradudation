import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="bg-white text-black pt-10">
            <div className="max-w-screen-xl mx-auto px-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {/* VỀ TECH47 */}
                <div>
                    <h4 className="font-bold mb-2">VỀ TECH47</h4>
                    <ul className="space-y-1 text-sm">
                        <li><Link to="/about">Giới thiệu</Link></li>
                        <li><Link to="/jobs">Tuyển dụng</Link></li>
                    </ul>
                </div>

                {/* CHÍNH SÁCH */}
                <div>
                    <h4 className="font-bold mb-2">CHÍNH SÁCH</h4>
                    <ul className="space-y-1 text-sm">
                        <li>Chính sách bảo hành</li>
                        <li>Chính sách giao hàng</li>
                        <li>Chính sách bảo mật</li>
                    </ul>
                </div>

                {/* ĐỊA CHỈ */}
                <div>
                    <h4 className="font-bold mb-2">ĐỊA CHỈ</h4>
                    <ul className="space-y-1 text-sm">
                        <li>Địa chỉ: 174 Nguyễn Phước Nguyên</li>
                        <li>Thời gian mở cửa: 8h - 21h</li>
                        <li>Ngày mở cửa: T2 - T7</li>
                    </ul>
                </div>

                {/* HỖ TRỢ */}
                <div>
                    <h4 className="font-bold mb-2">TỔNG ĐÀI HỖ TRỢ (8:00 - 21:00)</h4>
                    <ul className="space-y-1 text-sm">
                        <li><span className="font-semibold">Mua hàng:</span> <a href="tel:0123456789">0123456789</a></li>
                        <li><span className="font-semibold">Bảo hành:</span> <a href="tel:0123456789">0123456789</a></li>
                        <li><span className="font-semibold">Khiếu nại:</span> <a href="tel:0123456789">0123456789</a></li>
                        <li><span className="font-semibold">Email:</span> <a href="mailto:nthvy.20it10@vku.udn.vn">nthvy.20it10@vku.udn.vn</a></li>
                    </ul>
                </div>

                {/* VẬN CHUYỂN + THANH TOÁN */}
                <div>
                    <h4 className="font-bold mb-2">ĐƠN VỊ VẬN CHUYỂN</h4>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {[1, 2, 3, 4].map((i) => (
                            <img key={i} src={`//theme.hstatic.net/200000722513/1001090675/14/ship_${i}.png?v=5861`} alt={`ship_${i}`} className="w-12 h-8 object-contain" />
                        ))}
                    </div>
                    <h4 className="font-bold mb-2">CÁCH THỨC THANH TOÁN</h4>
                    <div className="flex flex-wrap gap-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <img key={i} src={`//theme.hstatic.net/200000722513/1001090675/14/pay_${i}.png?v=5861`} alt={`pay_${i}`} className="w-12 h-8 object-contain" />
                        ))}
                    </div>
                </div>
            </div>

            {/* COPYRIGHT + SOCIALS */}
            <div className="mt-10 border-t border-gray-700 py-6">
                <div className="max-w-screen-xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h4 className="font-semibold">Kết nối với chúng tôi</h4>
                    <div className="flex gap-3">
                        <a href="https://www.facebook.com/profile.php?id=100039298122681" target="_blank" rel="noopener noreferrer">
                            <img src="https://file.hstatic.net/200000636033/file/facebook_1_0e31d70174824ea184c759534430deec.png" alt="facebook" className="w-6 h-6" />
                        </a>
                        <a href="https://www.facebook.com/profile.php?id=100039298122681" target="_blank" rel="noopener noreferrer">
                            <img src="https://file.hstatic.net/200000722513/file/tiktok-logo_fe1e020f470a4d679064cec31bc676e4.png" alt="tiktok" className="w-6 h-6" />
                        </a>
                        <a href="https://bit.ly/GearvnVideos" target="_blank" rel="noopener noreferrer">
                            <img src="https://file.hstatic.net/200000636033/file/youtube_1_d8de1f41ca614424aca55aa0c2791684.png" alt="youtube" className="w-6 h-6" />
                        </a>
                        <a href="https://zalo.me/450955578960321912" target="_blank" rel="noopener noreferrer">
                            <img src="https://file.hstatic.net/200000722513/file/icon_zalo__1__f5d6f273786c4db4a3157f494019ab1e.png" alt="zalo" className="w-6 h-6" />
                        </a>
                        <a href="https://www.facebook.com/groups/VietnamGamingConner" target="_blank" rel="noopener noreferrer">
                            <img src="https://file.hstatic.net/200000636033/file/group_1_54d23abd89b74ead806840aa9458661d.png" alt="group" className="w-6 h-6" />
                        </a>
                    </div>
                    <div>
                        <a href="http://online.gov.vn/Home/WebDetails/74686" target="_blank" rel="noopener noreferrer">
                            <img src="//theme.hstatic.net/200000722513/1001090675/14/logo-bct.png?v=5861" alt="Bộ Công Thương" className="h-10" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
