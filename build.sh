#!/bin/bash
# Full Guitar Lab build (order matters)
cd "$(dirname "$0")" && cp pre-vault.html current.html && python3 vault/inject.py >/dev/null && python3 port/inject.py >/dev/null && python3 harm/inject.py >/dev/null && python3 font/inject.py >/dev/null && python3 apps/inject.py >/dev/null && python3 pick/inject.py >/dev/null && python3 riff/inject.py >/dev/null && python3 chords/inject.py >/dev/null && python3 neck/inject.py >/dev/null && python3 reset/inject.py >/dev/null && python3 safe/inject.py >/dev/null && python3 writing/inject.py >/dev/null && echo built
