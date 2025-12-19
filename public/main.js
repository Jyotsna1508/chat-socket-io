const socket = io();
const cliensTotal = document.getElementById("clients-total");
const messageContainer = document.getElementById("message-container");
const nameInput = document.getElementById("name-input");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const messageTone = new Audio('/message_tone.mp3');
let audioUnlocked = false;

function unlockAudio() {
  if (audioUnlocked) return;

  messageTone.play()
    .then(() => {
      messageTone.pause();
      messageTone.currentTime = 0;
      audioUnlocked = true;
      console.log("Audio unlocked");
    })
    .catch(() => {});
}
messageForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

function sendMessage() {
  const data = {
    name: nameInput.value,
    message: messageInput.value,
    dateTime: new Date(),
  };
  if (messageInput.value) {
    socket.emit("message", data);
    addMessageToUI(true, data);
    messageInput.value = "";
  }
}

socket.on("connect", () => console.log("Connected:", socket.id));
socket.on("connect_error", (err) => console.error("Connection error:", err));

socket.on("clients-total", (count) => {
  console.log("Received:", count);
  document.getElementById(
    "clients-total"
  ).textContent = `Total clients: ${count}`;
});

socket.on("chatMessage", (data) => {
  if (audioUnlocked) {
    messageTone.currentTime = 0;
    messageTone.play();
  }
  addMessageToUI(false, data);
});

function addMessageToUI(ownMessage, data) {
 clearBack();
  const element = `  
    <li class="${ownMessage ? "message-right" : "message-left"}">
        <p class="message">
            ${data.message}
            <span>${data.name} | ${moment(data.time).fromNow()}</span>
        </p>

          </li>`;
  messageContainer.innerHTML += element;
  scrollToBottom();
}

function scrollToBottom() {
  messageContainer.scrollTo(0, messageContainer.scrollHeight);
}

messageInput.addEventListener('focus', (e)=>{
    socket.emit('feedback', {
        feedback: `${nameInput.value} is typing`
    })
})

messageInput.addEventListener('keypress', (e)=>{
    socket.emit('feedback', {
        feedback: `${nameInput.value} is typing`
    })
})

messageInput.addEventListener('blur', (e)=>{
    socket.emit('feedback', {
        feedback: ""
    })
})

 socket.on('feedback', (data) => {
    clearBack();
   const element = ` <li class="message-feedback">
          <p class="feedback" id="feedback">
           ${data.feedback}
          </p>
        </li>`

        messageContainer.innerHTML += element;
 })

 function clearBack(){
    document.querySelectorAll('li.message-feedback').forEach((element)=> {
        element.parentNode.removeChild(element)
    })
 }

 document.addEventListener("click", () => {
  messageTone.play().then(() => {
    messageTone.pause();
    messageTone.currentTime = 0;
  });
}, { once: true });
document.addEventListener("click", unlockAudio, { once: true });
document.addEventListener("keydown", unlockAudio, { once: true });