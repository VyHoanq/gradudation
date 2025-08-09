import React, { useEffect, useState } from 'react';
import { Button, Form, Input } from 'antd';
import { AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import { useDispatch, useSelector } from 'react-redux';
import { adminLogin, getAdminInfo } from '../../../../../actions/admin.auth';
import { useNavigate, useLocation } from 'react-router';
import Lottie from 'lottie-react';
import loadingAnimation from '../../../../loading/loading.json';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const adminInfo = useSelector((state) => state.admin.adminInfo || {});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dispatch(getAdminInfo()).finally(() => setLoading(false));
    }, [dispatch]);

    useEffect(() => {
        if (adminInfo.token && location.pathname === '/admin/auth/login') {
            navigate('/admin/dashboard');
        }
    }, [adminInfo, navigate, location]);

    const onFinish = async (values) => {
        dispatch(adminLogin(values)).then((response) => {
            if (response.status === 'success') {
                AlertSuccess(response.message);
                navigate('/admin/dashboard');
            } else {
                setError(response.message);
            }
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-100">
                <Lottie animationData={loadingAnimation} style={{ width: 150 }} loop />
            </div>
        );
    }

    return (
        <section className="bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
                <div className="w-full bg-white rounded-lg shadow dark:border sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                    <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
                        <h1 className="text-xl font-bold text-center leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white uppercase">
                            Login Admin
                        </h1>

                        {error && (
                            <div className="text-red-600 text-sm font-medium text-center">{error}</div>
                        )}

                        <Form
                            name="login-form"
                            layout="vertical"
                            onFinish={onFinish}
                            autoComplete="off"
                            size="large"
                        >
                            <Form.Item
                                label={<span className="text-sm font-medium text-gray-900 dark:text-white">Email</span>}
                                name="email"
                                rules={[{ required: true, message: 'Vui lòng nhập email!' }]}
                            >
                                <Input
                                    type="email"
                                    className="bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                    placeholder="name@gmail.com"
                                />
                            </Form.Item>

                            <Form.Item
                                label={<span className="text-sm font-medium text-gray-900 dark:text-white">Mật khẩu</span>}
                                name="password"
                                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                            >
                                <Input.Password
                                    placeholder="••••••••"
                                    className="bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                                />
                            </Form.Item>

                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2"
                                >
                                    Đăng nhập
                                </Button>
                            </Form.Item>
                        </Form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Login;
