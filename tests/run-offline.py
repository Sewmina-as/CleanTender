"""Run tests from an isolated source copy with no deployment configuration inherited."""
import os, subprocess, sys
from pathlib import Path
# Only OS runtime variables needed for spawning Python; no CleanTender settings.
allowed={'PATH','SYSTEMROOT','WINDIR','COMSPEC','TEMP','TMP','HOME','USERPROFILE','APPDATA','LOCALAPPDATA','LANG','LC_ALL'}
env={k:v for k,v in os.environ.items() if k.upper() in allowed}
env.update(DATABASE_URL='sqlite://', JWT_SECRET='offline-fixture-only', PYTHONDONTWRITEBYTECODE='1')
root=Path(os.environ['CT_V1_TEST_DIR']).resolve()
assert (root/'app').is_dir() and (root/'tests').is_dir() and not (root/'.env').exists()
raise SystemExit(subprocess.call([os.environ['CT_V1_PYTHON'],'-m','pytest','-q'],cwd=root,env=env))
