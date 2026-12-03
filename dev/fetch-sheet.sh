#!/bin/sh
# Unduh salinan Google Sheet untuk preview lokal (dev/serve.rb)
cd "$(dirname "$0")"
curl -sL "https://docs.google.com/spreadsheets/d/1NJKXV1uJ63puPgenrhqyiebex8_mI5IXic2ke7-OoAo/export?format=csv&gid=0" -o sample.csv && echo "OK: dev/sample.csv ($(wc -l < sample.csv) baris)"
