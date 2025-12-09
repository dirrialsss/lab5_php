
let animationId = null;
let eventCounter = 0;
let square1, square2;
let square1Speed = 9;
let square2Speed = 7;
let animWidth, animHeight;
let eventsBatch = []; 

// Елементи DOM
const workLayer = document.getElementById('work');
const animArea = document.getElementById('anim');
const messagesArea = document.getElementById('messages');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const reloadBtn = document.getElementById('reloadBtn');
const eventLogs = document.getElementById('eventLogs');
const block3 = document.getElementById('block3');

function showWork() {
    const block3Rect = block3.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    workLayer.style.position = 'absolute';
    workLayer.style.top = 136 + scrollTop + 'px';
    workLayer.style.left = 380 + scrollLeft + 'px';
    workLayer.style.width = block3Rect.width + 'px';
    workLayer.style.height = block3Rect.height + 'px';
    workLayer.style.display = 'block';
    
    const originalContent = block3.querySelector('.menu');
    if (originalContent) {
        originalContent.style.display = 'none';
    }
    initAnimation();
    logEvent('work_opened', 'Work область відкрита в блоці 3');
}

function closeWork() {
    workLayer.style.display = 'none';
    stopAnimation();
    const originalContent = block3.querySelector('.menu');
    if (originalContent) {
        originalContent.style.display = 'block';
    }
    sendBatchToServer();
    displayEventLogs();
    logEvent('work_closed', 'Work область закрита');
}

function initAnimation() {
    animArea.innerHTML = '';
    messagesArea.innerHTML = '';
    eventsBatch = [];
    animWidth = animArea.offsetWidth - 10; 
    animHeight = animArea.offsetHeight - 50; 
    square1 = createSquare(10, 'red', 0, animHeight/2 - 5); 
    square2 = createSquare(20, 'green', animWidth/2 - 10, 0); 
    animArea.appendChild(square1);
    animArea.appendChild(square2);
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    reloadBtn.style.display = 'none';
    logEvent('animation_initialized', 'Анімація ініціалізована');
}

function createSquare(size, color, x, y) {
    const square = document.createElement('div');
    square.style.width = size + 'px';
    square.style.height = size + 'px';
    square.style.backgroundColor = color;
    square.style.position = 'absolute';
    square.style.left = x + 'px';
    square.style.top = y + 'px';
    square.style.border = '1px solid #000';
    return square;
}
function startAnimation() {
    if (animationId) return;
    startBtn.style.display = 'none';
    stopBtn.style.display = 'inline-block';
    reloadBtn.style.display = 'none';
    logEvent('animation_started', 'Анімація запущена');
    animate();
}

function stopAnimation() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    stopBtn.style.display = 'none';
    startBtn.style.display = 'inline-block';
    reloadBtn.style.display = 'none';
    
    logEvent('animation_stopped', 'Анімація зупинена');
}

function reloadAnimation() {
    stopAnimation();
    initAnimation();
    logEvent('animation_reloaded', 'Анімація перезавантажена');
}
function animate() {
    moveSquare(square1, 'horizontal');
    moveSquare(square2, 'vertical');
    checkCollisions();
    animationId = requestAnimationFrame(animate);
}

function moveSquare(square, direction) {
    let x = parseInt(square.style.left);
    let y = parseInt(square.style.top);
    const squareSize = parseInt(square.style.width);
    let speed = (square === square1) ? square1Speed : square2Speed;
    
    if (direction === 'horizontal') {
        x += speed;
        if (x <= 0) {
            x = 0;
            square1Speed = Math.abs(speed);
            logEvent('wall_collision', 'Червоний квадрат (10px) торкнувся лівої стінки');
        } else if (x >= animWidth - squareSize) {
            x = animWidth - squareSize;
            square1Speed = -Math.abs(speed);
            logEvent('wall_collision', 'Червоний квадрат (10px) торкнувся правої стінки');
        }
        square.style.left = x + 'px';
    } else {
        y += speed;
        if (y <= 0) {
            y = 0;
            square2Speed = Math.abs(speed);
            logEvent('wall_collision', 'Зелений квадрат (20px) торкнувся верхньої стінки');
        } else if (y >= animHeight - squareSize) {
            y = animHeight - squareSize;
            square2Speed = -Math.abs(speed);
            logEvent('wall_collision', 'Зелений квадрат (20px) торкнувся нижньої стінки');
        }
        square.style.top = y + 'px';
    }
}

