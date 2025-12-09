<?php
date_default_timezone_set('Europe/Kiev');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($input && isset($input['events'])) {
        $batchEvents = $input['events'];
        $batchInfo = $input['batch_info'];
        
        // Додаємо серверний час до кожної події
        $serverTime = date('Y-m-d H:i:s');
        foreach ($batchEvents as &$event) {
            $event['batch_server_time'] = $serverTime;
            $event['batch_saved_at'] = date('Y-m-d H:i:s');
        }
        
        // Зберігаємо всі події в ОДИН файл
        $filename = 'batch_events.json';
        
        // Читаємо існуючі події (якщо файл вже є)
        $allEvents = [];
        if (file_exists($filename)) {
            $existingData = file_get_contents($filename);
            $allEvents = json_decode($existingData, true) ?: [];
        }
        
        // Додаємо нові події до існуючих
        $batchData = [
            'batch_id' => date('Y-m-d_H-i-s'),
            'batch_info' => $batchInfo,
            'server_time' => $serverTime,
            'total_events' => count($batchEvents),
            'events' => $batchEvents
        ];
        
        $allEvents[] = $batchData;
        
        // Зберігаємо оновлений файл
        if (file_put_contents($filename, json_encode($allEvents, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
            echo json_encode([
                'status' => 'success',
                'message' => 'Batch events saved successfully',
                'filename' => $filename,
                'events_count' => count($batchEvents),
                'total_batches' => count($allEvents)
            ]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Could not save batch file']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid batch data']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
}
?>