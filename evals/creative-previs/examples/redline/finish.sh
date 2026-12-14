set -eu
node engine/scripts/previs.mjs render project.json film
node engine/scripts/previs.mjs verify film
ffmpeg -loglevel error -i film/animatic.mp4 -i mix.wav -af volume=-3.5dB -c:v copy -c:a aac -b:a 224k -movflags +faststart Red-Bull-Mot-tieng-bat.mp4