function checkCollisions() {
    const rect1 = square1.getBoundingClientRect();
    const rect2 = square2.getBoundingClientRect();
    if (rect1.left >= rect2.left && rect1.right <= rect2.right &&
        rect1.top >= rect2.top && rect1.bottom <= rect2.bottom) {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
            
            stopBtn.style.display = 'none';
            reloadBtn.style.display = 'inline-block';
            
            logEvent('full_overlap', 'Менший квадрат (10px) повністю наклався на більший (20px) - Анімація зупинена');
        }
    }
}
function logEvent(type, message) {
    eventCounter++;
    const clientTime = new Date();
    const clientTimeString = clientTime.toLocaleString('uk-UA');
    const clientTimestamp = clientTime.getTime();
    
    const eventData = {
        id: eventCounter,                    
        type: type,
        message: message,
        client_time: clientTimeString,      
        client_timestamp: clientTimestamp,
        server_time: null,                   
        server_save_time: null,              
        time_difference: null               
    };
    saveToLocalStorage(eventData);
    sendToServerImmediately(eventData);
    displayMessage(message);
}
function sendToServerImmediately(eventData) {
    const sendTime = Date.now(); 
    const formData = new FormData();
    formData.append('event_data', JSON.stringify(eventData));
    
    fetch('save_event.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(serverResponse => {
        if (serverResponse.status === 'success') {
            const receiveTime = Date.now();
            const roundTripTime = receiveTime - sendTime;
            updateEventWithServerTime(eventData.id, serverResponse.server_time);
            const clientTime = new Date(eventData.client_timestamp);
            const serverTime = new Date(serverResponse.server_time);
            const timeDifference = Math.abs(serverTime - clientTime);
            if (timeDifference > 3600000) { 
                console.warn(` Значна розбіжність у часах: ${timeDifference}мс (${(timeDifference/3600000).toFixed(2)}год)`);
                displayTimeDiscrepancyWarning(timeDifference);
            }
            
            console.log(`Подія ${eventData.id} збережена. Затримка: ${roundTripTime}мс, Різниця часів: ${timeDifference}мс`);
        }
    })
    .catch(error => {
        console.error(' Помилка збереження на сервері:', error);
        eventData.server_save_failed = true;
        updateEventWithServerTime(eventData.id, 'ERROR: ' + error.message);
    });
}
function saveToLocalStorage(eventData) {
    let storedEvents = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    storedEvents.push(eventData);
    localStorage.setItem('animationEvents', JSON.stringify(storedEvents));
    eventsBatch.push(eventData);
}
function sendBatchToServer() {
    const batchEvents = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    if (batchEvents.length === 0) return;
    fetch('save_batch_events.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            events: batchEvents,
            batch_info: {
                total_events: batchEvents.length,
                first_event_id: batchEvents[0].id,
                last_event_id: batchEvents[batchEvents.length - 1].id,
                send_time: new Date().toISOString()
            }
        })
    })
    .then(response => response.json())
    .then(result => {
        console.log(` Пакетне збереження: ${batchEvents.length} подій`);
    })
    .catch(error => {
        console.error(' Помилка пакетного збереження:', error);
    });
}

function updateEventWithServerTime(eventId, serverTime) {
    let storedEvents = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    const eventIndex = storedEvents.findIndex(event => event.id === eventId);
    if (eventIndex !== -1) {
        storedEvents[eventIndex].server_time = serverTime;
        storedEvents[eventIndex].server_save_time = new Date().toLocaleString('uk-UA');
        if (serverTime && !serverTime.includes('ERROR')) {
            const clientTime = new Date(storedEvents[eventIndex].client_timestamp);
            const serverTimeObj = new Date(serverTime);
            storedEvents[eventIndex].time_difference = Math.abs(serverTimeObj - clientTime);
        }
        localStorage.setItem('animationEvents', JSON.stringify(storedEvents));
    }
}

function displayTimeDiscrepancyWarning(timeDifference) {
    const warningElement = document.createElement('div');
    warningElement.style.background = '#ffebee';
    warningElement.style.color = '#c62828';
    warningElement.style.padding = '10px';
    warningElement.style.margin = '10px 0';
    warningElement.style.border = '2px solid #c62828';
    warningElement.style.borderRadius = '5px';
    warningElement.innerHTML = `
        <strong> УВАГА: Значна розбіжність у часах!</strong><br>
        Різниця між серверним та локальним часом: ${(timeDifference/3600000).toFixed(2)} годин<br>
        <small>Перевірте налаштування часового поясу сервера та клієнта</small>
    `;
    messagesArea.appendChild(warningElement);
}

function displayMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.textContent = `[${new Date().toLocaleTimeString('uk-UA')}] ${message}`;
    messageElement.style.padding = '2px 5px';
    messageElement.style.borderBottom = '1px solid #ccc';
    messageElement.style.fontSize = '11px';
    messageElement.style.textAlign = 'left';
    messagesArea.appendChild(messageElement);
    messagesArea.scrollTop = messagesArea.scrollHeight;
}
function displayEventLogs() {
    const localEvents = JSON.parse(localStorage.getItem('animationEvents') || '[]');
    if (localEvents.length === 0) {
        eventLogs.innerHTML = '<p>Немає даних для відображення</p>';
        return;
    }

    let html = '<h4>Події анімації:</h4>';
    html += '<div class="table-container">';
    html += '<table border="1">';
    html += '<tr>';
    html += '<th>LocalStorage</th>';
    html += '<th>Сервер</th>';
    html += '</tr>';
    
    localEvents.forEach(event => {
        const hasServerTime = event.server_time && !event.server_time.includes('ERROR');
        
        html += '<tr>';
        
        // Колонка 1: LocalStorage
        html += '<td>';
        html += `<strong>№${event.id}</strong><br>`;
        html += `${event.message}<br>`;
        html += `<small>Час: ${event.client_time}</small>`;
        html += '</td>';
        
        // Колонка 2: Сервер
        html += '<td>';
        if (hasServerTime) {
            html += `<strong>№${event.id}</strong><br>`;
            html += `${event.message}<br>`;
            html += `<small>Час: ${event.server_time}</small>`;
        } else {
            html += '❌ Не збережено';
        }
        html += '</td>';
        
        html += '</tr>';
    });
    
    html += '</table>';
    html += '</div>'; 
    eventLogs.innerHTML = html;
}
document.addEventListener('DOMContentLoaded', function() {
    localStorage.removeItem('animationEvents');
    eventsBatch = [];
});

