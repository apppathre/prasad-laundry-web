<?php

function trimImage(string $path, string $outPng, string $outJpg, int $threshold = 28): void
{
    $im = imagecreatefrompng($path);
    if (!$im) {
        $im = imagecreatefromjpeg($path);
    }
    if (!$im) {
        throw new RuntimeException("Cannot read $path");
    }

    $w = imagesx($im);
    $h = imagesy($im);

    $c0 = imagecolorat($im, 2, 2);
    $br = ($c0 >> 16) & 0xFF;
    $bg = ($c0 >> 8) & 0xFF;
    $bb = $c0 & 0xFF;

    $colHits = array_fill(0, $w, 0);
    $rowHits = array_fill(0, $h, 0);

    for ($y = 0; $y < $h; $y++) {
        for ($x = 0; $x < $w; $x++) {
            $c = imagecolorat($im, $x, $y);
            $r = ($c >> 16) & 0xFF;
            $g = ($c >> 8) & 0xFF;
            $b = $c & 0xFF;
            if (
                abs($r - $br) > $threshold ||
                abs($g - $bg) > $threshold ||
                abs($b - $bb) > $threshold
            ) {
                $colHits[$x]++;
                $rowHits[$y]++;
            }
        }
    }

    // Ignore sparse edge noise (need a few content pixels in a row/col)
    $minHits = max(3, (int) floor(min($w, $h) * 0.01));

    $minX = 0;
    while ($minX < $w - 1 && $colHits[$minX] < $minHits) {
        $minX++;
    }
    $maxX = $w - 1;
    while ($maxX > $minX && $colHits[$maxX] < $minHits) {
        $maxX--;
    }
    $minY = 0;
    while ($minY < $h - 1 && $rowHits[$minY] < $minHits) {
        $minY++;
    }
    $maxY = $h - 1;
    while ($maxY > $minY && $rowHits[$maxY] < $minHits) {
        $maxY--;
    }

    $pad = 10;
    $minX = max(0, $minX - $pad);
    $minY = max(0, $minY - $pad);
    $maxX = min($w - 1, $maxX + $pad);
    $maxY = min($h - 1, $maxY + $pad);

    $cw = $maxX - $minX + 1;
    $ch = $maxY - $minY + 1;

    $crop = imagecreatetruecolor($cw, $ch);
    // Keep original sheet background color
    $fill = imagecolorallocate($crop, $br, $bg, $bb);
    imagefilledrectangle($crop, 0, 0, $cw, $ch, $fill);
    imagecopy($crop, $im, 0, 0, $minX, $minY, $cw, $ch);
    imagepng($crop, $outPng);
    imagejpeg($crop, $outJpg, 92);

    echo basename($path) . " -> {$cw}x{$ch} @ {$minX},{$minY} (from {$w}x{$h})\n";

    imagedestroy($crop);
    imagedestroy($im);
}

$dir = 'C:/react/prasad-laundry-web/public';
// Start from fresh half-splits
$src = 'C:/xampp/htdocs/prasad-laundry-admin-app/public/logo.jpg';
$im = imagecreatefromjpeg($src);
$w = imagesx($im);
$h = imagesy($im);
$half = (int) floor($h / 2);
$light = imagecreatetruecolor($w, $half);
$dark = imagecreatetruecolor($w, $half);
imagecopy($light, $im, 0, 0, 0, 0, $w, $half);
imagecopy($dark, $im, 0, 0, 0, $half, $w, $half);
imagepng($light, "{$dir}/_raw-light.png");
imagepng($dark, "{$dir}/_raw-dark.png");
imagedestroy($light);
imagedestroy($dark);
imagedestroy($im);

trimImage("{$dir}/_raw-light.png", "{$dir}/logo-light.png", "{$dir}/logo-light.jpg");
trimImage("{$dir}/_raw-dark.png", "{$dir}/logo-dark.png", "{$dir}/logo-dark.jpg");
@unlink("{$dir}/_raw-light.png");
@unlink("{$dir}/_raw-dark.png");

$admin = 'C:/xampp/htdocs/prasad-laundry-admin-app/public';
copy("{$dir}/logo-light.png", "{$admin}/logo-light.png");
copy("{$dir}/logo-dark.png", "{$admin}/logo-dark.png");

echo "trimmed\n";
