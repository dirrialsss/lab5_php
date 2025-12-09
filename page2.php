<?php include 'config.php'; ?>
<?php include 'header.php'; ?>

<div class='block blockX'><?= $X ?></div>
<div class='block block1'><?= $page_data['title'] ?></div>

<div class='block block2'>
    <?php foreach($page_data['block2'] as $content): ?>
        <?= $content ?>
    <?php endforeach; ?>
</div>

<div class='block block3 menu'>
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
</div>

<div class='block block5'>
    <?php foreach($page_data['block5'] as $content): ?>
        <?= $content ?>
    <?php endforeach; ?>
</div>

<div class='block blockY'><?= $Y ?></div>
<div class='block block6'><?= $page_data['block6'] ?></div>

</div>
</body>
</html>