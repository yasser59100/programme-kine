# Fin des six stories KinéForce

Depuis la racine, avec Python 3, ffprobe et FFmpeg (libx264, AAC et drawtext), exécuter

    python tools/fin_stories/monter.py exports Yass-7000-illustre.mp4 sorties

Les cinq MP4 de 720 × 1280 à 24 images/s viennent de finaliser.py de stories-signature.patch. Le pilote illustré est fourni séparément, au même format. Utiliser uniquement ces originaux. Le montage retire les 84 images de l'ancienne signature des cinq épisodes, conserve le pilote entier et termine chacun par signature.mp4, avec son et référence. Les sorties ne sont pas écrasées. Pour une nouvelle vidéo de même format, renseigner sa référence dans SOURCES puis appeler monter avec retirer=0 si elle ne contient pas déjà une signature.

Le chargement utilise deux WebP sans piste audio. La version animée s'arrête sur la pose finale avant le fondu du film afin de rester visible pendant un démarrage lent.
