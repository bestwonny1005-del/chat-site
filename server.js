const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let userCount = 0;
let messages = [];

io.on("connection", (socket) => {

    console.log("사용자 접속");

    socket.emit("chat history", messages);

    userCount++;
    io.emit("user count", userCount);

    socket.on("join", (nickname) => {

        socket.nickname = nickname;

        io.emit(
            "system message",
            `${nickname}님이 입장했습니다.`
        );

    });

    socket.on("chat message", (msg) => {

        const now = new Date();

        const time =
            now.getHours().toString().padStart(2, "0")
            + ":" +
            now.getMinutes().toString().padStart(2, "0");

        const messageData = {
            nickname: socket.nickname,
            message: msg,
            time: time
        };

        messages.push(messageData);

        if (messages.length > 100) {
            messages.shift();
        }

        io.emit("chat message", messageData);

    });

    socket.on("disconnect", () => {

        userCount--;

        io.emit("user count", userCount);

        if (socket.nickname) {

            io.emit(
                "system message",
                `${socket.nickname}님이 퇴장했습니다.`
            );

        }

    });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("서버 실행!");
});

