export const sendMessageToBot = async (message) => {
    try {
        const res = await fetch("http://localhost:3001/chat/new", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({ message }),
        });
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Lỗi khi gửi tin nhắn đến chatbot:", error);
        throw error;
    }
};