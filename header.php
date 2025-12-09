<?php
$current_page = basename($_SERVER['PHP_SELF']);
$page_data = isset($page_content[$current_page]) ? $page_content[$current_page] : $page_content['index.php'];
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title><?= $page_data['title'] ?></title>
    <link rel='stylesheet' href='style.css'>
</head>
<body>
<div class='wrapper'>