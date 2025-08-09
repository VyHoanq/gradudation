import { AUTH_LOGIN, GET_INFO_USER, AUTH_REGISTER, AUTH_LOGOUT } from "../actions/type";

const initialState = {
    userInfo: [],
};

const authReducer = (state = initialState, action) => {
    switch (action.type) {
        case AUTH_LOGIN:
            return {
                ...state,
                userInfo: action.payload.userInfo,
                // status: action.payload.status,
                // message: action.payload.message
            };
        case GET_INFO_USER:
            return {
                ...state,
                userInfo: action.payload.userInfo,
            };
        case AUTH_REGISTER:
            return {
                ...state,
                userInfo: action.payload.userInfo,
            };
        case AUTH_LOGOUT:
            return {
                ...state,
                userInfo: action.payload.userInfo,
            };
        case 'ADD_MESSAGE':
            const { message } = action.payload;
            // Tạo một bản sao của userInfo để không thay đổi state gốc
            const updatedUserInfo = { ...state.userInfo };

            // Đảm bảo mảng chat tồn tại trước khi push tin nhắn mới
            if (!updatedUserInfo.chat) {
                updatedUserInfo.chat = [];
            }
            updatedUserInfo.chat.push(message);

            return {
                ...state,
                userInfo: updatedUserInfo
            };

        default:
            return state;
    }
};

export default authReducer;
export const addMessage = (message) => ({
    type: 'ADD_MESSAGE',
    payload: { message }
});
