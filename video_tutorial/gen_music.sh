#!/bin/bash
# Gera uma trilha ambiental institucional (pad de cordes + arpejo suave), ~32s em loop.
set -e
FF="../venv/lib/python3.14/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
TMP=$(mktemp -d)

# Progrissao: C - G - Am - F (8s cada)
chords=(
  "130.81 164.81 196.00 261.63"
  "196.00 246.94 293.66 392.00"
  "220.00 261.63 329.63 440.00"
  "174.61 220.00 261.63 349.23"
)

i=0
for chord in "${chords[@]}"; do
  expr=""
  for f in $chord; do
    expr+="+sin(2*PI*$f*t)"
  done
  $FF -y -f lavfi -i "aevalsrc=0.22*($expr):s=44100:d=8" \
    -af "afade=t=in:st=0:d=1.8,afade=t=out:st=6.4:d=1.6,volume=0.9" \
    -ar 44100 "$TMP/chord_$i.wav" 2>/dev/null
  i=$((i+1))
done
printf "file '%s/chord_0.wav'\nfile '%s/chord_1.wav'\nfile '%s/chord_2.wav'\nfile '%s/chord_3.wav'\n" "$TMP" "$TMP" "$TMP" "$TMP" > "$TMP/pad.txt"
$FF -y -f concat -safe 0 -i "$TMP/pad.txt" -c copy "$TMP/pad.wav" 2>/dev/null

# Arpejo pentatonico suave: 1 nota a cada 1.6s ao longo de 32s
notes=(523.25 587.33 659.25 783.99 880.00 783.99 659.25 587.33)
t=0
n=0
seq=""
for k in $(seq 0 19); do
  f=${notes[$((k % 8))]}
  $FF -y -f lavfi -i "sine=frequency=$f:duration=1.4" \
    -af "afade=t=in:st=0:d=0.05,afade=t=out:st=0.9:d=0.5,volume=0.16" \
    -ar 44100 "$TMP/n_$k.wav" 2>/dev/null
  printf "file '%s/n_%d.wav'\n" "$TMP" "$k" >> "$TMP/arp.txt"
  n=$((n+1))
done
$FF -y -f concat -safe 0 -i "$TMP/arp.txt" -c copy "$TMP/arp.wav" 2>/dev/null

# Mix: pad + arp com delay de 0.4s no arpejo
$FF -y -i "$TMP/pad.wav" -i "$TMP/arp.wav" -filter_complex \
  "[1:a]adelay=400|400[arp];[0:a][arp]amix=inputs=2:duration=longest:dropout_transition=0,lowpass=f=2600,alimiter=limit=0.7,volume=0.9" \
  -ar 44100 -ac 2 music_bed.wav 2>/dev/null

rm -rf "$TMP"
ls -lh music_bed.wav
