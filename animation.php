<?php include 'config.php'; ?>
<?php include 'header.php'; ?>

<div class='block blockX'><?= $X ?></div>
<div class='block block1'><?= $page_data['title'] ?></div>

<div class='block block2'>
    <?php foreach($page_data['block2'] as $content): ?>
        <?= $content ?>
    <?php endforeach; ?>
</div>

<div class='block block3 menu' id="block3">
    <h3>Меню навігації</h3>
    <ul>
        <?php foreach($menu as $link=>$title): ?>
            <li><a href='<?= $link ?>'><?= $title ?></a></li>
        <?php endforeach; ?>
    </ul>
</div>

<div class='block block4'>
    <?php foreach($page_data['block4'] as $content): ?>
        <?= $content ?>
    <?php endforeach; ?>
    <button id="playButton" onclick="showWork()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer; margin-top: 10px;">
        Play
    </button>
    <div id="eventLogs"></div>
</div>

<div class='block block5'>
    <?php foreach($page_data['block5'] as $content): ?>
        <?= $content ?>
    <?php endforeach; ?>
</div>

<div class='block blockY'><?= $Y ?></div>
<div class='block block6'><?= $page_data['block6'] ?></div>

<!-- Work область для анімації -->
<div id="work" class="work-layer">
    <div id="controls" class="controls-area">
        <button id="startBtn" onclick="startAnimation()">Start</button>
        <button id="stopBtn" onclick="stopAnimation()" style="display: none;">Stop</button>
        <button id="reloadBtn" onclick="reloadAnimation()" style="display: none;">Reload</button>
        <div id="messages" class="messages-area"></div>
        <button id="closeBtn" onclick="closeWork()" style="margin-left: auto;">Close</button>
    </div>
    <div id="anim" class="anim-area">
        <!-- Квадрати будуть додані через JavaScript -->
    </div>
</div>

<script src="animation.js"></script>

</div>
</body>
</html>