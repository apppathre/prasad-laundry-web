<?php

$src = 'C:/xampp/htdocs/prasad-laundry-admin-app/public/logo.jpg';
$outDir = 'C:/react/prasad-laundry-web/public';

$im = imagecreatefromjpeg($src);
if (!$im) {
    fwrite(STDERR, "Failed to read logo\n");
    exit(1);
}

$w = imagesx($im);
$h = imagesy($im);
$half = (int) floor($h / 2);

echo "size={$w}x{$h}, half={$half}\n";

$light = imagecreatetruecolor($w, $half);
$dark = imagecreatetruecolor($w, $half);
imagecopy($light, $im, 0, 0, 0, 0, $w, $half);
imagecopy($dark, $im, 0, 0, 0, $half, $w, $half);

if (!is_dir($outDir)) {
    mkdir($outDir, 0777, true);
}

imagepng($light, "{$outDir}/logo-light.png");
imagepng($dark, "{$outDir}/logo-dark.png");
imagejpeg($light, "{$outDir}/logo-light.jpg", 92);
imagejpeg($dark, "{$outDir}/logo-dark.jpg", 92);

// Keep original sheet as reference, also copy split assets to admin public
$admin = 'C:/xampp/htdocs/prasad-laundry-admin-app/public';
copy("{$outDir}/logo-light.png", "{$admin}/logo-light.png");
copy("{$outDir}/logo-dark.png", "{$admin}/logo-dark.png");

imagedestroy($light);
imagedestroy($dark);
imagedestroy($im);

echo "ok\n";
