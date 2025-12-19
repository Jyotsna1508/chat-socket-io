import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";

const app = express();
const server = http.createServer(app);

app.use(express.static(path.join(process.cwd(), "public")));

const io = new Server(server);

let socketConnected = new Set();

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);
  socketConnected.add(socket.id);
  io.emit("clients-total", socketConnected.size);

  socket.on("disconnect", () => {
    socketConnected.delete(socket.id);
    io.emit("clients-total", socketConnected.size);
  });

  socket.on('message', (data)=> {
    socket.broadcast.emit('chatMessage', data);
    console.log('chatMessage', data);
    });

    socket.on('feedback', (data) => {
    socket.broadcast.emit('feedback', data)
    });
});

server.listen(4000, () => console.log("Server running on 4000"));
