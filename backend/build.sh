#!/usr/bin/env bash
# Render (and most PaaS providers) run this automatically as the build step.
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate
