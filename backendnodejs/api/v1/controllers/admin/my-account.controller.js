const AccountModel = require('../../models/account.model');
const RoleModel = require('../../models/role.model');

const systemConfig = require('../../../../config/system');

// module.exports.index = async (req, res) => {

//     res.render("admin/pages/my-account/index", {
//         titlePage: "danh sach tai khoan",
//     });
// }

module.exports.index = async (req, res) => {
    try {
        const user = req.user; // đã được gán từ middleware
        const role = req.role;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Bạn chưa đăng nhập",
            });
        }

        return res.status(200).json({
            status: "success",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phone: user.phone,
                avatar: user.avatar || null,
                role: {
                    _id: role?._id || null,
                    title: role?.title || "Không có quyền",
                }
            }
        });
    } catch (error) {
        console.error("Lỗi khi lấy thông tin tài khoản:", error);
        return res.status(500).json({
            status: "error",
            message: "Đã xảy ra lỗi khi lấy thông tin tài khoản",
        });
    }
};
