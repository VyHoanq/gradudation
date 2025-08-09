import { Alert, Button, Flex, Tooltip } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CloseOutlined, SendOutlined } from "@ant-design/icons";
import { useNavigate } from 'react-router';
import { sendMessageToBot } from '../../../../services/chat.services';
import { addMessage } from '../../../../reducers/auth';
// import './chat.css';


const ChatBotAI = () => {

    const [openChat, setOpenChat] = useState(true);
    const inputRef = useRef();
    const chatContainerRef = useRef();
    const [chatMessage, setChatMessage] = useState([]);
    const userInfo = useSelector((state) => state.auth.userInfo); // Sửa userInfo thành object
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const dispatch = useDispatch();

    useEffect(() => {
        // Tự động cuộn xuống cuối khi có tin nhắn mới
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [userInfo?.chat, chatMessage, isLoading]); // Sửa lại dependencies

    const handleToggleChat = () => {
        setOpenChat(prev => !prev);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const content = inputRef.current?.value;
        if (!content) return;

        if (inputRef && inputRef.current) {
            inputRef.current.value = "";
        }

        const newUserMessage = { role: "user", content };
        setChatMessage((prev) => [...prev, newUserMessage]);
        setIsLoading(true);

        try {
            // Dispatch tin nhắn người dùng
            dispatch(addMessage(newUserMessage));

            const data = await sendMessageToBot(content);
            if (data.status === 200) {
                const assistantMessage = {
                    role: "assistant",
                    content: data.response,
                    products: data.products || []
                };
                // Dispatch tin nhắn của bot
                dispatch(addMessage(assistantMessage));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false); // Kết thúc trạng thái loading
        }
    };

    const combinedChat = [...(userInfo?.chat || []), ...chatMessage];

    const renderChatContent = (chat, index) => {
        const isUser = chat.role === 'user';
        const hasProducts = chat.products && chat.products.length > 0;

        return (
            <div key={index} className={`message__role-chat ${isUser ? 'user-message' : 'ai-message'}`} style={{ flexDirection: isUser ? 'row-reverse' : 'row' }}>
                <div className='message__role-chat__avatar'>
                    {isUser ? (
                        <img
                            src={userInfo?.avatar || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfD7wShELxTwempY89oORR9opWTBU-xKu-Cw&s"}
                            alt=""
                            style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                        />
                    ) : (
                        <img
                            src="https://lienquan.garena.vn/wp-content/uploads/2024/05/25e974e952adeaf416ea2bf3c751f7c05a4df884a0bf41.jpg"
                            alt=""
                            style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                        />
                    )}
                </div>
                <div className='message__role-chat__input' style={{ backgroundColor: isUser ? '#de1c32' : '#f2f2f2', color: isUser ? '#fff' : '#000' }}>
                    <div>{chat.content}</div>
                    {hasProducts && (
                        <div className="product-list">
                            {chat.products.map((product, pIndex) => (
                                <div
                                    key={pIndex}
                                    onClick={() => navigate(`/products/detail/${product.slug}`)}
                                    className="border p-2 rounded shadow mb-2 bg-white cursor-pointer hover:shadow-md transition"
                                >
                                    <img src={product.thumbnail} alt={product.title} className="w-24 h-24 object-cover" />
                                    <div className="font-semibold">{product.title}</div>
                                    <div className="text-red-500">
                                        {Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(product.price)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <>
            <div className='chatbot-icon-modal' onClick={handleToggleChat}>
                <Tooltip title="Trợ lý AI" placement="left" color={'red'} key={'red'} style={{ zIndex: 119999 }}>
                    <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqbY5QqyK324BZJ9anxZRGWRXiv1Xo7g2liw&s"
                        alt="" style={{ width: '100%', height: '100%', borderRadius: 10 }} />
                </Tooltip>
            </div>
            <div className={`box-message-ai ${openChat ? '' : 'show'} `}>
                <div className='box-message-ai__top'>
                    <div className='box__logo' style={{ display: 'flex', alignItems: 'center' }}>
                        <img
                            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqbY5QqyK324BZJ9anxZRGWRXiv1Xo7g2liw&s"
                            alt=""
                            style={{ width: '35px', height: '35px', borderRadius: '50%', marginRight: 5 }}
                        />
                        <div>
                            <h1><b>Trợ lý ảo ShopTech</b></h1>
                            <h1 style={{ fontSize: 11, color: '#f2f2f2' }}>Giải đáp mọi câu hỏi về công nghệ</h1>
                        </div>
                    </div>
                    <div className='box__close' onClick={handleToggleChat}>
                        <CloseOutlined style={{ fontSize: 20, cursor: 'pointer' }} />
                    </div>
                </div>
                <div className='box-message-ai__center' ref={chatContainerRef}>
                    {!userInfo || Object.keys(userInfo).length === 0 ? (
                        <Flex justify={'center'} align={'center'}>
                            <Alert
                                style={{ marginTop: 20 }}
                                message="Chatbot"
                                description="Bạn cần đăng nhập để dùng tính năng này"
                                type="warning"
                                showIcon
                            />
                        </Flex>
                    ) : (
                        (userInfo?.chat || []).map(renderChatContent)
                    )}
                    {isLoading && (
                        <div className='message__role-chat'>
                            <div className='message__role-chat__avatar'>
                                <img
                                    src="https://lienquan.garena.vn/wp-content/uploads/2024/05/25e974e952adeaf416ea2bf3c751f7c05a4df884a0bf41.jpg"
                                    alt=""
                                    style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                                />
                            </div>
                            <div className='message__role-chat__input' style={{ backgroundColor: '#f2f2f2' }}>
                                Đang xử lý...
                            </div>
                        </div>
                    )}
                </div>
                <div className='box-message-ai__bottom'>
                    {!userInfo || Object.keys(userInfo).length === 0 ? null : (
                        <form onSubmit={handleSubmit} style={{
                            display: 'flex',
                            width: '100%',
                            height: '100%',
                            alignItems: 'center',
                            justifyItems: 'center'
                        }}>
                            <input
                                type="text"
                                ref={inputRef}
                                name='message'
                                placeholder='Hỏi trợ lý ảo Teeme để được tư vấn'
                                disabled={isLoading}
                            />
                            <Button
                                htmlType="submit"
                                type='submit'
                                icon={<SendOutlined style={{ color: '#de1c32' }} />}
                                disabled={isLoading}
                            />
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default ChatBotAI;
