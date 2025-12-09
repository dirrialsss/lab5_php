<?php
date_default_timezone_set('Europe/Kiev');
function getServerTime() {
    return date('Y-m-d H:i:s');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $eventData = isset($_POST['event_data']) ? $_POST['event_data'] : '';
    
    if ($eventData) {
        $event = json_decode($eventData, true);
        
        if ($event) {
            // Отримуємо точний серверний час
            $serverTime = getServerTime();
            
            // Додаємо серверний час до події
            $event['server_time'] = $serverTime;
            $event['server_saved_at'] = $serverTime;
            $event['server_timezone'] = date_default_timezone_get();
            
            // Зберігаємо в файл
            $filename = 'animation_events.json';
            $events = [];
            
            if (file_exists($filename)) {
                $existingData = file_get_contents($filename);
                $events = json_decode($existingData, true) ?: [];
            }
            
            $events[] = $event;
            
            if (file_put_contents($filename, json_encode($events, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
                echo json_encode([
                    'status' => 'success',
                    'server_time' => $serverTime,
                    'message' => 'Event saved successfully',
                    'event_id' => $event['id']
                ]);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Could not save file']);
            }
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Invalid JSON data']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'No data received']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
}
?>